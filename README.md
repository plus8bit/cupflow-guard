# CupFlow Guard

CupFlow Guard is a unified submission for the OKX Build X Hackathon tracks:

- X Cup: World Cup themed AI/trading experience on X Layer.
- Hook the Future: Uniswap V4 Hook and V4 Pool deployed on X Layer.

The MVP combines a match-phase-aware Uniswap V4 hook with a Next.js dashboard. The hook adjusts swap behavior around World Cup market phases, while the dashboard reads hook state, displays on-chain events, and explains current market conditions with a lightweight agent panel.

## Workspace

- `contracts/` - Foundry workspace based on Uniswap V4 hook template.
- `frontend/` - Next.js App Router dashboard for Vercel.
- `docs/` - Architecture, deployment, and submission notes.

## Current Phase

Phase 1 initializes the workspace and locks the architecture. Phase 2 implements and tests `CupFlowHook.sol`.

## Local Commands

```bash
npm run frontend:build
npm run contracts:build:local
npm run contracts:test:local
```

The `:local` contract commands use `.solc/solc-0.8.30` because Foundry's automatic SVM compiler install can fail on some macOS environments. The binary is ignored by git; if it is missing, download Solidity `0.8.30` from the official Solidity binary mirror or run the default `npm run contracts:build` if Foundry installs compilers normally on your machine.

## Hook MVP

`CupFlowHook.sol` uses Uniswap V4 dynamic fee override flow:

- `afterInitialize` rejects non-dynamic-fee pools.
- `beforeSwap` returns a phase-aware fee override.
- `afterSwap` emits swap telemetry for the dashboard.
- `afterAddLiquidity` emits liquidity telemetry for the dashboard.

Fee phases:

- Pre-match: `30 bps`
- Live match: `100 bps + volatilityBps`, capped at `300 bps`
- Post-match: `35 bps`
