# ChainShop Nexus Architecture

## 1) Monorepo architecture
- Rationale: single repo for shared types, SDK, and contracts while keeping runtime services isolated.
- Strategy: workspaces for `apps/*` and `packages/*` with shared config and strict boundaries.

## 2) Full folder structure (enterprise)
- `apps/web`: Next.js App Router UI
- `apps/api`: Express API gateway
- `apps/indexer`: event-driven chain indexer
- `apps/docs`: architecture and security documentation
- `packages/contracts`: Solidity + Hardhat
- `packages/sdk`: typed REST + on-chain client
- `packages/types`: DTOs and shared types
- `packages/validators`: Zod schemas shared across API and UI
- `packages/config`: shared TS config
- `packages/ui`: design utilities and shared UI helpers
- `infra`: Dockerfiles, compose, Nginx gateway

## 3) Frontend / backend / blockchain separation
- Frontend: UI, wallet connection, transaction submission, UX state.
- Backend: auth, rate limiting, order API, integrity checks, audit endpoints.
- Blockchain: escrow, review verification, immutable order integrity hash.

## 4) Dockerized infrastructure architecture
- `mongodb`: primary data store.
- `hardhat`: local chain for dev.
- `api`: API gateway service.
- `indexer`: event synchronization worker.
- `web`: Next.js UI.
- `nginx`: gateway routing `/` to web and `/api` to API.

## 5) On-chain vs off-chain
- On-chain: escrow, review verification, immutable order integrity hash, lifecycle events.
- Off-chain: catalog, user profiles, operational analytics, notifications, search.

## 6) Database architecture (MongoDB)
- Collections: `users`, `sessions`, `orders`, `order_events`, `products`, `merchants`, `reviews`, `escrow_states`, `audit_logs`.
- Each `order` stores on-chain tx hash, block number, and event payload snapshots.

## 7) Smart contract interaction flow
1. User creates order draft in web app.
2. Web app requests SIWE nonce, then signs and verifies with API.
3. Web app submits escrow transaction via MetaMask.
4. Indexer listens for contract events and writes normalized data to MongoDB.
5. API exposes audit history to UI clients.

## 8) Event-driven synchronization architecture
- Indexer subscribes to `EscrowCreated`, `FundsReleased`, `ReviewVerified`.
- Events are normalized and persisted.
- API provides query endpoints for dashboards and user views.

## 9) API gateway structure
- `/auth`: SIWE nonce and verification.
- `/orders`: drafts, recent orders, status.
- `/audit`: immutable event history.
- Middleware: `helmet`, CORS, JSON size limits, rate limit placeholder.

## 10) Authentication architecture
- Wallet-first SIWE for user authentication.
- Nonce replay protection and short-lived JWTs.
- Future: OAuth for merchant/admin panels.

## Environment variables
- `apps/web/.env.example`: public chain endpoints and contract addresses.
- `apps/api/.env.example`: JWT secrets, RPC URL, contract addresses.
- `apps/indexer/.env.example`: RPC URL, MongoDB, start block.

## Docker Compose architecture
- Dev compose at `infra/compose/docker-compose.dev.yml`.
- Services networked with MongoDB + Hardhat node + API + Indexer + Web + Nginx.

## Shared types strategy
- `@chainsop/types` defines DTOs for API <-> UI.
- `@chainsop/sdk` consumes types and provides typed client helpers.

## Deployment strategy
- Web: Vercel or containerized Next.js.
- API: containerized service (Kubernetes/ECS).
- Indexer: worker service with autoscaling.
- Database: MongoDB Atlas or managed cluster.
- Contracts: deployed via Hardhat with multi-sig control.

## Communication matrix
- Web -> API: REST JSON over HTTPS, JWT for protected endpoints.
- Web -> MetaMask: SIWE signature + transaction signing.
- Web -> Smart contracts: escrow creation and review verification.
- API -> MongoDB: order, user, and audit persistence.
- API -> Smart contracts: read-only integrity checks.
- API -> Hardhat node: dev RPC for reads during local development.
- Indexer -> Smart contracts: event subscriptions.
- Indexer -> MongoDB: normalized event writes.
- MetaMask -> Hardhat node: signed tx submission in dev.

## Data flow (detailed)
1. User browses the marketplace and selects a product.
2. Web app requests SIWE nonce from API and signs via MetaMask.
3. API verifies signature and issues short-lived JWT.
4. Web app submits escrow transaction using the escrow contract.
5. Indexer listens to `EscrowCreated`, `FundsReleased`, `DisputeOpened`, `ReviewVerified` and stores them.
6. API surfaces real-time audit data to UI through `/audit` endpoints.

## Mermaid diagrams

### System overview
```mermaid
flowchart LR
  Web[Next.js Web App] -->|REST + SDK| API[API Gateway]
  Web -->|MetaMask| Wallet[MetaMask]
  Wallet -->|Tx Signed| Chain[Smart Contracts]
  API -->|Read/Write| DB[(MongoDB)]
  Indexer[Event Indexer] -->|Listen| Chain
  Indexer -->|Persist| DB
  API -->|Fetch On-Chain Status| Chain
```

### Event sync
```mermaid
sequenceDiagram
  participant W as Web App
  participant M as MetaMask
  participant C as Escrow Contract
  participant I as Indexer
  participant D as MongoDB
  W->>M: Request signature
  M->>C: Submit escrow tx
  C-->>I: Emit EscrowCreated
  I->>D: Normalize + store
  W->>D: Query status via API
```

### Auth flow
```mermaid
sequenceDiagram
  participant U as User
  participant W as Web App
  participant A as API Gateway
  U->>W: Connect wallet
  W->>A: Fetch SIWE nonce
  U->>W: Sign message
  W->>A: Verify signature
  A->>W: JWT token
```
