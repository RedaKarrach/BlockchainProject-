import { Router } from "express";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/verified/:orderId", requireAuth, (req, res) => {
  res.json({
    orderId: req.params.orderId,
    reviewHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
    verified: true
  });
});

export const reviewsRouter = router;
