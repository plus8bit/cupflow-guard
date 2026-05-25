// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {BaseHook} from "@openzeppelin/uniswap-hooks/src/base/BaseHook.sol";

import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";
import {LPFeeLibrary} from "@uniswap/v4-core/src/libraries/LPFeeLibrary.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {BalanceDelta, BalanceDeltaLibrary} from "@uniswap/v4-core/src/types/BalanceDelta.sol";
import {BeforeSwapDelta, BeforeSwapDeltaLibrary} from "@uniswap/v4-core/src/types/BeforeSwapDelta.sol";
import {ModifyLiquidityParams, SwapParams} from "@uniswap/v4-core/src/types/PoolOperation.sol";

contract CupFlowHook is BaseHook {
    using PoolIdLibrary for PoolKey;
    using BalanceDeltaLibrary for BalanceDelta;
    using LPFeeLibrary for uint24;

    enum MatchPhase {
        PreMatch,
        LiveMatch,
        PostMatch
    }

    error NotManager();
    error FeeTooHigh();
    error PoolMustUseDynamicFee();

    uint24 public constant MAX_FEE_BPS = 300;
    uint24 public constant PRE_MATCH_FEE_BPS = 30;
    uint24 public constant LIVE_MATCH_BASE_FEE_BPS = 100;
    uint24 public constant POST_MATCH_FEE_BPS = 35;

    address public manager;
    MatchPhase public phase;
    uint24 public volatilityBps;
    uint256 public phaseUpdatedAt;

    mapping(PoolId poolId => uint256 count) public swapCount;
    mapping(PoolId poolId => uint256 count) public liquidityEventCount;

    event MatchPhaseUpdated(uint8 phase, uint24 feeBps, uint24 volatilityBps, uint256 timestamp);
    event CupFlowSwap(
        address indexed sender,
        PoolId indexed poolId,
        int128 amount0,
        int128 amount1,
        uint8 phase,
        uint24 feeBps
    );
    event CupFlowLiquidity(address indexed sender, PoolId indexed poolId, uint8 phase, uint256 count);

    modifier onlyManager() {
        if (msg.sender != manager) revert NotManager();
        _;
    }

    constructor(IPoolManager _poolManager, address _manager) BaseHook(_poolManager) {
        manager = _manager;
        phase = MatchPhase.PreMatch;
        phaseUpdatedAt = block.timestamp;
    }

    function getHookPermissions() public pure override returns (Hooks.Permissions memory) {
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

    function setMatchState(MatchPhase nextPhase, uint24 nextVolatilityBps) external onlyManager {
        uint24 projectedFee = _feeBps(nextPhase, nextVolatilityBps);
        if (projectedFee > MAX_FEE_BPS) revert FeeTooHigh();

        phase = nextPhase;
        volatilityBps = nextVolatilityBps;
        phaseUpdatedAt = block.timestamp;

        emit MatchPhaseUpdated(uint8(nextPhase), projectedFee, nextVolatilityBps, block.timestamp);
    }

    function currentFeeBps() public view returns (uint24) {
        return _feeBps(phase, volatilityBps);
    }

    function _afterInitialize(address, PoolKey calldata key, uint160, int24) internal pure override returns (bytes4) {
        if (!key.fee.isDynamicFee()) revert PoolMustUseDynamicFee();
        return this.afterInitialize.selector;
    }

    function _beforeSwap(address, PoolKey calldata, SwapParams calldata, bytes calldata)
        internal
        view
        override
        returns (bytes4, BeforeSwapDelta, uint24)
    {
        uint24 feeOverride = _feeBpsToV4FeeUnits(currentFeeBps()) | LPFeeLibrary.OVERRIDE_FEE_FLAG;
        return (this.beforeSwap.selector, BeforeSwapDeltaLibrary.ZERO_DELTA, feeOverride);
    }

    function _afterSwap(address sender, PoolKey calldata key, SwapParams calldata, BalanceDelta delta, bytes calldata)
        internal
        override
        returns (bytes4, int128)
    {
        PoolId poolId = key.toId();
        swapCount[poolId]++;

        emit CupFlowSwap(sender, poolId, delta.amount0(), delta.amount1(), uint8(phase), currentFeeBps());

        return (this.afterSwap.selector, 0);
    }

    function _afterAddLiquidity(
        address sender,
        PoolKey calldata key,
        ModifyLiquidityParams calldata,
        BalanceDelta,
        BalanceDelta,
        bytes calldata
    ) internal override returns (bytes4, BalanceDelta) {
        PoolId poolId = key.toId();
        liquidityEventCount[poolId]++;

        emit CupFlowLiquidity(sender, poolId, uint8(phase), liquidityEventCount[poolId]);

        return (this.afterAddLiquidity.selector, BalanceDelta.wrap(0));
    }

    function _feeBps(MatchPhase targetPhase, uint24 targetVolatilityBps) internal pure returns (uint24) {
        if (targetPhase == MatchPhase.LiveMatch) {
            return LIVE_MATCH_BASE_FEE_BPS + targetVolatilityBps;
        }

        if (targetPhase == MatchPhase.PostMatch) {
            return POST_MATCH_FEE_BPS;
        }

        return PRE_MATCH_FEE_BPS;
    }

    function _feeBpsToV4FeeUnits(uint24 feeBps) internal pure returns (uint24) {
        return feeBps * 100;
    }
}
