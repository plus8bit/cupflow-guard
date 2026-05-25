# CupFlow Guard

CupFlow Guard is an event-aware liquidity layer for X Layer. It uses a Uniswap V4 hook to adjust swap fees during volatile trading windows and a Next.js dashboard to expose the hook state, pool telemetry, and a lightweight AI-style market explanation panel.

Built for the OKX Build X Hackathon:

- [Hook the Future](https://web3.okx.com/ru/xlayer/build-x-hackathon/hook): Uniswap V4 hook deployed and exercised on X Layer Testnet.
- [X Cup](https://web3.okx.com/ru/xlayer/build-x-hackathon/xcup): user-facing dashboard for event-aware swaps and liquidity monitoring.

## Value Proposition

Volatile event windows create different swap conditions than normal markets: tighter monitoring, higher routing uncertainty, and a higher need for transparent execution context. CupFlow Guard makes those conditions explicit at the hook level:

- `beforeSwap` returns a dynamic fee override based on the current market phase.
- `afterSwap` emits `CupFlowSwap` telemetry for dashboards and analytics.
- `afterAddLiquidity` emits liquidity lifecycle events.
- The frontend reads the deployed hook directly and links to live X Layer Testnet execution evidence.

## Live X Layer Testnet Deployment

| Component | Address / Link |
| --- | --- |
| CupFlowHook | [`0x85A067bcBF0f0443c437388F982371247bACD4C0`](https://www.oklink.com/xlayer-test/address/0x85A067bcBF0f0443c437388F982371247bACD4C0) |
| PoolManager | [`0x5a06e99A49a47C9fE7d0C2F81e9e5f4306fC3BDD`](https://www.oklink.com/xlayer-test/address/0x5a06e99A49a47C9fE7d0C2F81e9e5f4306fC3BDD) |
| Token0 | [`0xA347d856Eed1496511dA0B83d85f02357cb59783`](https://www.oklink.com/xlayer-test/address/0xA347d856Eed1496511dA0B83d85f02357cb59783) |
| Token1 | [`0xeff4Cbe37958d4A12Ac07fCDc95148eF3dc9F33b`](https://www.oklink.com/xlayer-test/address/0xeff4Cbe37958d4A12Ac07fCDc95148eF3dc9F33b) |
| Initialized Pool ID | `0x128b8f217f699a1cc1811b8d311e3691b4769e5a56c5f8f0d1c1613834e7dd9e` |
| Demo Swap Transaction | [`0x9218d498271d9841333ea3567181d22c363c6de48857bc7d803eaaeb5543c8e7`](https://www.oklink.com/xlayer-test/tx/0x9218d498271d9841333ea3567181d22c363c6de48857bc7d803eaaeb5543c8e7) |

## How Judges Can Test

1. Open the frontend deployment.
2. Connect an EVM wallet and switch to X Layer Testnet.
3. Confirm that the dashboard reads `phase`, `currentFeeBps`, and `volatilityBps` from `CupFlowHook`.
4. Click **Review flow** to inspect the hook on OKLink.
5. Open **Demo Swap Execution** in the Event Feed to verify that a live testnet swap triggered `CupFlowSwap`.

## Repository Structure

- `contracts/` - Foundry workspace with `CupFlowHook.sol`, tests, and X Layer deployment scripts.
- `frontend/` - Next.js App Router dashboard using RainbowKit, wagmi, viem, and Tailwind CSS.
- `docs/` - architecture, deployment, and submission notes.

## Contract Behavior

`CupFlowHook.sol` uses the Uniswap V4 dynamic fee override path:

- `afterInitialize` validates that the pool uses `LPFeeLibrary.DYNAMIC_FEE_FLAG`.
- `beforeSwap` returns the active phase fee with `LPFeeLibrary.OVERRIDE_FEE_FLAG`.
- `afterSwap` emits `CupFlowSwap(sender, poolId, amount0, amount1, phase, feeBps)`.
- `afterAddLiquidity` emits `CupFlowLiquidity(sender, poolId, phase, count)`.

Fee phases:

- Pre-market: `30 bps`
- Live event: `100 bps + volatilityBps`, capped at `300 bps`
- Settlement: `35 bps`

## Local Commands

```bash
npm install
npm run frontend:build
npm run contracts:build:local
npm run contracts:test:local
```

The `:local` contract commands use `.solc/solc-0.8.30` because Foundry's automatic compiler install can fail on some macOS environments. The binary is ignored by git; if it is missing, download Solidity `0.8.30` from the official Solidity binary mirror or run the default Foundry build command if compiler installation works on your machine.

## X Layer Testnet Scripts

```bash
cd contracts
source .env

forge script script/DeployCupFlow.s.sol:DeployCupFlow \
  --rpc-url "$XLAYER_TESTNET_RPC_URL" \
  --broadcast \
  --use ../.solc/solc-0.8.30 \
  -vvvv

forge script script/InitializePool.s.sol:InitializePool \
  --rpc-url "$XLAYER_TESTNET_RPC_URL" \
  --broadcast \
  --use ../.solc/solc-0.8.30 \
  -vvvv

forge script script/ExecuteSwap.s.sol:ExecuteSwap \
  --rpc-url "$XLAYER_TESTNET_RPC_URL" \
  --broadcast \
  --use ../.solc/solc-0.8.30 \
  -vvvv
```

Required environment variables:

```bash
PRIVATE_KEY=
XLAYER_TESTNET_RPC_URL=https://testrpc.xlayer.tech
POOL_MANAGER_ADDRESS=0x5a06e99A49a47C9fE7d0C2F81e9e5f4306fC3BDD
CUPFLOW_HOOK_ADDRESS=0x85A067bcBF0f0443c437388F982371247bACD4C0
CUPFLOW_MANAGER_ADDRESS=0xAc3574807A98374F83fB2e930840bdE78eB06046
TOKEN0_ADDRESS=0xA347d856Eed1496511dA0B83d85f02357cb59783
TOKEN1_ADDRESS=0xeff4Cbe37958d4A12Ac07fCDc95148eF3dc9F33b
```

## Frontend Environment

```bash
NEXT_PUBLIC_XLAYER_RPC_URL=https://testrpc.xlayer.tech
NEXT_PUBLIC_CUPFLOW_HOOK_ADDRESS=0x85A067bcBF0f0443c437388F982371247bACD4C0
NEXT_PUBLIC_POOL_MANAGER_ADDRESS=0x5a06e99A49a47C9fE7d0C2F81e9e5f4306fC3BDD
```
