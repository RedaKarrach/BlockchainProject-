"use client";

import { GlassPanel } from "@/components/ui/glass-panel";
import { MetricStrip } from "@/components/analytics/metric-strip";
import { ActivityStream } from "@/components/analytics/activity-stream";
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/api";

type AdminSummary = {
  activeMerchants: number;
  disputeQueue: number;
  auditAlerts: number;
  totalOrders: number;
  activeEscrows: number;
  totalVolumeEth: string;
};

type AuditEvent = {
  id: string;
  type: string;
  orderId: string;
  txHash: string;
  blockNumber: number;
  time: string;
};

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const [summaryResponse, eventsResponse] = await Promise.all([
          fetchJson<{ summary: AdminSummary }>("/audit/summary"),
          fetchJson<{ items: AuditEvent[] }>("/audit/events")
        ]);

        if (!isMounted) return;
        setSummary(summaryResponse.summary);
        setEvents(eventsResponse.items);
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : "Failed to load admin data.");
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
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">Admin operations</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Security posture and protocol health</h1>
        <p className="mt-3 text-sm text-ink/60">
          Monitor compliance events, escrow risk, and platform integrity signals.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <MetricStrip
          title="Active merchants"
          value={summary ? String(summary.activeMerchants) : "--"}
          trend={summary ? "+" + summary.activeMerchants : "--"}
          tone="glow"
        />
        <MetricStrip
          title="Dispute queue"
          value={summary ? String(summary.disputeQueue) : "--"}
          trend={summary && summary.disputeQueue === 0 ? "Clear" : "Review"}
          tone="neutral"
        />
        <MetricStrip
          title="Audit alerts"
          value={summary ? String(summary.auditAlerts) : "--"}
          trend={summary && summary.auditAlerts === 0 ? "Clear" : "Action"}
          tone="coral"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <GlassPanel>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Compliance signals</p>
          <div className="mt-6 grid gap-4">
            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            ) : (
              [
                `Total orders: ${summary?.totalOrders ?? "--"}`,
                `Active escrows: ${summary?.activeEscrows ?? "--"}`,
                `Escrow volume: ${summary?.totalVolumeEth ?? "--"} ETH`,
                `Dispute queue: ${summary?.disputeQueue ?? "--"}`
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-ink/10 bg-white/90 p-4 text-sm text-ink/70">
                  {item}
                </div>
              ))
            )}
          </div>
        </GlassPanel>
        <ActivityStream
          items={events.map((event) => ({
            title: event.type,
            detail: `${event.orderId.slice(0, 8)}...`,
            time: event.time
          }))}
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
