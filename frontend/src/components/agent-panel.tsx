import { BrainCircuit, Sparkles } from "lucide-react";
import { explainMarketState, type AgentInput } from "@/lib/agent";

export function AgentPanel({ input }: { input: AgentInput }) {
  const explanation = explainMarketState(input);

  return (
    <section className="rounded-[28px] border border-black/5 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1A1A1A] dark:shadow-none">
      <div className="mb-9 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-[15px] bg-[#111111] text-cup-accent dark:bg-white dark:text-[#111111]">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#111111] dark:text-white">Agent Readout</p>
            <p className="text-xs font-medium text-zinc-500">Local policy explanation</p>
          </div>
        </div>
        <Sparkles className="h-4 w-4 text-cup-accent" />
      </div>
      <h2 className="max-w-xl text-3xl font-semibold tracking-[-0.05em] text-[#111111] dark:text-white">{explanation.title}</h2>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-500 dark:text-zinc-400">{explanation.body}</p>
      <div className="mt-8 grid grid-cols-3 gap-3">
        <div className="rounded-[20px] border border-black/5 bg-[#F9FAFB] p-4 dark:border-white/10 dark:bg-[#111111]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">Policy</p>
          <p className="mt-2 text-sm font-semibold text-[#111111] dark:text-white">Adaptive</p>
        </div>
        <div className="rounded-[20px] border border-black/5 bg-[#F9FAFB] p-4 dark:border-white/10 dark:bg-[#111111]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">Signal</p>
          <p className="mt-2 text-sm font-semibold text-[#111111] dark:text-white">{input.volatilityBps} bps</p>
        </div>
        <div className="rounded-[20px] border border-black/5 bg-[#F9FAFB] p-4 dark:border-white/10 dark:bg-[#111111]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">Mode</p>
          <p className="mt-2 text-sm font-semibold text-[#111111] dark:text-white">On-chain</p>
        </div>
      </div>
    </section>
  );
}
