export type AgentInput = {
  phase: number;
  feeBps: number;
  volatilityBps: number;
  eventCount: number;
};

export function explainMarketState(input: AgentInput) {
  const phaseLabel = ["pre-market", "live volatility", "settlement"][input.phase] ?? "unknown";

  if (input.phase === 1) {
    return {
      title: "Live volatility protection active",
      body: `The hook is in ${phaseLabel} mode. Fee is ${input.feeBps} bps with a ${input.volatilityBps} bps volatility buffer. The pool becomes more defensive while event-driven trading intensity is active.`
    };
  }

  if (input.phase === 2) {
    return {
      title: "Settlement normalization",
      body: `The hook is in ${phaseLabel} mode. Fee is ${input.feeBps} bps and recent hook event count is ${input.eventCount}. The pool is returning to standard trading conditions.`
    };
  }

  return {
    title: "Baseline fee mode",
    body: `The hook is in ${phaseLabel} mode. Fee is ${input.feeBps} bps. The dashboard will highlight increased volatility when the manager switches the market to live execution.`
  };
}
