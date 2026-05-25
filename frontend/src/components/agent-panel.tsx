import { BrainCircuit } from "lucide-react";
import { explainMarketState, type AgentInput } from "@/lib/agent";

export function AgentPanel({ input }: { input: AgentInput }) {
  const explanation = explainMarketState(input);

  return (
    <section className="rounded-2xl border border-lime-200/10 bg-cup-panel p-5 shadow-2xl backdrop-blur">
      <div className="mb-4 flex items-center gap-3 text-cup-lime">
        <BrainCircuit className="h-5 w-5" />
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">Agent Readout</h2>
      </div>
      <h3 className="text-xl font-semibold text-white">{explanation.title}</h3>
      <p className="mt-3 text-sm leading-6 text-lime-50/70">{explanation.body}</p>
    </section>
  );
}

