import { expect } from "chai";
import { ethers } from "hardhat";

describe("OrderTracker", () => {
  it("records timeline events", async () => {
    const [owner, writer] = await ethers.getSigners();
    const Tracker = await ethers.getContractFactory("OrderTracker");
    const tracker = await Tracker.deploy();

    await tracker.setWriter(writer.address, true);

    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-7"));
    await tracker.connect(writer).recordEvent(orderId, 0, writer.address);

    const timeline = await tracker.getTimeline(orderId);
    expect(timeline.length).to.equal(1);
    expect(timeline[0].actor).to.equal(writer.address);
  });

  it("rejects unauthorized writers", async () => {
    const [owner, attacker] = await ethers.getSigners();
    const Tracker = await ethers.getContractFactory("OrderTracker");
    const tracker = await Tracker.deploy();

    const orderId = ethers.keccak256(ethers.toUtf8Bytes("order-8"));
    await expect(tracker.connect(attacker).recordEvent(orderId, 1, attacker.address)).to.be.reverted;
  });
});
