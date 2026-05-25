import { Activity, ArrowRight } from "lucide-react";

const placeholderEvents = [
  "CupFlowSwap event stream will appear after hook deployment.",
  "Phase changes are read directly from the deployed hook contract.",
  "Swap evidence will be linked to OKLink in the final demo."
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
        {placeholderEvents.map((event, index) => (
          <div
            className="rounded-[20px] border border-black/5 bg-[#F9FAFB] px-4 py-4 text-sm text-zinc-600 dark:border-white/10 dark:bg-[#111111] dark:text-zinc-400"
            key={event}
          >
            <div className="flex items-start gap-3">
              <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-cup-accent" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">Event 0{index + 1}</p>
                <p className="mt-1 leading-6">{event}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
