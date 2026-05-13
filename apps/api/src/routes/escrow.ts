import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { tryGetDb } from "../db";

const router = Router();

router.get("/status/:orderId", requireAuth, async (req, res) => {
  const db = await tryGetDb();
  if (!db) {
    res.json({
      orderId: req.params.orderId,
      status: "Escrow created",
      escrowTx: "0x0000000000000000000000000000000000000000000000000000000000000000"
    });
    return;
  }

  const event = await db
    .collection("order_events")
    .find({ orderId: req.params.orderId })
    .sort({ createdAt: -1 })
    .limit(1)
    .next();

  res.json({
    orderId: req.params.orderId,
    status: event?.type ?? "Pending",
    escrowTx: event?.txHash ?? "-"
  });
});

export const escrowRouter = router;
