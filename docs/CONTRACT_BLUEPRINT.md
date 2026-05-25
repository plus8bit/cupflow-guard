# CupFlowHook Solidity Blueprint

## Core Contract Shape

```solidity
contract CupFlowHook is BaseHook {
    enum MatchPhase {
        PreMatch,
        LiveMatch,
        PostMatch
    }

    MatchPhase public phase;
    uint24 public volatilityBps;
    address public manager;

    function getHookPermissions()
        public
        pure
        override
        returns (Hooks.Permissions memory)
    {
        return Hooks.Permissions({
            beforeInitialize: false,
            afterInitialize: true,
            beforeAddLiquidity: false,
            afterAddLiquidity: true,
            beforeRemoveLiquidity: false,
            afterRemoveLiquidity: false,
            beforeSwap: true,
            afterSwap: true,
            beforeDonate: false,
            afterDonate: false,
            beforeSwapReturnDelta: false,
            afterSwapReturnDelta: false,
            afterAddLiquidityReturnDelta: false,
            afterRemoveLiquidityReturnDelta: false
        });
    }
}
```

## Dynamic Fee Logic

The MVP computes fee from manager-controlled state. The UI value is shown in basis points. The hook converts it to Uniswap V4 fee units by multiplying by `100` before applying `LPFeeLibrary.OVERRIDE_FEE_FLAG`.

```solidity
function _currentFeeBps() internal view returns (uint24) {
    if (phase == MatchPhase.LiveMatch) {
        return 100 + volatilityBps;
    }

    if (phase == MatchPhase.PostMatch) {
        return 35;
    }

    return 30;
}
```

The actual implementation returns `feeBps * 100 | LPFeeLibrary.OVERRIDE_FEE_FLAG` from `beforeSwap`.
