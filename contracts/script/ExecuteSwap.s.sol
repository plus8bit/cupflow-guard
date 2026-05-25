// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console2} from "forge-std/Script.sol";
import {IERC20} from "forge-std/interfaces/IERC20.sol";

import {IHooks} from "@uniswap/v4-core/src/interfaces/IHooks.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {LPFeeLibrary} from "@uniswap/v4-core/src/libraries/LPFeeLibrary.sol";
import {StateLibrary} from "@uniswap/v4-core/src/libraries/StateLibrary.sol";
import {TickMath} from "@uniswap/v4-core/src/libraries/TickMath.sol";
import {PoolSwapTest} from "@uniswap/v4-core/src/test/PoolSwapTest.sol";
import {BalanceDelta, BalanceDeltaLibrary} from "@uniswap/v4-core/src/types/BalanceDelta.sol";
import {Currency} from "@uniswap/v4-core/src/types/Currency.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";
import {SwapParams} from "@uniswap/v4-core/src/types/PoolOperation.sol";

/// @notice Executes a small CupFlow Guard swap to produce hook events for the dashboard.
contract ExecuteSwap is Script {
    using BalanceDeltaLibrary for BalanceDelta;
    using PoolIdLibrary for PoolKey;
    using StateLibrary for IPoolManager;

    uint24 internal constant LP_FEE = LPFeeLibrary.DYNAMIC_FEE_FLAG;
    int24 internal constant TICK_SPACING = 60;
    uint256 internal constant SWAP_AMOUNT = 0.0001 ether;

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        address poolManagerAddress = vm.envAddress("POOL_MANAGER_ADDRESS");
        address hookAddress = vm.envAddress("CUPFLOW_HOOK_ADDRESS");
        address configuredToken0 = vm.envAddress("TOKEN0_ADDRESS");
        address configuredToken1 = vm.envAddress("TOKEN1_ADDRESS");

        require(poolManagerAddress.code.length > 0, "ExecuteSwap: PoolManager has no code");
        require(hookAddress.code.length > 0, "ExecuteSwap: hook has no code");
        require(configuredToken0.code.length > 0, "ExecuteSwap: token0 has no code");
        require(configuredToken1.code.length > 0, "ExecuteSwap: token1 has no code");

        (address token0, address token1) = _sortTokens(configuredToken0, configuredToken1);

        vm.startBroadcast(deployerPrivateKey);

        (address swapRouter, bytes32 poolId, BalanceDelta delta) =
            _executeSwap(poolManagerAddress, hookAddress, token0, token1);

        vm.stopBroadcast();

        _logSummary(deployer, poolManagerAddress, hookAddress, token0, token1, swapRouter, poolId, delta);
    }

    function _executeSwap(address poolManagerAddress, address hookAddress, address token0, address token1)
        internal
        returns (address swapRouter, bytes32 poolId, BalanceDelta delta)
    {
        IPoolManager poolManager = IPoolManager(poolManagerAddress);
        PoolSwapTest router = new PoolSwapTest(poolManager);

        IERC20(token0).approve(address(router), type(uint256).max);
        IERC20(token1).approve(address(router), type(uint256).max);

        PoolKey memory poolKey = _poolKey(hookAddress, token0, token1);
        PoolId typedPoolId = poolKey.toId();

        (uint160 currentSqrtPriceX96,,,) = poolManager.getSlot0(typedPoolId);
        require(currentSqrtPriceX96 != 0, "ExecuteSwap: pool is not initialized");

        SwapParams memory params = SwapParams({
            zeroForOne: true,
            amountSpecified: -int256(SWAP_AMOUNT),
            sqrtPriceLimitX96: TickMath.MIN_SQRT_PRICE + 1
        });

        PoolSwapTest.TestSettings memory testSettings =
            PoolSwapTest.TestSettings({takeClaims: false, settleUsingBurn: false});

        delta = router.swap(poolKey, params, testSettings, "");
        return (address(router), PoolId.unwrap(typedPoolId), delta);
    }

    function _poolKey(address hookAddress, address token0, address token1) internal pure returns (PoolKey memory) {
        return PoolKey({
            currency0: Currency.wrap(token0),
            currency1: Currency.wrap(token1),
            fee: LP_FEE,
            tickSpacing: TICK_SPACING,
            hooks: IHooks(hookAddress)
        });
    }

    function _logSummary(
        address deployer,
        address poolManagerAddress,
        address hookAddress,
        address token0,
        address token1,
        address swapRouter,
        bytes32 poolId,
        BalanceDelta delta
    ) internal pure {
        console2.log("deployer", deployer);
        console2.log("poolManager", poolManagerAddress);
        console2.log("cupFlowHook", hookAddress);
        console2.log("token0", token0);
        console2.log("token1", token1);
        console2.log("swapRouter", swapRouter);
        console2.log("amountInToken0", SWAP_AMOUNT);
        console2.log("deltaAmount0", delta.amount0());
        console2.log("deltaAmount1", delta.amount1());
        console2.log("poolId");
        console2.logBytes32(poolId);
    }

    function _sortTokens(address tokenA, address tokenB) internal pure returns (address token0, address token1) {
        require(tokenA != tokenB, "ExecuteSwap: duplicate token");
        return tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
    }
}
