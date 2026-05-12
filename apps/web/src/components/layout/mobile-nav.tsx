"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useUiStore } from "@/store/ui";

const links = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/explorer", label: "Explorer" },
  { href: "/dashboard/buyer", label: "Buyer" },
  { href: "/dashboard/seller", label: "Seller" },
  { href: "/dashboard/admin", label: "Admin" }
];

export function MobileNav() {
  const { isMobileNavOpen, closeMobileNav } = useUiStore();

  return (
    <AnimatePresence>
      {isMobileNavOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink/30 backdrop-blur"
          onClick={closeMobileNav}
        >
          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            className="mx-6 mt-20 rounded-3xl border border-ink/10 bg-white/90 p-6 shadow-glass"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="text-xs uppercase tracking-[0.2em] text-ink/50">Navigate</div>
            <div className="mt-4 grid gap-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-2xl border border-ink/10 bg-white/80 px-4 py-3 text-sm text-ink"
                  onClick={closeMobileNav}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
