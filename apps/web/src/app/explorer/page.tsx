"use client";

import { GlassPanel } from "@/components/ui/glass-panel";
import { Badge } from "@/components/ui/badge";
import { TxHistory } from "@/components/web3/tx-history";

const transactions = [
  {
    hash: "0x90f1...4b8a",
    type: "EscrowCreated",
    value: "0.38 ETH",
    block: "18,204,991",
    status: "Confirmed"
  },
  {
    hash: "0x4d2c...a7f1",
    type: "FundsReleased",
    value: "1.12 ETH",
    block: "18,204,982",
    status: "Confirmed"
  },
  {
    hash: "0x7e8b...9c2d",
    type: "ReviewVerified",
    value: "Proof",
    block: "18,204,972",
    status: "Finalized"
  }
];

export default function ExplorerPage() {
  return (
    <main className="min-h-screen bg-mist">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <header>
          <Badge tone="neutral">Blockchain Explorer</Badge>
          <h1 className="mt-4 text-4xl font-semibold text-ink">Transaction integrity, verified.</h1>
          <p className="mt-4 text-sm text-ink/60">
            Track escrow activity, review proofs, and custody events with a clear audit trail.
          </p>
        </header>

        <section className="mt-10 grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
          <GlassPanel>
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Network status</p>
            <p className="mt-4 text-2xl font-semibold text-ink">Hardhat Local</p>
            <div className="mt-6 space-y-3 text-sm text-ink/70">
              <div className="flex justify-between">
                <span>Latest block</span>
                <span>18,204,991</span>
              </div>
              <div className="flex justify-between">
                <span>Gas baseline</span>
                <span>12 gwei</span>
              </div>
              <div className="flex justify-between">
                <span>Escrow volume</span>
                <span>312 ETH</span>
              </div>
            </div>
          </GlassPanel>
          <GlassPanel>
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Recent transactions</p>
            <div className="mt-6 space-y-4">
              {transactions.map((tx) => (
                <div key={tx.hash} className="rounded-2xl border border-ink/10 bg-white/90 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">{tx.type}</p>
                    <span className="text-xs text-ink/50">{tx.status}</span>
                  </div>
                  <p className="mt-2 text-xs text-ink/60">{tx.hash}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
                    <span>{tx.value}</span>
                    <span>Block {tx.block}</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassPanel>
        </section>

        <section className="mt-10">
          <TxHistory />
        </section>
      </div>
    </main>
  );
}
