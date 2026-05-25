import type { Address } from "viem";

export const cupflowHookAddress = (process.env.NEXT_PUBLIC_CUPFLOW_HOOK_ADDRESS ??
  "0x0000000000000000000000000000000000000000") as Address;

export const poolManagerAddress = (process.env.NEXT_PUBLIC_POOL_MANAGER_ADDRESS ??
  "0x0000000000000000000000000000000000000000") as Address;

export const cupflowHookAbi = [
  {
    type: "function",
    name: "phase",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint8" }]
  },
  {
    type: "function",
    name: "volatilityBps",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint24" }]
  },
  {
    type: "function",
    name: "currentFeeBps",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint24" }]
  },
  {
    type: "event",
    name: "CupFlowSwap",
    inputs: [
      { indexed: true, name: "sender", type: "address" },
      { indexed: true, name: "poolId", type: "bytes32" },
      { indexed: false, name: "amount0", type: "int256" },
      { indexed: false, name: "amount1", type: "int256" },
      { indexed: false, name: "phase", type: "uint8" },
      { indexed: false, name: "feeBps", type: "uint24" }
    ]
  }
] as const;

