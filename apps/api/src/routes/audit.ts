import { Router } from "express";
import { auditFilterSchema } from "@chainsop/validators";

const router = Router();

router.get("/events", (req, res) => {
  auditFilterSchema.parse(req.query);
  res.json({
    items: [
      {
        id: "evt_1",
        type: "EscrowCreated",
        orderId: "order_1",
        txHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
        blockNumber: 18204991
      }
    ]
  });
});

export const auditRouter = router;
