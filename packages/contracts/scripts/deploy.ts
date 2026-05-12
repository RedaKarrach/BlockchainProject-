import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  const OrderTracker = await ethers.getContractFactory("OrderTracker");
  const ReviewRegistry = await ethers.getContractFactory("ReviewRegistry");
  const ChainShopEscrow = await ethers.getContractFactory("ChainShopEscrow");

  const tracker = await OrderTracker.deploy();
  await tracker.waitForDeployment();

  const review = await ReviewRegistry.deploy();
  await review.waitForDeployment();

  const escrow = await ChainShopEscrow.deploy(await tracker.getAddress());
  await escrow.waitForDeployment();

  await tracker.setWriter(await escrow.getAddress(), true);
  await review.setEscrow(await escrow.getAddress(), true);

  console.log("Deployer:", deployer.address);
  console.log("OrderTracker:", await tracker.getAddress());
  console.log("ReviewRegistry:", await review.getAddress());
  console.log("ChainShopEscrow:", await escrow.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
