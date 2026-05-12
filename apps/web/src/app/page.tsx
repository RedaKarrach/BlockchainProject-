"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ShieldCheck, Sparkles, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassPanel } from "@/components/ui/glass-panel";
import { MetricStrip } from "@/components/analytics/metric-strip";

const highlights = [
  {
    title: "Escrow-native payments",
    desc: "Funds are locked on-chain until delivery is verified.",
    icon: ShieldCheck
  },
  {
    title: "Immutable order graph",
    desc: "Every fulfillment event is signed and preserved.",
    icon: Sparkles
  },
  {
    title: "Verified reputation",
    desc: "Reviews map to on-chain purchases for real trust.",
    icon: ShieldCheck
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-hero-grid">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative grid gap-14 lg:grid-cols-[1.2fr_0.8fr]"
        >
          <div className="relative">
            <div className="pointer-events-none absolute -left-12 top-6 h-40 w-40 rounded-full bg-glow/20 blur-3xl" />
            <Badge tone="glow">Trustless commerce stack</Badge>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.02] text-ink">
              Premium commerce, anchored in escrow and cryptographic proof.
            </h1>
            <p className="mt-6 text-lg text-ink/70">
              ChainShop Nexus unifies verified supply chains, on-chain order integrity, and buyer-first settlement
              into a storefront that feels like a funded Web3 startup.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild className="group">
                <Link href="/marketplace">
                  Explore Marketplace
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/explorer">View Chain Explorer</Link>
              </Button>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <GlassPanel>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Escrow coverage</p>
                    <p className="mt-3 text-2xl font-semibold text-ink">$12.8M locked</p>
                  </div>
                  <ShieldCheck className="h-6 w-6 text-ink" />
                </div>
                <p className="mt-3 text-sm text-ink/60">Across 4,102 active orders</p>
              </GlassPanel>
              <GlassPanel>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Integrity score</p>
                    <p className="mt-3 text-2xl font-semibold text-ink">99.2%</p>
                  </div>
                  <Sparkles className="h-6 w-6 text-ink" />
                </div>
                <p className="mt-3 text-sm text-ink/60">Verified by 18,204,991 blocks</p>
              </GlassPanel>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
            className="rounded-3xl border border-white/60 bg-white/60 p-8 shadow-glass backdrop-blur"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-ink/50">
              <span>Integrity console</span>
              <span>Block 18,204,991</span>
            </div>
            <div className="mt-6 space-y-4">
              {highlights.map((item) => (
                <div key={item.title} className="flex gap-4 rounded-2xl border border-ink/10 bg-white/80 p-4">
                  <item.icon className="h-5 w-5 text-ink" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="text-sm text-ink/60">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-2xl bg-ink p-4 text-white">
              <p className="text-sm">Escrow coverage</p>
              <p className="text-2xl font-semibold">$12.8M locked</p>
              <p className="text-xs text-white/70">Across 4,102 active orders</p>
            </div>
          </motion.div>
        </motion.section>

        <section className="mt-20 grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
          <div className="rounded-3xl border border-ink/10 bg-white/80 p-6 shadow-glass">
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Protocol orchestration</p>
            <h2 className="mt-4 text-3xl font-semibold text-ink">Every order, verifiable in seconds.</h2>
            <p className="mt-4 text-sm text-ink/60">
              We anchor order proofs and verified reviews on-chain while the UI stays consumer-grade. Your buyers
              experience premium checkout, your auditors see the entire immutable trail.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-ink/70">
              <Layers className="h-4 w-4" />
              Layered settlement, dispute handling, and review verification.
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <MetricStrip title="Escrow velocity" value="2.4 hrs" trend="-12%" tone="glow" />
            <MetricStrip title="Dispute ratio" value="0.7%" trend="Stable" tone="neutral" />
            <MetricStrip title="Verified reviews" value="94.6%" trend="+6%" tone="coral" />
          </div>
        </section>

        <section className="mt-20 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-ink/10 bg-white/80 p-8 shadow-glass">
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Security-first operations</p>
            <h2 className="mt-4 text-3xl font-semibold text-ink">Designed for compliance reviews and investor demos.</h2>
            <div className="mt-6 grid gap-4">
              {[
                "Escrow policies enforced by smart contracts, not manual ops",
                "Immutable audit trail with chain anchors per order",
                "Verified reviews mapped to actual purchase proofs",
                "Tamper-evident logistics events and custody hops"
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-ink/10 bg-white/90 p-4 text-sm text-ink/70">
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-ink/10 bg-white/80 p-8 shadow-glass">
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Next steps</p>
            <h2 className="mt-4 text-3xl font-semibold text-ink">Launch your trustless storefront.</h2>
            <p className="mt-4 text-sm text-ink/60">
              Use ChainShop Nexus as your commerce layer for high-ticket hardware, global logistics, and brand trust.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Button asChild>
                <Link href="/dashboard/buyer">Open Buyer Console</Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/dashboard/seller">Review Seller Toolkit</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
