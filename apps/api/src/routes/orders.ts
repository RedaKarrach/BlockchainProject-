import { Router } from "express";
import { orderDraftSchema } from "@chainsop/validators";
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

type RecentOrder = {
  id: string;
  status: string;
  total: string;
  txHash?: string;
  updatedAt?: string;
};

const statusFromEvent = (type: string) => {
  switch (type) {
    case "EscrowCreated":
      return "Escrow created";
    case "PaymentDeposited":
      return "Payment received";
    case "ShipmentMarked":
      return "Shipped";
    case "DeliveryConfirmed":
      return "Delivered";
    case "DisputeOpened":
      return "Dispute opened";
    case "DisputeResolved":
      return "Dispute resolved";
    case "FundsReleased":
      return "Funds released";
    case "Refunded":
      return "Refunded";
    case "AutoReleased":
      return "Auto released";
    default:
      return "Processing";
  }
};

const router = Router();

router.post("/draft", (req, res) => {
  const payload = orderDraftSchema.parse(req.body);
  res.json({
    id: "order_1",
    status: "draft",
    total: payload.total,
    productId: payload.productId
  });
});

router.get("/recent", async (_req, res) => {
  const db = await tryGetDb();
  if (!db) {
    res.json({
      items: [
        {
          id: "order_1",
          status: "Escrow created",
          total: "0.38 ETH",
          txHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
          updatedAt: "just now"
        }
      ]
    });
    return;
  }

  const events = await db
    .collection<IndexedEvent>("order_events")
    .find({})
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();

  const orders = new Map<string, RecentOrder>();

  for (const event of events) {
    if (orders.has(event.orderId)) continue;

    const amount = event.payload.amount;
    const total = amount ? `${formatEther(BigInt(amount))} ETH` : "-";

    orders.set(event.orderId, {
      id: event.orderId,
      status: statusFromEvent(event.type),
      total,
      txHash: event.txHash,
      updatedAt: new Date(event.createdAt).toLocaleTimeString()
    });
  }

  res.json({ items: Array.from(orders.values()).slice(0, 8) });
});

export const ordersRouter = router;
