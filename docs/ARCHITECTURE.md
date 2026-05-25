# CupFlow Guard Architecture

## Product Goal

CupFlow Guard is a World Cup themed Uniswap V4 dynamic-fee hook and dashboard deployed on X Layer.

The product has two visible proof layers:

1. A Solidity hook connected to a real Uniswap V4 pool.
2. A dashboard that reads hook state and swap events from X Layer RPC.

## Contract Layer

### `CupFlowHook.sol`

`CupFlowHook` inherits from Uniswap V4 `BaseHook`.

The hook is attached to a specific V4 pool through the PoolManager. The PoolManager calls hook callbacks during swap execution. For the MVP we use:

- `afterInitialize`: validate that the pool uses `LPFeeLibrary.DYNAMIC_FEE_FLAG`.
- `beforeSwap`: compute and return a dynamic fee override based on match phase.
- `afterSwap`: emit a normalized event for dashboard indexing.
- `afterAddLiquidity`: emit liquidity activity for demo analytics.

### Match Phase Model

The hook stores a small manager-controlled match state:

```solidity
enum MatchPhase {
    PreMatch,
    LiveMatch,
    PostMatch
}
```

The manager can update:

- `phase`
- `phaseUpdatedAt`
- `volatilityBps`

This is intentionally simple for the hackathon. It avoids external oracle dependency risk and makes the demo deterministic. A later production version can replace the manager with an oracle/automation module.

### Dynamic Fee Policy

The fee policy is deterministic:

- PreMatch: baseline fee.
- LiveMatch: higher fee when volatility is high.
- PostMatch: normalized fee.

The returned fee override is bounded by constants so the hook cannot produce unsafe fee values.

### Event Model

The hook emits events that the dashboard can read:

```solidity
event MatchPhaseUpdated(uint8 phase, uint24 feeBps, uint24 volatilityBps, uint256 timestamp);
event CupFlowSwap(address indexed sender, PoolId indexed poolId, int128 amount0, int128 amount1, uint8 phase, uint24 feeBps);
event CupFlowLiquidity(address indexed sender, PoolId indexed poolId, uint8 phase, uint256 count);
```

The frontend reads these logs via `viem` from the configured X Layer RPC.

## Frontend Layer

The Next.js dashboard runs on Vercel.

Modules:

- `src/config/chains.ts`: X Layer mainnet/testnet chain config.
- `src/config/contracts.ts`: hook and PoolManager addresses.
- `src/lib/agent.ts`: deterministic lightweight agent explanation.
- `src/components/cupflow-dashboard.tsx`: main dashboard.
- `src/components/agent-panel.tsx`: market explanation panel.
- `src/components/event-feed.tsx`: hook event list.

## Data Flow

1. User opens the dashboard and connects OKX Wallet/RainbowKit-compatible wallet.
2. Frontend reads `phase()`, `currentFeeBps()`, `volatilityBps()`, and recent `CupFlowSwap` events from the hook.
3. Agent panel converts on-chain phase and event data into a human-readable volatility explanation.
4. User sees hook address, pool address, phase, dynamic fee, and event evidence.

## Hackathon Proof Checklist

- Hook contract deployed on X Layer.
- V4 pool initialized with the hook.
- At least one swap transaction triggers `beforeSwap` and `afterSwap`.
- Dashboard shows hook state and event logs.
- README includes contract addresses and demo video.
