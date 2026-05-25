import { Activity, ArrowRight, ExternalLink } from "lucide-react";

const events = [
  {
    label: "Demo Swap Execution",
    description: "TOKEN0 -> TOKEN1 swap executed on X Layer Testnet. CupFlowHook emitted CupFlowSwap in afterSwap.",
    href: "https://www.oklink.com/xlayer-test/tx/0x9218d498271d9841333ea3567181d22c363c6de48857bc7d803eaaeb5543c8e7"
  },
  {
    label: "Hook State",
    description: "Phase and dynamic fee are read directly from the deployed CupFlowHook contract.",
    href: "https://www.oklink.com/xlayer-test/address/0x85A067bcBF0f0443c437388F982371247bACD4C0"
  },
  {
    label: "Pool Telemetry",
    description: "Liquidity and swap traces are available from the initialized Uniswap V4 test pool.",
    href: "https://www.oklink.com/xlayer-test/address/0x5a06e99A49a47C9fE7d0C2F81e9e5f4306fC3BDD"
  }
];

export function EventFeed() {
  return (
    <section className="rounded-[28px] border border-black/5 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-[#1A1A1A] dark:shadow-none">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-[15px] bg-cup-accent text-[#111111]">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#111111] dark:text-white">Hook Event Feed</p>
            <p className="text-xs font-medium text-zinc-500">On-chain execution telemetry</p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-zinc-400" />
      </div>
      <div className="space-y-3">
        {events.map((event, index) => (
          <a
            className="block rounded-[20px] border border-black/5 bg-[#F9FAFB] px-4 py-4 text-sm text-zinc-600 transition hover:translate-y-[-1px] hover:border-cup-accent/70 dark:border-white/10 dark:bg-[#111111] dark:text-zinc-400"
            href={event.href}
            key={event.label}
            rel="noreferrer"
            target="_blank"
          >
            <div className="flex items-start gap-3">
              <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-cup-accent" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">Event 0{index + 1}</p>
                <div className="mt-1 flex items-center gap-2">
                  <p className="font-semibold text-[#111111] dark:text-white">{event.label}</p>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
                </div>
                <p className="mt-1 leading-6">{event.description}</p>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
