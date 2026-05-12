import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("ChainShopEscrow", () => {
  async function deployFixture() {
    const [owner, buyer, seller, arb] = await ethers.getSigners();

    const OrderTracker = await ethers.getContractFactory("OrderTracker");
    const ReviewRegistry = await ethers.getContractFactory("ReviewRegistry");
    const ChainShopEscrow = await ethers.getContractFactory("ChainShopEscrow");

    const tracker = await OrderTracker.deploy();
    const review = await ReviewRegistry.deploy();
    const escrow = await ChainShopEscrow.deploy(await tracker.getAddress());

    await tracker.setWriter(await escrow.getAddress(), true);
    await review.setEscrow(await escrow.getAddress(), true);
    await escrow.setArbitrator(arb.address, true);

    return { owner, buyer, seller, arb, tracker, review, escrow };
  }

  it("creates escrow and deposits payment", async () => {
    const { buyer, seller, escrow } = await deployFixture();
    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-1"));
    const amount = ethers.parseEther("0.5");

    await escrow.connect(buyer).createEscrow(orderId, seller.address, amount, ethers.keccak256(ethers.toUtf8Bytes("hash")), 3600);
    await expect(escrow.connect(buyer).depositPayment(orderId, { value: amount }))
      .to.emit(escrow, "PaymentDeposited")
      .withArgs(orderId, buyer.address, amount);
  });

  it("prevents unauthorized actions", async () => {
    const { buyer, seller, escrow } = await deployFixture();
    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-2"));
    const amount = ethers.parseEther("0.5");

    await escrow.connect(buyer).createEscrow(orderId, seller.address, amount, ethers.keccak256(ethers.toUtf8Bytes("hash")), 3600);
    await expect(escrow.connect(seller).depositPayment(orderId, { value: amount })).to.be.reverted;
    await escrow.connect(buyer).depositPayment(orderId, { value: amount });
    await expect(escrow.connect(buyer).markShipped(orderId)).to.be.reverted;
  });

  it("releases funds on delivery confirmation", async () => {
    const { buyer, seller, escrow } = await deployFixture();
    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-3"));
    const amount = ethers.parseEther("0.25");

    await escrow.connect(buyer).createEscrow(orderId, seller.address, amount, ethers.keccak256(ethers.toUtf8Bytes("hash")), 3600);
    await escrow.connect(buyer).depositPayment(orderId, { value: amount });
    await escrow.connect(seller).markShipped(orderId);

    await expect(escrow.connect(buyer).confirmDelivery(orderId))
      .to.emit(escrow, "FundsReleased")
      .withArgs(orderId, seller.address, amount, buyer.address);
  });

  it("opens and resolves disputes", async () => {
    const { buyer, seller, arb, escrow } = await deployFixture();
    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-4"));
    const amount = ethers.parseEther("0.35");

    await escrow.connect(buyer).createEscrow(orderId, seller.address, amount, ethers.keccak256(ethers.toUtf8Bytes("hash")), 3600);
    await escrow.connect(buyer).depositPayment(orderId, { value: amount });
    await escrow.connect(buyer).openDispute(orderId, "Damaged item");

    await expect(escrow.connect(arb).resolveDispute(orderId, false))
      .to.emit(escrow, "Refunded")
      .withArgs(orderId, buyer.address, arb.address);
  });

  it("auto releases after timeout", async () => {
    const { buyer, seller, escrow } = await deployFixture();
    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-5"));
    const amount = ethers.parseEther("0.15");

    await escrow.connect(buyer).createEscrow(orderId, seller.address, amount, ethers.keccak256(ethers.toUtf8Bytes("hash")), 3600);
    await escrow.connect(buyer).depositPayment(orderId, { value: amount });
    await escrow.connect(seller).markShipped(orderId);

    await time.increase(3601);
    await expect(escrow.autoReleaseAfterTimeout(orderId)).to.emit(escrow, "AutoReleased");
  });

  it("blocks reentrancy on refund", async () => {
    const { owner, seller, arb, escrow } = await deployFixture();
    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-6"));
    const amount = ethers.parseEther("0.2");

    const ReentrantBuyer = await ethers.getContractFactory("ReentrantBuyer");
    const reentrant = await ReentrantBuyer.deploy();

    await owner.sendTransaction({ to: await reentrant.getAddress(), value: amount });
    await reentrant.setup(await escrow.getAddress(), orderId);

    await reentrant.createEscrow(seller.address, amount, ethers.keccak256(ethers.toUtf8Bytes("hash")), 3600);
    await reentrant.depositPayment({ value: amount });
    await reentrant.openDispute("Refund");

    await reentrant.arm();

    await expect(escrow.connect(arb).refundBuyer(orderId)).to.be.reverted;
  });
});
