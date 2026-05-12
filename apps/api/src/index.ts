import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { authRouter } from "./routes/auth";
import { ordersRouter } from "./routes/orders";
import { auditRouter } from "./routes/audit";
import { escrowRouter } from "./routes/escrow";
import { reviewsRouter } from "./routes/reviews";
import { apiRateLimiter } from "./middleware/rateLimit";

const app = express();
const port = Number(process.env.API_PORT ?? 4000);

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*" }));
app.use(express.json({ limit: "2mb" }));
app.use(apiRateLimiter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "api" });
});

app.use("/auth", authRouter);
app.use("/orders", ordersRouter);
app.use("/audit", auditRouter);
app.use("/escrow", escrowRouter);
app.use("/reviews", reviewsRouter);

app.listen(port, () => {
  console.log(`API listening on :${port}`);
});
