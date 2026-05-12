import { run } from "hardhat";

async function main() {
  const [, , trackerAddress, reviewAddress, escrowAddress] = process.argv;

  if (!trackerAddress || !reviewAddress || !escrowAddress) {
    throw new Error("Usage: hardhat run scripts/verify.ts <tracker> <review> <escrow>");
  }

  await run("verify:verify", {
    address: trackerAddress,
    constructorArguments: []
  });

  await run("verify:verify", {
    address: reviewAddress,
    constructorArguments: []
  });

  await run("verify:verify", {
    address: escrowAddress,
    constructorArguments: [trackerAddress]
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
