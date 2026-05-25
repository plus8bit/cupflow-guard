// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console2} from "forge-std/Script.sol";

import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";

import {AddressConstants} from "hookmate/constants/AddressConstants.sol";
import {V4PoolManagerDeployer} from "hookmate/artifacts/V4PoolManager.sol";

import {HookFlagResolver} from "./base/HookFlagResolver.sol";
import {CupFlowHook} from "../src/CupFlowHook.sol";

/// @notice Resolves Uniswap V4 hook address flags and deploys CupFlowHook.
contract DeployCupFlow is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        address poolManagerOverride = vm.envOr("POOL_MANAGER_ADDRESS", address(0));
        address poolManagerAddress =
            poolManagerOverride == address(0) ? AddressConstants.getPoolManagerAddress(block.chainid) : poolManagerOverride;
        address managerOverride = vm.envOr("CUPFLOW_MANAGER_ADDRESS", address(0));
        address manager = managerOverride == address(0) ? deployer : managerOverride;

        vm.startBroadcast(deployerPrivateKey);

        IPoolManager poolManager;
        if (poolManagerAddress.code.length == 0) {
            poolManager = IPoolManager(V4PoolManagerDeployer.deploy(deployer));
            console2.log("testnetPoolManager", address(poolManager));
        } else {
            poolManager = IPoolManager(poolManagerAddress);
            console2.log("configuredPoolManager", address(poolManager));
        }

        uint160 flags = uint160(
            Hooks.AFTER_INITIALIZE_FLAG | Hooks.AFTER_ADD_LIQUIDITY_FLAG | Hooks.BEFORE_SWAP_FLAG | Hooks.AFTER_SWAP_FLAG
        );

        bytes memory constructorArgs = abi.encode(poolManager, manager);
        (address expectedHookAddress, bytes32 salt) =
            HookFlagResolver.resolve(CREATE2_FACTORY, flags, type(CupFlowHook).creationCode, constructorArgs);

        console2.log("deployer", deployer);
        console2.log("manager", manager);
        console2.log("poolManager", address(poolManager));
        console2.log("expectedHookAddress", expectedHookAddress);
        console2.log("create2Salt");
        console2.logBytes32(salt);

        CupFlowHook hook = new CupFlowHook{salt: salt}(poolManager, manager);
        vm.stopBroadcast();

        require(address(hook) == expectedHookAddress, "DeployCupFlow: hook address mismatch");

        console2.log("cupFlowHook", address(hook));
        console2.log("chainId", block.chainid);
    }
}
