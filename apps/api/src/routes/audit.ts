import { Router } from "express";
import { auditFilterSchema } from "@chainsop/validators";
import { formatEther } from "ethers";
import { tryGetDb } from "../db";

type IndexedEvent = {
  id: string;
  type: string;
  orderId: string;
  txHash: string;
  blockNumber: number;
  logIndex: number;
  contract: string;
  payload: Record<string, string>;
  createdAt: Date;
};

const closedStatuses = new Set(["FundsReleased", "Refunded", "AutoReleased"]);

const router = Router();

router.get("/events", async (req, res) => {
  auditFilterSchema.parse(req.query);
  const db = await tryGetDb();
  if (!db) {
    res.json({
      items: [
        {
          id: "evt_1",
          type: "EscrowCreated",
          orderId: "order_1",
          txHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
          blockNumber: 18204991,
          time: "just now"
        }
      ]
    });
    return;
  }

  const events = await db
    .collection<IndexedEvent>("order_events")
    .find({})
    .sort({ createdAt: -1 })
    .limit(10)
    .toArray();

  res.json({
    items: events.map((event) => ({
      id: event.id,
      type: event.type,
      orderId: event.orderId,
      txHash: event.txHash,
      blockNumber: event.blockNumber,
      time: new Date(event.createdAt).toLocaleTimeString()
    }))
  });
});

router.get("/summary", async (_req, res) => {
  const db = await tryGetDb();
  if (!db) {
    res.json({
      summary: {
        activeMerchants: 0,
        disputeQueue: 0,
        auditAlerts: 0,
        totalOrders: 0,
        activeEscrows: 0,
        totalVolumeEth: "0"
      }
    });
    return;
  }

  const events = await db
    .collection<IndexedEvent>("order_events")
    .find({})
    .sort({ createdAt: -1 })
    .limit(500)
    .toArray();

  const latestByOrder = new Map<string, IndexedEvent>();
  const merchants = new Set<string>();
  let totalVolume = BigInt(0);

  for (const event of events) {
    if (!latestByOrder.has(event.orderId)) {
      latestByOrder.set(event.orderId, event);
    }

    if (event.type === "EscrowCreated" && event.payload.seller) {
      merchants.add(event.payload.seller);
      if (event.payload.amount) {
        totalVolume += BigInt(event.payload.amount);
      }
    }
  }

  let disputeQueue = 0;
  let activeEscrows = 0;

  for (const event of latestByOrder.values()) {
    if (event.type === "DisputeOpened") {
      disputeQueue += 1;
    }
    if (!closedStatuses.has(event.type)) {
      activeEscrows += 1;
    }
  }

  res.json({
    summary: {
      activeMerchants: merchants.size,
      disputeQueue,
      auditAlerts: disputeQueue,
      totalOrders: latestByOrder.size,
      activeEscrows,
      totalVolumeEth: formatEther(totalVolume)
    }
  });
});

export const auditRouter = router;
