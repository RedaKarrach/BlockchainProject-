import { Router } from "express";
import { orderDraftSchema } from "@chainsop/validators";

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

router.get("/recent", (_req, res) => {
  res.json({
    items: [
      {
        id: "order_1",
        status: "escrow_pending",
        total: "0.38 ETH",
        txHash: "0x0000000000000000000000000000000000000000000000000000000000000000"
      }
    ]
  });
});

export const ordersRouter = router;
