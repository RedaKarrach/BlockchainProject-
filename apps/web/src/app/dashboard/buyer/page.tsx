"use client";

import { MetricStrip } from "@/components/analytics/metric-strip";
import { ActivityStream } from "@/components/analytics/activity-stream";
import { GlassPanel } from "@/components/ui/glass-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { TxHistory } from "@/components/web3/tx-history";

export default function BuyerDashboardPage() {
  return (
    <div className="space-y-10">
      <header>
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">Buyer console</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Your escrow-backed purchases</h1>
        <p className="mt-3 text-sm text-ink/60">
          Monitor deliveries, release funds, and keep a live view of your trust metrics.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <MetricStrip title="Active escrows" value="6" trend="Stable" tone="glow" />
        <MetricStrip title="Pending deliveries" value="2" trend="-1" tone="neutral" />
        <MetricStrip title="Verified reviews" value="14" trend="+3" tone="coral" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Recent orders</p>
          <div className="mt-6 space-y-4">
            {[
              { id: "ORD-1049", status: "Escrow pending", price: "0.38 ETH", eta: "36h" },
              { id: "ORD-1031", status: "Fulfillment", price: "1.12 ETH", eta: "18h" },
              { id: "ORD-1017", status: "Delivered", price: "0.84 ETH", eta: "Released" }
            ].map((order) => (
              <div key={order.id} className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/90 p-4">
                <div>
                  <p className="text-sm font-semibold text-ink">{order.id}</p>
                  <p className="text-xs text-ink/60">{order.status}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-ink">{order.price}</p>
                  <p className="text-xs text-ink/50">ETA {order.eta}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
        <ActivityStream
          items={[
            { title: "Delivery confirmed", detail: "Escrow release queued", time: "12m ago" },
            { title: "Dispute window opened", detail: "Order ORD-1049", time: "1h ago" },
            { title: "Supplier verified", detail: "Quantum Mesh Router", time: "3h ago" }
          ]}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Escrow safety</p>
          <p className="mt-4 text-2xl font-semibold text-ink">High assurance</p>
          <p className="mt-3 text-sm text-ink/60">All current escrows align with SLA guarantees.</p>
          <div className="mt-6 space-y-3 text-sm text-ink/70">
            <div className="flex justify-between">
              <span>Release triggers</span>
              <span>Auto-confirm enabled</span>
            </div>
            <div className="flex justify-between">
              <span>Review proofs</span>
              <span>On-chain mapped</span>
            </div>
            <div className="flex justify-between">
              <span>Dispute coverage</span>
              <span>Multi-sig ready</span>
            </div>
          </div>
        </GlassPanel>
        <TxHistory />
      </section>

      <section className="grid gap-6">
        <EmptyState
          title="No open disputes"
          description="All orders are within verified delivery windows. Disputes will appear here for arbitration."
          action={{ label: "Review audit trail", href: "/explorer" }}
        />
      </section>
    </div>
  );
}
