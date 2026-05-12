import "dotenv/config";
import { Contract, JsonRpcProvider } from "ethers";
import { connectDb } from "./storage";
import { escrowAbi, orderTrackerAbi, reviewRegistryAbi } from "./contracts";
import type { IndexedEvent } from "./types";

const rpcUrl = process.env.WEB3_RPC_URL ?? "http://hardhat:8545";
const escrowAddress = process.env.ESCROW_CONTRACT_ADDRESS ?? "";
const orderTrackerAddress = process.env.ORDER_TRACKER_ADDRESS ?? "";
const reviewRegistryAddress = process.env.REVIEW_REGISTRY_ADDRESS ?? "";

async function main() {
  const db = await connectDb();
  const eventsCollection = db.collection<IndexedEvent>("order_events");
  await eventsCollection.createIndex({ id: 1 }, { unique: true });

  const provider = new JsonRpcProvider(rpcUrl);
  const blockNumber = await provider.getBlockNumber();

  console.log(`Indexer connected. Latest block: ${blockNumber}`);

  if (!escrowAddress || !orderTrackerAddress || !reviewRegistryAddress) {
    console.warn("Missing contract addresses. Indexer will idle.");
    return;
  }

  const escrow = new Contract(escrowAddress, escrowAbi, provider);
  const tracker = new Contract(orderTrackerAddress, orderTrackerAbi, provider);
  const review = new Contract(reviewRegistryAddress, reviewRegistryAbi, provider);

  async function persistEvent(doc: IndexedEvent) {
    const attempts = 3;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        await eventsCollection.updateOne({ id: doc.id }, { $setOnInsert: doc }, { upsert: true });
        return;
      } catch (error) {
        if (attempt === attempts - 1) {
          throw error;
        }
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
      }
    }
  }

  const basePayload = (event: { transactionHash: string; blockNumber: number; logIndex: number }) => ({
    txHash: event.transactionHash,
    blockNumber: event.blockNumber,
    logIndex: event.logIndex
  });

  escrow.on("EscrowCreated", async (orderId, buyer, seller, amount, orderHash, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "EscrowCreated",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: {
        buyer,
        seller,
        amount: amount.toString(),
        orderHash
      },
      createdAt: new Date()
    });
  });

  escrow.on("PaymentDeposited", async (orderId, buyer, amount, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "PaymentDeposited",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: { buyer, amount: amount.toString() },
      createdAt: new Date()
    });
  });

  escrow.on("ShipmentMarked", async (orderId, seller, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "ShipmentMarked",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: { seller },
      createdAt: new Date()
    });
  });

  escrow.on("DeliveryConfirmed", async (orderId, buyer, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "DeliveryConfirmed",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: { buyer },
      createdAt: new Date()
    });
  });

  escrow.on("DisputeOpened", async (orderId, buyer, reason, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "DisputeOpened",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: { buyer, reason },
      createdAt: new Date()
    });
  });

  escrow.on("DisputeResolved", async (orderId, releaseToSeller, resolver, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "DisputeResolved",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: { releaseToSeller: releaseToSeller.toString(), resolver },
      createdAt: new Date()
    });
  });

  escrow.on("AutoReleased", async (orderId, seller, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "AutoReleased",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: { seller },
      createdAt: new Date()
    });
  });

  escrow.on("Refunded", async (orderId, buyer, resolver, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "Refunded",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: { buyer, resolver },
      createdAt: new Date()
    });
  });

  escrow.on("FundsReleased", async (orderId, seller, amount, trigger, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "FundsReleased",
      orderId: orderId.toString(),
      contract: escrowAddress,
      ...basePayload(event),
      payload: { seller, amount: amount.toString(), trigger },
      createdAt: new Date()
    });
  });

  tracker.on("OrderEventRecorded", async (orderId, state, actor, timestamp, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "OrderEventRecorded",
      orderId: orderId.toString(),
      contract: orderTrackerAddress,
      ...basePayload(event),
      payload: { state: state.toString(), actor, timestamp: timestamp.toString() },
      createdAt: new Date()
    });
  });

  review.on("BuyerVerified", async (orderId, buyer, productId, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "BuyerVerified",
      orderId: orderId.toString(),
      contract: reviewRegistryAddress,
      ...basePayload(event),
      payload: { buyer, productId },
      createdAt: new Date()
    });
  });

  review.on("ReviewSubmitted", async (orderId, buyer, productId, rating, contentHash, event) => {
    await persistEvent({
      id: `${event.transactionHash}:${event.logIndex}`,
      type: "ReviewSubmitted",
      orderId: orderId.toString(),
      contract: reviewRegistryAddress,
      ...basePayload(event),
      payload: {
        buyer,
        productId,
        rating: rating.toString(),
        contentHash
      },
      createdAt: new Date()
    });
  });
}

main().catch((error) => {
  console.error("Indexer failed", error);
  process.exit(1);
});
