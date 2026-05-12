import { z } from "zod";

export const walletAuthSchema = z.object({
  message: z.string().min(1),
  signature: z.string().min(1)
});

export const orderDraftSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1),
  total: z.string().min(1)
});

export const auditFilterSchema = z.object({
  orderId: z.string().optional(),
  type: z.enum(["EscrowCreated", "FundsReleased", "DisputeOpened", "ReviewVerified"]).optional()
});
