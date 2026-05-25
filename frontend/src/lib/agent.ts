export type AgentInput = {
  phase: number;
  feeBps: number;
  volatilityBps: number;
  eventCount: number;
};

export function explainMarketState(input: AgentInput) {
  const phaseLabel = ["Pre-match", "Live match", "Post-match"][input.phase] ?? "Unknown";

  if (input.phase === 1) {
    return {
      title: "Live volatility protection active",
      body: `The hook is in ${phaseLabel}. Fee is ${input.feeBps} bps with ${input.volatilityBps} bps volatility buffer. The pool is intentionally more defensive while match-driven trading is active.`
    };
  }

  if (input.phase === 2) {
    return {
      title: "Post-match normalization",
      body: `The hook is in ${phaseLabel}. Fee is ${input.feeBps} bps and recent hook events count is ${input.eventCount}. The pool is returning to standard trading conditions.`
    };
  }

  return {
    title: "Pre-match baseline",
    body: `The hook is in ${phaseLabel}. Fee is ${input.feeBps} bps. The dashboard will highlight increased volatility when the manager switches the market to live phase.`
  };
}

