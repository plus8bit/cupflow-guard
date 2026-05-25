// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";

library HookFlagResolver {
    error SaltResolutionFailed();

    uint160 internal constant FLAG_MASK = Hooks.ALL_HOOK_MASK;
    uint256 internal constant MAX_ATTEMPTS = 160_444;

    function resolve(address deployer, uint160 flags, bytes memory creationCode, bytes memory constructorArgs)
        internal
        view
        returns (address, bytes32)
    {
        uint160 normalizedFlags = flags & FLAG_MASK;
        bytes memory initCode = abi.encodePacked(creationCode, constructorArgs);

        for (uint256 attempt; attempt < MAX_ATTEMPTS; attempt++) {
            bytes32 salt = bytes32(attempt);
            address candidate = computeCreate2Address(deployer, salt, initCode);

            if ((uint160(candidate) & FLAG_MASK) == normalizedFlags && candidate.code.length == 0) {
                return (candidate, salt);
            }
        }

        revert SaltResolutionFailed();
    }

    function computeCreate2Address(address deployer, bytes32 salt, bytes memory initCode)
        internal
        pure
        returns (address)
    {
        bytes32 digest = keccak256(abi.encodePacked(bytes1(0xFF), deployer, salt, keccak256(initCode)));
        return address(uint160(uint256(digest)));
    }
}
