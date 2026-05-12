import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const ChainShopModule = buildModule("ChainShopModule", (m) => {
  const tracker = m.contract("OrderTracker");
  const review = m.contract("ReviewRegistry");
  const escrow = m.contract("ChainShopEscrow", [tracker]);

  m.call(tracker, "setWriter", [escrow, true]);
  m.call(review, "setEscrow", [escrow, true]);

  return { tracker, review, escrow };
});

export default ChainShopModule;
