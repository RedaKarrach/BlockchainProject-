"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassPanel } from "@/components/ui/glass-panel";
import { ActivityStream } from "@/components/analytics/activity-stream";
import { SignalChart } from "@/components/analytics/signal-chart";
import { TxModal } from "@/components/web3/tx-modal";
import { useTxStore } from "@/store/tx";
import { buildOrderId, getEscrowContract, getSigner } from "@/lib/web3";
import { parseEther } from "ethers";
import { useState } from "react";
import { shortAddress } from "@/lib/wallet";

const timeline = [
  { label: "Order Created", detail: "Escrow initialized", time: "2m ago" },
  { label: "Fulfillment", detail: "Carrier handoff recorded", time: "1m ago" },
  { label: "Delivery", detail: "Pending buyer confirmation", time: "In progress" }
];

export default function ProductDetailPage() {
  const [txOpen, setTxOpen] = useState(false);
  const [txTitle, setTxTitle] = useState("Escrow reservation");
  const [txHash, setTxHash] = useState<string | undefined>();
  const [txStatus, setTxStatus] = useState<"pending" | "confirmed" | "failed">("pending");
  const [txGas, setTxGas] = useState<string | undefined>();
  const [txConfirmations, setTxConfirmations] = useState<number | undefined>();
  const [escrowState, setEscrowState] = useState("Pending");
  const addTx = useTxStore((state) => state.addTx);
  const updateTx = useTxStore((state) => state.updateTx);
  const escrowAddress = process.env.NEXT_PUBLIC_CONTRACT_ESCROW ?? "";
  const staticOrderHash = buildOrderId("escrow-001");

  const stateLabel = (state: number | bigint) => {
    const map = ["Pending", "Funded", "Shipped", "Delivered", "Disputed", "Released", "Refunded"];
    const index = Number(state);
    return map[index] ?? "Unknown";
  };

  const handleReserve = async () => {
    const seller = process.env.NEXT_PUBLIC_SELLER_WALLET ?? "";
    if (!seller) {
      setTxTitle("Missing seller wallet");
      setTxStatus("failed");
      setTxOpen(true);
      return;
    }

    try {
      const signer = await getSigner();
      const from = signer ? await signer.getAddress() : undefined;
      const escrow = await getEscrowContract();
      const orderId = buildOrderId(`escrow-001-${Date.now()}`);
      const orderHash = buildOrderId(`hash-escrow-001-${Date.now()}`);
      const amount = parseEther("0.38");

      setTxTitle("Create escrow");
      setTxStatus("pending");
      setTxOpen(true);

      const createTx = await escrow.createEscrow(orderId, seller, amount, orderHash, 48 * 3600);
      setTxHash(createTx.hash);
      addTx({ hash: createTx.hash, title: "Create escrow", status: "pending", from, createdAt: Date.now() });
      const createReceipt = await createTx.wait(1);
      updateTx(createTx.hash, {
        status: "confirmed",
        gasUsed: createReceipt?.gasUsed?.toString(),
        blockNumber: createReceipt?.blockNumber,
        confirmations: createReceipt?.confirmations
      });

      setTxTitle("Deposit payment");
      const depositTx = await escrow.depositPayment(orderId, { value: amount });
      setTxHash(depositTx.hash);
      addTx({ hash: depositTx.hash, title: "Deposit payment", status: "pending", from, createdAt: Date.now() });
      const depositReceipt = await depositTx.wait(1);
      setTxGas(depositReceipt?.gasUsed?.toString());
      setTxConfirmations(depositReceipt?.confirmations);
      setTxStatus("confirmed");
      updateTx(depositTx.hash, {
        status: "confirmed",
        gasUsed: depositReceipt?.gasUsed?.toString(),
        blockNumber: depositReceipt?.blockNumber,
        confirmations: depositReceipt?.confirmations
      });

      const escrowInfo = await escrow.getEscrow(orderId);
      setEscrowState(stateLabel(escrowInfo.state));
    } catch {
      setTxStatus("failed");
    }
  };

  return (
    <main className="min-h-screen bg-mist">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]"
        >
          <div>
            <Badge tone="neutral">Hardware Wallet Pro</Badge>
            <h1 className="mt-4 text-4xl font-semibold text-ink">Escrow-backed cold storage with audited supply chain.</h1>
            <p className="mt-6 text-lg text-ink/70">
              Each unit is verified on-chain, with immutable custody events and escrow settlement for total buyer trust.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button onClick={handleReserve}>Reserve with Escrow</Button>
              <Button variant="secondary">View Contract</Button>
            </div>
          </div>
          <GlassPanel>
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">On-chain integrity</p>
            <p className="mt-6 text-3xl font-semibold text-ink">0.38 ETH</p>
            <div className="mt-6 space-y-4 text-sm text-ink/70">
              <div className="flex justify-between">
                <span>Escrow state</span>
                <span>{escrowState}</span>
              </div>
              <div className="flex justify-between">
                <span>Escrow contract</span>
                <span>{shortAddress(escrowAddress)}</span>
              </div>
              <div className="flex justify-between">
                <span>Order hash</span>
                <span>{shortAddress(staticOrderHash)}</span>
              </div>
              <div className="flex justify-between">
                <span>Merchant trust score</span>
                <span>98.4%</span>
              </div>
            </div>
          </GlassPanel>
        </motion.header>

        <section className="mt-16 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <GlassPanel>
            <h2 className="text-lg font-semibold text-ink">Integrity timeline</h2>
            <div className="mt-6 space-y-4">
              {timeline.map((item) => (
                <div key={item.label} className="flex items-start justify-between rounded-2xl border border-ink/10 bg-white/90 p-4">
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.label}</p>
                    <p className="text-sm text-ink/60">{item.detail}</p>
                  </div>
                  <span className="text-xs text-ink/50">{item.time}</span>
                </div>
              ))}
            </div>
          </GlassPanel>
          <div className="space-y-8">
            <GlassPanel>
              <h2 className="text-lg font-semibold text-ink">Escrow guarantees</h2>
              <p className="mt-4 text-sm text-ink/60">
                Funds stay locked until buyer confirms delivery. Disputes trigger a multi-sig review flow and
                resolve via on-chain arbitration.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {[
                  "Immutable order trail",
                  "Verified merchant identity",
                  "Auto-release on delivery",
                  "Review proof mapped to purchase",
                  "Custody proofs from fulfillment partners"
                ].map((item) => (
                  <div key={item} className="rounded-2xl border border-ink/10 bg-white/90 p-4 text-sm text-ink/70">
                    {item}
                  </div>
                ))}
              </div>
            </GlassPanel>
            <SignalChart
              title="Trust signals"
              series={[
                { label: "Verified supplier", value: 92 },
                { label: "Delivery SLA", value: 86 },
                { label: "Dispute clarity", value: 78 },
                { label: "Review proof", value: 95 }
              ]}
            />
          </div>
        </section>

        <section className="mt-16 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <ActivityStream
            items={[
              { title: "Escrow created", detail: "Buyer locked 0.38 ETH", time: "2m ago" },
              { title: "Logistics update", detail: "Carrier handoff recorded", time: "1m ago" },
              { title: "Review signal", detail: "Proof hash anchored", time: "just now" }
            ]}
          />
          <GlassPanel>
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Fulfillment confidence</p>
            <p className="mt-4 text-3xl font-semibold text-ink">High assurance</p>
            <p className="mt-3 text-sm text-ink/60">
              Real-time custody metrics and escrow safety checks indicate no anomalies in this order.
            </p>
            <div className="mt-6 grid gap-3 text-sm text-ink/70">
              <div className="flex items-center justify-between">
                <span>Custody handoffs</span>
                <span>3 of 3 verified</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Dispute window</span>
                <span>34 hours remaining</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Arbitration pool</span>
                <span>Multi-sig ready</span>
              </div>
            </div>
          </GlassPanel>
        </section>
        <TxModal
          isOpen={txOpen}
          title={txTitle}
          hash={txHash}
          status={txStatus}
          gasUsed={txGas}
          confirmations={txConfirmations}
          onClose={() => setTxOpen(false)}
        />
      </div>
    </main>
  );
}
