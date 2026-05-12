import { Router } from "express";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/status/:orderId", requireAuth, (req, res) => {
  res.json({
    orderId: req.params.orderId,
    status: "escrow_pending",
    escrowTx: "0x0000000000000000000000000000000000000000000000000000000000000000"
  });
});

export const escrowRouter = router;
