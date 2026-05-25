"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Gauge,
  Layers3,
  Moon,
  RadioTower,
  Sun,
  Wallet,
  Zap
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useAccount, useReadContracts } from "wagmi";
import { AgentPanel } from "@/components/agent-panel";
import { EventFeed } from "@/components/event-feed";
import { cupflowHookAbi, cupflowHookAddress } from "@/config/contracts";

type ThemeMode = "dark" | "light";

const hookExplorerUrl = "https://www.oklink.com/xlayer-test/address/0x85A067bcBF0f0443c437388F982371247bACD4C0";

function readNumber(value: unknown, fallback: number) {
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "number") return value;
  return fallback;
}

function WalletButton() {
  const [mounted, setMounted] = useState(false);
  const { address, isConnected } = useAccount();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <ConnectButton.Custom>
      {({ chain, mounted: rainbowMounted, openAccountModal, openChainModal, openConnectModal }) => {
        const ready = mounted && rainbowMounted;
        const connected = ready && isConnected && Boolean(address) && Boolean(chain);
        const unsupported = connected && Boolean(chain?.unsupported);
        const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "";
        const label = !connected ? "Connect Wallet" : unsupported ? "Switch network" : shortAddress;
        const handleClick = !ready ? undefined : !connected ? openConnectModal : unsupported ? openChainModal : openAccountModal;

        return (
          <button
            className="inline-flex h-14 items-center gap-3 rounded-[18px] border border-black/10 bg-[#111111] px-5 text-base font-semibold text-white shadow-soft transition hover:translate-y-[-1px] hover:bg-black disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white dark:text-[#111111] dark:hover:bg-zinc-100"
            disabled={!ready}
            onClick={handleClick}
            suppressHydrationWarning
            type="button"
          >
            <Wallet className="h-5 w-5" />
            <span>{label}</span>
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                unsupported ? "bg-amber-400" : connected ? "bg-cup-accent" : "bg-zinc-400"
              }`}
            />
            <ChevronRight className="h-4 w-4 opacity-55" />
          </button>
        );
      }}
    </ConnectButton.Custom>
  );
}

function ThemeToggle({ theme, onChange }: { theme: ThemeMode; onChange: (theme: ThemeMode) => void }) {
  return (
    <div className="grid h-14 grid-cols-2 rounded-[18px] border border-black/5 bg-white p-1 shadow-soft dark:border-white/10 dark:bg-[#1A1A1A]">
      <button
        aria-label="Use light theme"
        className={`grid h-12 w-14 place-items-center rounded-[14px] transition ${
          theme === "light"
            ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]"
            : "text-zinc-400 hover:text-[#111111] dark:hover:text-white"
        }`}
        onClick={() => onChange("light")}
        type="button"
      >
        <Sun className="h-4 w-4" />
      </button>
      <button
        aria-label="Use dark theme"
        className={`grid h-12 w-14 place-items-center rounded-[14px] transition ${
          theme === "dark"
            ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]"
            : "text-zinc-400 hover:text-[#111111] dark:hover:text-white"
        }`}
        onClick={() => onChange("dark")}
        type="button"
      >
        <Moon className="h-4 w-4" />
      </button>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  suffix,
  accent = false
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  suffix?: string;
  accent?: boolean;
}) {
  const isLongValue = typeof value === "string" && value.length > 8;

  return (
    <div className="rounded-[28px] border border-black/5 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1A1A1A] dark:shadow-none">
      <div className="mb-12 flex items-center justify-between">
        <div
          className={`grid h-11 w-11 place-items-center rounded-[15px] ${
            accent ? "bg-cup-accent text-[#111111]" : "bg-zinc-100 text-[#111111] dark:bg-white/10 dark:text-white"
          }`}
        >
          {icon}
        </div>
        <span className="rounded-full border border-black/5 px-3 py-1 text-xs font-semibold text-zinc-500 dark:border-white/10 dark:text-zinc-400">
          Live
        </span>
      </div>
      <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-500">{label}</p>
      <div className="mt-2 flex items-end gap-2">
        <p
          className={`font-semibold tracking-[-0.05em] text-[#111111] dark:text-white ${
            isLongValue ? "text-4xl sm:text-5xl" : "text-5xl sm:text-6xl"
          }`}
        >
          {value}
        </p>
        {suffix ? <p className="pb-2 text-sm font-semibold text-zinc-500">{suffix}</p> : null}
      </div>
    </div>
  );
}

export function CupFlowDashboard() {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const hookReady = cupflowHookAddress !== "0x0000000000000000000000000000000000000000";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.theme = theme;
  }, [theme]);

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

  const phaseLabel = ["Pre-market", "Live", "Settlement"][metrics.phase] ?? "Pending";
  const hookShort =
    cupflowHookAddress === "0x0000000000000000000000000000000000000000"
      ? "Not deployed"
      : `${cupflowHookAddress.slice(0, 6)}...${cupflowHookAddress.slice(-4)}`;

  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col px-4 py-4 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex h-16 items-center gap-2 rounded-[24px] border border-black/5 bg-white px-3 shadow-soft dark:border-white/10 dark:bg-[#1A1A1A] dark:shadow-none">
          <div className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#111111] text-cup-accent dark:bg-white dark:text-[#111111]">
            <Zap className="h-5 w-5 fill-current" />
          </div>
          {["Hook", "Liquidity", "Signals"].map((item, index) => (
            <span
              className={`rounded-[14px] px-3 py-2 text-sm font-semibold sm:text-base ${
                index === 0 ? "text-[#111111] dark:text-white" : "text-zinc-400"
              }`}
              key={item}
            >
              {item}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden h-14 items-center gap-3 rounded-[18px] border border-black/5 bg-white px-4 shadow-soft dark:border-white/10 dark:bg-[#1A1A1A] dark:shadow-none sm:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-cup-accent" />
            <span className="text-sm font-semibold text-[#111111] dark:text-white">CupFlow Guard</span>
          </div>
          <ThemeToggle onChange={setTheme} theme={theme} />
          <WalletButton />
        </div>
      </header>

      <section className="mx-auto mt-20 w-full max-w-5xl text-center sm:mt-24">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-black/5 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500 shadow-soft dark:border-white/10 dark:bg-[#1A1A1A] dark:text-zinc-400 dark:shadow-none">
          <RadioTower className="h-3.5 w-3.5 text-cup-accent" />
          X Layer / Uniswap V4
        </div>
        <h1 className="text-balance text-5xl font-semibold tracking-[-0.07em] text-[#111111] dark:text-white sm:text-7xl lg:text-8xl">
          Dynamic Fees. Optimized Swaps.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-zinc-500 dark:text-zinc-400 sm:text-lg">
          A minimal control surface for event-aware liquidity. The hook updates swap fees on-chain, while the dashboard reads phase,
          fee, and execution telemetry from X Layer.
        </p>
      </section>

      <section className="mt-14 grid gap-4 lg:grid-cols-3">
        <MetricCard accent icon={<Gauge className="h-5 w-5" />} label="Dynamic Fee" suffix="bps" value={metrics.feeBps} />
        <MetricCard icon={<BadgeCheck className="h-5 w-5" />} label="Market Phase" value={phaseLabel} />
        <MetricCard icon={<Layers3 className="h-5 w-5" />} label="Volatility Buffer" suffix="bps" value={metrics.volatilityBps} />
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[28px] border border-black/5 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1A1A1A] dark:shadow-none">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-500">Hook address</p>
              <p className="mt-2 font-mono text-xl font-semibold tracking-[-0.04em] text-[#111111] dark:text-white">{hookShort}</p>
            </div>
            <span className="rounded-full bg-cup-accent px-4 py-2 text-sm font-bold text-[#111111]">
              {hookReady ? "Deployed" : "Ready"}
            </span>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["afterInitialize", "beforeSwap", "afterSwap"].map((item) => (
              <div
                className="rounded-[20px] border border-black/5 bg-[#F9FAFB] p-4 dark:border-white/10 dark:bg-[#111111]"
                key={item}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">Hook</p>
                <p className="mt-2 text-sm font-semibold text-[#111111] dark:text-white">{item}</p>
              </div>
            ))}
          </div>
          <a
            className="mt-6 inline-flex h-[52px] items-center gap-2 rounded-[18px] bg-cup-accent px-5 py-3 text-sm font-bold text-[#111111] shadow-accent transition hover:translate-y-[-1px]"
            href={hookExplorerUrl}
            rel="noreferrer"
            target="_blank"
          >
            Review flow
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <AgentPanel input={metrics} />
      </section>

      <section className="mt-4 pb-10">
        <EventFeed />
      </section>
    </main>
  );
}
