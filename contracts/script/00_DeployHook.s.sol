// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";

import {BaseScript} from "./base/BaseScript.sol";
import {HookFlagResolver} from "./base/HookFlagResolver.sol";

import {CupFlowHook} from "../src/CupFlowHook.sol";

/// @notice Resolves the hook address flags and deploys the CupFlowHook.sol Hook contract
contract DeployHookScript is BaseScript {
    function run() public {
        // hook contracts must have specific flags encoded in the address
        uint160 flags = uint160(
            Hooks.AFTER_INITIALIZE_FLAG | Hooks.AFTER_ADD_LIQUIDITY_FLAG | Hooks.BEFORE_SWAP_FLAG | Hooks.AFTER_SWAP_FLAG
        );

        // Calculate a salt that will produce a hook address with the correct flags.
        bytes memory constructorArgs = abi.encode(poolManager, deployerAddress);
        (address hookAddress, bytes32 salt) =
            HookFlagResolver.resolve(CREATE2_FACTORY, flags, type(CupFlowHook).creationCode, constructorArgs);

        // Deploy the hook using CREATE2
        vm.startBroadcast();
        CupFlowHook cupFlowHook = new CupFlowHook{salt: salt}(poolManager, deployerAddress);
        vm.stopBroadcast();

        require(address(cupFlowHook) == hookAddress, "DeployHookScript: Hook Address Mismatch");
    }
}
