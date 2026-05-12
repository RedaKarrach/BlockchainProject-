# ChainShop Nexus

Production-grade monorepo for a trustless commerce platform.

## Workspaces
- apps/web: Next.js App Router UI
- apps/api: Express API gateway
- apps/indexer: Blockchain event indexer
- packages/contracts: Hardhat + Solidity
- packages/types: Shared DTOs
- packages/sdk: Typed REST + on-chain client

## Quick Start
1. Copy env files from each app's .env.example
2. Install dependencies: npm install
3. Run dev: npm run dev

## Docker
- Dev compose: infra/compose/docker-compose.dev.yml
