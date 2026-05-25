// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Test} from "forge-std/Test.sol";

import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";

import {CupFlowHook} from "../src/CupFlowHook.sol";

contract CupFlowHookTest is Test {
    CupFlowHook hook;

    address manager = address(0xA11CE);
    IPoolManager poolManager = IPoolManager(address(0xBEEF));

    function setUp() public {
        address flags = address(
            uint160(
                Hooks.AFTER_INITIALIZE_FLAG | Hooks.AFTER_ADD_LIQUIDITY_FLAG | Hooks.BEFORE_SWAP_FLAG
                    | Hooks.AFTER_SWAP_FLAG
            ) ^ (0x7777 << 144)
        );

        bytes memory constructorArgs = abi.encode(poolManager, manager);
        deployCodeTo("CupFlowHook.sol:CupFlowHook", constructorArgs, flags);
        hook = CupFlowHook(flags);
    }

    function testInitialPhaseAndFee() public view {
        assertEq(uint8(hook.phase()), uint8(CupFlowHook.MatchPhase.PreMatch));
        assertEq(hook.currentFeeBps(), 30);
        assertEq(hook.volatilityBps(), 0);
    }

    function testManagerCanSetLivePhase() public {
        vm.prank(manager);
        hook.setMatchState(CupFlowHook.MatchPhase.LiveMatch, 75);

        assertEq(uint8(hook.phase()), uint8(CupFlowHook.MatchPhase.LiveMatch));
        assertEq(hook.volatilityBps(), 75);
        assertEq(hook.currentFeeBps(), 175);
    }

    function testOnlyManagerCanUpdatePhase() public {
        vm.expectRevert(CupFlowHook.NotManager.selector);
        hook.setMatchState(CupFlowHook.MatchPhase.LiveMatch, 10);
    }

    function testLivePhaseFeeCap() public {
        vm.prank(manager);
        hook.setMatchState(CupFlowHook.MatchPhase.LiveMatch, 200);
        assertEq(hook.currentFeeBps(), 300);

        vm.prank(manager);
        vm.expectRevert(CupFlowHook.FeeTooHigh.selector);
        hook.setMatchState(CupFlowHook.MatchPhase.LiveMatch, 201);
    }

    function testPostMatchFee() public {
        vm.prank(manager);
        hook.setMatchState(CupFlowHook.MatchPhase.PostMatch, 200);

        assertEq(uint8(hook.phase()), uint8(CupFlowHook.MatchPhase.PostMatch));
        assertEq(hook.currentFeeBps(), 35);
    }
}
