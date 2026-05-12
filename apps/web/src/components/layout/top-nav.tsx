"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui";
import { useWalletStore } from "@/store/wallet";
import { shortAddress } from "@/lib/wallet";
import { useEffect } from "react";

const links = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/explorer", label: "Explorer" },
  { href: "/dashboard/buyer", label: "Dashboard" }
];

export function TopNav() {
  const toggleMobileNav = useUiStore((state) => state.toggleMobileNav);
  const { address, connect, disconnect, isConnecting, initialize } = useWalletStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-ink/10 bg-white/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleMobileNav}
            className="rounded-full border border-ink/10 bg-white/80 p-2 md:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="text-sm uppercase tracking-[0.4em] text-ink/70">
            ChainShop Nexus
          </Link>
        </div>
        <nav className="hidden items-center gap-6 text-sm text-ink/70 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => (address ? disconnect() : connect())}
          disabled={isConnecting}
        >
          {isConnecting ? "Connecting" : shortAddress(address)}
        </Button>
      </div>
    </header>
  );
}
