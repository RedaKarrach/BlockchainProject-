# Frontend Foundation

## Folder structure
- apps/web/src/app: Next.js App Router pages and layouts
- apps/web/src/components: UI primitives and layout blocks
- apps/web/src/components/analytics: metric strips and signal charts
- apps/web/src/components/layout: top nav, mobile nav, sidebar, dashboard shell
- apps/web/src/components/ui: shadcn-style primitives
- apps/web/src/lib: utilities and wallet helpers
- apps/web/src/store: Zustand stores for UI and wallet state

## Design system
- Typography: `Space Grotesk` for headings, `Instrument Serif` for body.
- Colors: ink, mist, cloud, steel, glacier, glow, coral, mint, ember.
- Surfaces: layered glass panels and soft borders for premium depth.
- Motion: Framer Motion used for staged reveals and panel elevation.

## Theme configuration
- Tailwind tokens live in `apps/web/tailwind.config.ts`.
- Global CSS variables in `apps/web/src/app/globals.css`.

## Layout architecture
- Root layout wraps all pages with TopNav, MobileNav, Footer, and React Query provider.
- Dashboard layout injects a Sidebar and content shell for ops pages.

## Navigation system
- Desktop nav: `TopNav`.
- Mobile nav: `MobileNav` overlay driven by Zustand state.

## Sidebar system
- `Sidebar` shows workspace routes and adapts to open/closed state.

## Global state management
- `useUiStore` handles sidebar and mobile nav.
- `useWalletStore` holds wallet connection state.

## Wallet connection architecture
- Injected provider check with `eth_requestAccounts`.
- Connected state stored in Zustand, rendered in TopNav.

## Web3 integration
- `lib/web3.ts` provides contract helpers and order ID hashing.
- `store/tx.ts` tracks tx lifecycle, gas usage, and confirmations.
- `components/web3/tx-modal.tsx` and `tx-history.tsx` surface live tx metadata.

## Reusable component strategy
- `GlassPanel`, `Badge`, `Button`, `Skeleton`, `EmptyState` are reusable primitives.
- Analytics components (`MetricStrip`, `SignalChart`, `ActivityStream`) compose dashboards.
