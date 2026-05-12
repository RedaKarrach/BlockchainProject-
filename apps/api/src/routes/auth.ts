import { Router } from "express";
import crypto from "node:crypto";
import { SiweMessage } from "siwe";
import jwt from "jsonwebtoken";
import { walletAuthSchema } from "@chainsop/validators";

const router = Router();
const nonceStore = new Map<string, string>();

router.get("/nonce", (_req, res) => {
  const nonce = crypto.randomUUID();
  nonceStore.set(nonce, nonce);
  res.json({ nonce });
});

router.post("/verify", async (req, res) => {
  try {
    const { message, signature } = walletAuthSchema.parse(req.body);
    const siwe = new SiweMessage(message);
    const fields = await siwe.verify({ signature });

    if (!nonceStore.has(fields.data.nonce)) {
      return res.status(401).json({ error: "Invalid nonce" });
    }

    nonceStore.delete(fields.data.nonce);

    const token = jwt.sign(
      { address: fields.data.address },
      process.env.JWT_SECRET ?? "dev-secret",
      { expiresIn: "15m" }
    );

    res.json({ token, address: fields.data.address });
  } catch (error) {
    res.status(401).json({ error: "Signature verification failed" });
  }
});

export const authRouter = router;
