"use client";

import Link from "next/link";
import { Gauge, Package, ShieldCheck, Store, Users } from "lucide-react";
import { useUiStore } from "@/store/ui";

const items = [
  { href: "/dashboard/buyer", label: "Buyer Overview", icon: Gauge },
  { href: "/dashboard/seller", label: "Seller Control", icon: Store },
  { href: "/dashboard/admin", label: "Admin Ops", icon: ShieldCheck },
  { href: "/orders/ORD-1049/tracking", label: "Order Tracking", icon: Package },
  { href: "/explorer", label: "Chain Explorer", icon: Users }
];

export function Sidebar() {
  const isSidebarOpen = useUiStore((state) => state.isSidebarOpen);

  return (
    <aside
      className={`hidden min-h-screen border-r border-ink/10 bg-white/70 px-6 py-8 backdrop-blur md:block ${
        isSidebarOpen ? "w-64" : "w-20"
      }`}
    >
      <div className="text-xs uppercase tracking-[0.3em] text-ink/50">Workspace</div>
      <nav className="mt-8 grid gap-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/80 px-3 py-2 text-sm text-ink/80 hover:text-ink"
          >
            <item.icon className="h-4 w-4" />
            {isSidebarOpen ? <span>{item.label}</span> : null}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
