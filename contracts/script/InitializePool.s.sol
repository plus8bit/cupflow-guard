// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console2} from "forge-std/Script.sol";
import {IERC20} from "forge-std/interfaces/IERC20.sol";
import {MockERC20} from "solmate/src/test/utils/mocks/MockERC20.sol";

import {IHooks} from "@uniswap/v4-core/src/interfaces/IHooks.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {LPFeeLibrary} from "@uniswap/v4-core/src/libraries/LPFeeLibrary.sol";
import {StateLibrary} from "@uniswap/v4-core/src/libraries/StateLibrary.sol";
import {PoolModifyLiquidityTest} from "@uniswap/v4-core/src/test/PoolModifyLiquidityTest.sol";
import {Currency} from "@uniswap/v4-core/src/types/Currency.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";
import {ModifyLiquidityParams} from "@uniswap/v4-core/src/types/PoolOperation.sol";

/// @notice Initializes the CupFlow Guard V4 pool and seeds minimal test liquidity.
contract InitializePool is Script {
    using PoolIdLibrary for PoolKey;
    using StateLibrary for IPoolManager;

    uint24 internal constant LP_FEE = LPFeeLibrary.DYNAMIC_FEE_FLAG;
    int24 internal constant TICK_SPACING = 60;
    uint160 internal constant STARTING_PRICE = 2 ** 96;
    int24 internal constant TICK_LOWER = -600;
    int24 internal constant TICK_UPPER = 600;
    int256 internal constant LIQUIDITY_DELTA = 1 ether;
    uint256 internal constant TOKEN_SEED_AMOUNT = 100_000 ether;

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        address poolManagerAddress = vm.envAddress("POOL_MANAGER_ADDRESS");
        address hookAddress = vm.envAddress("CUPFLOW_HOOK_ADDRESS");
        address configuredToken0 = vm.envAddress("TOKEN0_ADDRESS");
        address configuredToken1 = vm.envAddress("TOKEN1_ADDRESS");

        require(poolManagerAddress.code.length > 0, "InitializePool: PoolManager has no code");
        require(hookAddress.code.length > 0, "InitializePool: hook has no code");

        vm.startBroadcast(deployerPrivateKey);

        address tokenA = _resolveToken(configuredToken0, "CupFlow Token A", "CFA", deployer);
        address tokenB = _resolveToken(configuredToken1, "CupFlow Token B", "CFB", deployer);
        (address token0, address token1) = _sortTokens(tokenA, tokenB);

        (address liquidityRouter, bytes32 poolId) = _initializeAndSeed(poolManagerAddress, hookAddress, token0, token1);

        vm.stopBroadcast();

        _logSummary(deployer, poolManagerAddress, hookAddress, token0, token1, liquidityRouter, poolId);
    }

    function _initializeAndSeed(address poolManagerAddress, address hookAddress, address token0, address token1)
        internal
        returns (address liquidityRouter, bytes32 poolId)
    {
        IPoolManager poolManager = IPoolManager(poolManagerAddress);
        PoolModifyLiquidityTest router = new PoolModifyLiquidityTest(poolManager);

        IERC20(token0).approve(address(router), type(uint256).max);
        IERC20(token1).approve(address(router), type(uint256).max);

        PoolKey memory poolKey = _poolKey(hookAddress, token0, token1);
        PoolId typedPoolId = poolKey.toId();
        _initializeIfNeeded(poolManager, poolKey, typedPoolId);
        _addInitialLiquidity(router, poolKey);

        return (address(router), PoolId.unwrap(typedPoolId));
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

    function _initializeIfNeeded(IPoolManager poolManager, PoolKey memory poolKey, PoolId poolId) internal {
        (uint160 currentSqrtPriceX96,,,) = poolManager.getSlot0(poolId);
        if (currentSqrtPriceX96 == 0) {
            poolManager.initialize(poolKey, STARTING_PRICE);
            console2.log("poolInitialized");
        } else {
            console2.log("poolAlreadyInitialized");
        }
    }

    function _addInitialLiquidity(PoolModifyLiquidityTest router, PoolKey memory poolKey) internal {
        ModifyLiquidityParams memory params = ModifyLiquidityParams({
            tickLower: TICK_LOWER,
            tickUpper: TICK_UPPER,
            liquidityDelta: LIQUIDITY_DELTA,
            salt: bytes32(0)
        });

        router.modifyLiquidity(poolKey, params, "");
    }

    function _logSummary(
        address deployer,
        address poolManagerAddress,
        address hookAddress,
        address token0,
        address token1,
        address liquidityRouter,
        bytes32 poolId
    ) internal pure {
        console2.log("deployer", deployer);
        console2.log("poolManager", poolManagerAddress);
        console2.log("cupFlowHook", hookAddress);
        console2.log("token0", token0);
        console2.log("token1", token1);
        console2.log("liquidityRouter", address(liquidityRouter));
        console2.log("tickLower", TICK_LOWER);
        console2.log("tickUpper", TICK_UPPER);
        console2.log("poolId");
        console2.logBytes32(poolId);
    }

    function _resolveToken(address configured, string memory name, string memory symbol, address recipient)
        internal
        returns (address)
    {
        if (configured != address(0) && configured.code.length > 0) {
            return configured;
        }

        MockERC20 token = new MockERC20(name, symbol, 18);
        token.mint(recipient, TOKEN_SEED_AMOUNT);
        console2.log("mockTokenDeployed", address(token));
        return address(token);
    }

    function _sortTokens(address tokenA, address tokenB) internal pure returns (address token0, address token1) {
        require(tokenA != tokenB, "InitializePool: duplicate token");
        return tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
    }
}
