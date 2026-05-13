"use client";

import { GlassPanel } from "@/components/ui/glass-panel";
import { MetricStrip } from "@/components/analytics/metric-strip";
import { SignalChart } from "@/components/analytics/signal-chart";
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/api";

type RecentOrder = {
  id: string;
  status: string;
  total: string;
  txHash?: string;
  updatedAt?: string;
};

export default function SellerDashboardPage() {
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const response = await fetchJson<{ items: RecentOrder[] }>("/orders/recent");
        if (!isMounted) return;
        setOrders(response.items);
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : "Failed to load shipments.");
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">Seller cockpit</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Fulfillment and escrow performance</h1>
        <p className="mt-3 text-sm text-ink/60">
          Optimize supply chain trust signals and keep settlement cycles short.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <MetricStrip title="Active shipments" value="18" trend="+4" tone="glow" />
        <MetricStrip title="Avg release time" value="28h" trend="-6%" tone="neutral" />
        <MetricStrip title="Seller rating" value="4.9" trend="Top tier" tone="coral" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Shipment radar</p>
          <div className="mt-6 space-y-4">
            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-ink/10 bg-white/90 p-4 text-sm text-ink/60">
                No shipments yet. New orders will appear here.
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="rounded-2xl border border-ink/10 bg-white/90 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">{order.id}</p>
                    <span className="text-xs text-ink/50">{order.status}</span>
                  </div>
                  <p className="mt-2 text-xs text-ink/60">Total {order.total}</p>
                </div>
              ))
            )}
          </div>
        </GlassPanel>
        <SignalChart
          title="Trust signal blend"
          series={[
            { label: "Custody proof", value: 89 },
            { label: "On-time rate", value: 83 },
            { label: "Dispute clarity", value: 91 },
            { label: "Review mapping", value: 96 }
          ]}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Escrow releases</p>
          <p className="mt-4 text-2xl font-semibold text-ink">$182,400 pending</p>
          <p className="mt-3 text-sm text-ink/60">Expected to release within the next 48 hours.</p>
          <div className="mt-6 space-y-3 text-sm text-ink/70">
            <div className="flex justify-between">
              <span>Auto release enabled</span>
              <span>92%</span>
            </div>
            <div className="flex justify-between">
              <span>Manual review</span>
              <span>8%</span>
            </div>
          </div>
        </GlassPanel>
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Buyer feedback</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              "Shipping updates are crystal clear.",
              "Escrow release was immediate.",
              "Proof of delivery felt secure.",
              "The audit trail sealed the deal."
            ].map((quote) => (
              <div key={quote} className="rounded-2xl border border-ink/10 bg-white/90 p-4 text-sm text-ink/70">
                {quote}
              </div>
            ))}
          </div>
        </GlassPanel>
      </section>
    </div>
  );
}
