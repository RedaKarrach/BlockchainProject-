import { expect } from "chai";
import { ethers } from "hardhat";

describe("ReviewRegistry", () => {
  it("allows verified buyers to submit review", async () => {
    const [owner, escrow, buyer] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("ReviewRegistry");
    const registry = await Registry.deploy();

    await registry.setEscrow(escrow.address, true);

    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-9"));
    const productId = ethers.keccak256(ethers.toUtf8Bytes("product-1"));

    await registry.connect(escrow).verifyBuyer(orderId, buyer.address, productId);

    await expect(registry.connect(buyer).submitReview(orderId, productId, 5, ethers.keccak256(ethers.toUtf8Bytes("review"))))
      .to.emit(registry, "ReviewSubmitted");
  });

  it("blocks duplicate reviews", async () => {
    const [owner, escrow, buyer] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("ReviewRegistry");
    const registry = await Registry.deploy();

    await registry.setEscrow(escrow.address, true);

    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-10"));
    const productId = ethers.keccak256(ethers.toUtf8Bytes("product-2"));

    await registry.connect(escrow).verifyBuyer(orderId, buyer.address, productId);
    await registry.connect(buyer).submitReview(orderId, productId, 4, ethers.keccak256(ethers.toUtf8Bytes("review")));

    await expect(registry.connect(buyer).submitReview(orderId, productId, 4, ethers.keccak256(ethers.toUtf8Bytes("review"))))
      .to.be.reverted;
  });

  it("rejects unverified buyers", async () => {
    const [owner, buyer] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("ReviewRegistry");
    const registry = await Registry.deploy();

    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-11"));
    const productId = ethers.keccak256(ethers.toUtf8Bytes("product-3"));

    await expect(registry.connect(buyer).submitReview(orderId, productId, 4, ethers.keccak256(ethers.toUtf8Bytes("review"))))
      .to.be.reverted;
  });
});
