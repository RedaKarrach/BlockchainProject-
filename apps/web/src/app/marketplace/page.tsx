"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { products } from "@/lib/products";

export default function MarketplacePage() {
  return (
    <main className="min-h-screen bg-mist">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <header className="mb-12">
          <Badge tone="neutral">Shop</Badge>
          <h1 className="mt-4 text-4xl font-semibold text-ink">Browse our verified products</h1>
          <p className="mt-4 text-lg text-ink/70">
            All items are protected with secure escrow and fast delivery.
          </p>
        </header>

        <section className="grid gap-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: index * 0.05 }}
              >
                <Link
                  href={`/products/${product.id}`}
                  className="group block rounded-2xl border border-ink/10 bg-white/80 overflow-hidden shadow-glass transition hover:-translate-y-1"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-ink/5 to-ink/10">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect fill='%23f0f0f0' width='400' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%23999'%3EProduct Image%3C/text%3E%3C/svg%3E";
                      }}
                    />
                    <div className="absolute top-3 left-3">
                      <Badge tone="glow" className="text-xs">{product.tag}</Badge>
                    </div>
                  </div>
                  <div className="p-5">
                    <h2 className="text-lg font-semibold text-ink">{product.name}</h2>
                    <p className="mt-2 text-sm text-ink/60">{product.description}</p>
                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-xl font-bold text-ink">{product.priceEth} ETH</span>
                      <Badge tone="neutral" className="text-xs">{product.trust}</Badge>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
