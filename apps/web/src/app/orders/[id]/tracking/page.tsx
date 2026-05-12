"use client";

import { GlassPanel } from "@/components/ui/glass-panel";
import { Badge } from "@/components/ui/badge";
import { ActivityStream } from "@/components/analytics/activity-stream";

export default function OrderTrackingPage() {
  return (
    <main className="min-h-screen bg-mist">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <header>
          <Badge tone="neutral">Order tracking</Badge>
          <h1 className="mt-4 text-4xl font-semibold text-ink">Order ORD-1049</h1>
          <p className="mt-4 text-sm text-ink/60">
            Live custody timeline with escrow status and delivery confirmations.
          </p>
        </header>

        <section className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <GlassPanel>
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Escrow status</p>
            <p className="mt-4 text-2xl font-semibold text-ink">Pending buyer confirmation</p>
            <div className="mt-6 space-y-3 text-sm text-ink/70">
              <div className="flex justify-between">
                <span>Escrow contract</span>
                <span>0xE2...4F1</span>
              </div>
              <div className="flex justify-between">
                <span>Release window</span>
                <span>34 hours</span>
              </div>
              <div className="flex justify-between">
                <span>Dispute coverage</span>
                <span>Enabled</span>
              </div>
            </div>
          </GlassPanel>
          <GlassPanel>
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Delivery milestones</p>
            <div className="mt-6 space-y-4">
              {[
                { label: "Escrow created", detail: "Funds locked on-chain", time: "2h ago" },
                { label: "Carrier handoff", detail: "Helix Logistics", time: "1h ago" },
                { label: "Warehouse scan", detail: "Casablanca hub", time: "20m ago" }
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-ink/10 bg-white/90 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">{item.label}</p>
                    <span className="text-xs text-ink/50">{item.time}</span>
                  </div>
                  <p className="mt-2 text-xs text-ink/60">{item.detail}</p>
                </div>
              ))}
            </div>
          </GlassPanel>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <ActivityStream
            items={[
              { title: "Custody proof", detail: "Hash anchored in block 18,204,989", time: "15m ago" },
              { title: "Escrow status", detail: "Awaiting buyer confirmation", time: "30m ago" },
              { title: "Review slot", detail: "Ready after delivery", time: "1h ago" }
            ]}
          />
          <GlassPanel>
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Buyer checklist</p>
            <div className="mt-6 space-y-3 text-sm text-ink/70">
              <div className="flex justify-between">
                <span>Inspect packaging</span>
                <span>Pending</span>
              </div>
              <div className="flex justify-between">
                <span>Confirm delivery</span>
                <span>Pending</span>
              </div>
              <div className="flex justify-between">
                <span>Submit review</span>
                <span>Locked</span>
              </div>
            </div>
          </GlassPanel>
        </section>
      </div>
    </main>
  );
}
