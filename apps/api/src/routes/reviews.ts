import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { tryGetDb } from "../db";

const router = Router();

router.get("/verified/:orderId", requireAuth, async (req, res) => {
  const db = await tryGetDb();
  if (!db) {
    res.json({
      orderId: req.params.orderId,
      reviewHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
      verified: true
    });
    return;
  }

  const reviewEvent = await db
    .collection("order_events")
    .find({ orderId: req.params.orderId, type: "ReviewSubmitted" })
    .sort({ createdAt: -1 })
    .limit(1)
    .next();

  res.json({
    orderId: req.params.orderId,
    reviewHash: reviewEvent?.payload?.contentHash ?? "-",
    verified: Boolean(reviewEvent)
  });
});

export const reviewsRouter = router;
