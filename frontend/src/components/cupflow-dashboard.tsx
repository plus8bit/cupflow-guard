"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ShieldCheck, Trophy, Waves } from "lucide-react";
import { useMemo } from "react";
import { useReadContracts } from "wagmi";
import { AgentPanel } from "@/components/agent-panel";
import { EventFeed } from "@/components/event-feed";
import { cupflowHookAbi, cupflowHookAddress } from "@/config/contracts";

function readNumber(value: unknown, fallback: number) {
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "number") return value;
  return fallback;
}

export function CupFlowDashboard() {
  const hookReady = cupflowHookAddress !== "0x0000000000000000000000000000000000000000";

  const { data } = useReadContracts({
    allowFailure: true,
    contracts: hookReady
      ? [
          { address: cupflowHookAddress, abi: cupflowHookAbi, functionName: "phase" },
          { address: cupflowHookAddress, abi: cupflowHookAbi, functionName: "currentFeeBps" },
          { address: cupflowHookAddress, abi: cupflowHookAbi, functionName: "volatilityBps" }
        ]
      : []
  });

  const metrics = useMemo(() => {
    const phase = readNumber(data?.[0]?.result, 0);
    const feeBps = readNumber(data?.[1]?.result, 30);
    const volatilityBps = readNumber(data?.[2]?.result, 0);
    return { phase, feeBps, volatilityBps, eventCount: 0 };
  }, [data]);

  const phaseLabel = ["Pre-match", "Live match", "Post-match"][metrics.phase] ?? "Pending deployment";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-5 py-6 sm:px-8 lg:px-10">
      <header className="flex flex-col gap-5 border-b border-lime-200/10 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3 text-cup-lime">
            <Trophy className="h-6 w-6" />
            <span className="text-sm font-semibold uppercase tracking-[0.28em]">OKX Build X Hackathon</span>
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">CupFlow Guard</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-lime-50/70">
            World Cup themed Uniswap V4 dynamic fee hook with an on-chain event dashboard for X Layer.
          </p>
        </div>
        <ConnectButton />
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-lime-200/10 bg-cup-panel p-5 backdrop-blur">
          <ShieldCheck className="mb-6 h-6 w-6 text-cup-green" />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-lime-50/50">Match Phase</p>
          <p className="mt-3 text-3xl font-semibold text-white">{phaseLabel}</p>
        </div>
        <div className="rounded-2xl border border-lime-200/10 bg-cup-panel p-5 backdrop-blur">
          <Waves className="mb-6 h-6 w-6 text-cup-green" />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-lime-50/50">Dynamic Fee</p>
          <p className="mt-3 text-3xl font-semibold text-white">{metrics.feeBps} bps</p>
        </div>
        <div className="rounded-2xl border border-lime-200/10 bg-cup-panel p-5 backdrop-blur">
          <Trophy className="mb-6 h-6 w-6 text-cup-green" />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-lime-50/50">Hook Address</p>
          <p className="mt-3 truncate font-mono text-sm text-white">{cupflowHookAddress}</p>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <AgentPanel input={metrics} />
        <EventFeed />
      </section>
    </main>
  );
}

