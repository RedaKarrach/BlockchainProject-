"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { GlassPanel } from "@/components/ui/glass-panel";
import { Skeleton } from "@/components/ui/skeleton";

const products = [
  {
    id: "escrow-001",
    name: "Hardware Wallet Pro",
    price: "0.38 ETH",
    tag: "Escrow Ready",
    trust: "Verified Merchant"
  },
  {
    id: "escrow-002",
    name: "Quantum Mesh Router",
    price: "1.12 ETH",
    tag: "Secure Supply",
    trust: "On-chain Proven"
  },
  {
    id: "escrow-003",
    name: "Zero-Trust NAS",
    price: "0.84 ETH",
    tag: "Enterprise Grade",
    trust: "Immutable Tracking"
  }
];

export default function MarketplacePage() {
  return (
    <main className="min-h-screen bg-mist">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <header className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Badge tone="neutral">Marketplace</Badge>
            <h1 className="mt-4 text-4xl font-semibold text-ink">Trusted hardware, verified supply chains.</h1>
            <p className="mt-4 text-sm text-ink/60">
              Curated storefronts with on-chain proof, escrowed settlement, and verifiable logistics records.
            </p>
          </div>
          <GlassPanel className="flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Live escrow coverage</p>
              <p className="mt-4 text-2xl font-semibold text-ink">4,102 orders</p>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-xs text-ink/50">
              <span>48h release</span>
              <span>0.7% dispute</span>
              <span>94.6% verified</span>
            </div>
          </GlassPanel>
        </header>

        <section className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="grid gap-6 md:grid-cols-2">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: index * 0.05 }}
              >
                <Link
                  href={`/products/${product.id}`}
                  className="group block rounded-3xl border border-ink/10 bg-white/80 p-6 shadow-glass transition hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-ink/50">
                    <span>{product.tag}</span>
                    <span>{product.trust}</span>
                  </div>
                  <h2 className="mt-10 text-2xl font-semibold text-ink">{product.name}</h2>
                  <p className="mt-4 text-sm text-ink/60">Escrowed settlement with on-chain proof of delivery.</p>
                  <div className="mt-8 flex items-center justify-between">
                    <span className="text-lg font-semibold text-ink">{product.price}</span>
                    <span className="text-sm text-ink/50">View integrity</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="space-y-6">
            <GlassPanel>
              <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Integrity preview</p>
              <div className="mt-6 space-y-3">
                <Skeleton className="h-16" />
                <Skeleton className="h-10" />
                <Skeleton className="h-12" />
              </div>
              <p className="mt-4 text-xs text-ink/50">Loading top escrow transactions.</p>
            </GlassPanel>
            <GlassPanel>
              <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Risk lens</p>
              <p className="mt-3 text-2xl font-semibold text-ink">Low volatility</p>
              <p className="mt-2 text-sm text-ink/60">
                Supply chains certified across 19 verified vendors.
              </p>
            </GlassPanel>
          </div>
        </section>
      </div>
    </main>
  );
}
