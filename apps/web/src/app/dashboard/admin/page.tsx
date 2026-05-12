"use client";

import { GlassPanel } from "@/components/ui/glass-panel";
import { MetricStrip } from "@/components/analytics/metric-strip";
import { ActivityStream } from "@/components/analytics/activity-stream";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-10">
      <header>
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">Admin operations</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Security posture and protocol health</h1>
        <p className="mt-3 text-sm text-ink/60">
          Monitor compliance events, escrow risk, and platform integrity signals.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <MetricStrip title="Active merchants" value="42" trend="+5" tone="glow" />
        <MetricStrip title="Dispute queue" value="3" trend="Low" tone="neutral" />
        <MetricStrip title="Audit alerts" value="0" trend="Clear" tone="coral" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Compliance signals</p>
          <div className="mt-6 grid gap-4">
            {[
              "Escrow contracts aligned with policy ledger version 3.2",
              "All merchant wallets verified via KYC attestations",
              "On-chain review mapping passes anomaly checks",
              "Dispute arbitration pool fully funded"
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-ink/10 bg-white/90 p-4 text-sm text-ink/70">
                {item}
              </div>
            ))}
          </div>
        </GlassPanel>
        <ActivityStream
          items={[
            { title: "Escrow policy synced", detail: "Hash anchored in block 18,204,990", time: "15m ago" },
            { title: "Vendor approved", detail: "Nova Supply cleared onboarding", time: "2h ago" },
            { title: "Audit export", detail: "Compliance PDF generated", time: "5h ago" }
          ]}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Risk posture</p>
          <p className="mt-4 text-2xl font-semibold text-ink">Low exposure</p>
          <p className="mt-3 text-sm text-ink/60">Escrow liquidity is within the safe band across all markets.</p>
          <div className="mt-6 space-y-3 text-sm text-ink/70">
            <div className="flex justify-between">
              <span>Pending disputes</span>
              <span>3 cases</span>
            </div>
            <div className="flex justify-between">
              <span>Escrow liquidity</span>
              <span>$12.8M</span>
            </div>
            <div className="flex justify-between">
              <span>Review integrity</span>
              <span>99.2%</span>
            </div>
          </div>
        </GlassPanel>
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Governance activity</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              "Emergency multisig tested this week.",
              "Policy updates locked for Q2.",
              "Audit trail exports archived.",
              "Incident response drills completed."
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-ink/10 bg-white/90 p-4 text-sm text-ink/70">
                {item}
              </div>
            ))}
          </div>
        </GlassPanel>
      </section>
    </div>
  );
}
