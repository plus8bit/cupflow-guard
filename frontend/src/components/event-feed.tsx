import { Activity } from "lucide-react";

const placeholderEvents = [
  "CupFlowSwap event stream will appear after hook deployment.",
  "Phase changes are read directly from the deployed hook contract.",
  "Swap evidence will be linked to OKLink in the final demo."
];

export function EventFeed() {
  return (
    <section className="rounded-2xl border border-lime-200/10 bg-cup-panel p-5 shadow-2xl backdrop-blur">
      <div className="mb-4 flex items-center gap-3 text-cup-lime">
        <Activity className="h-5 w-5" />
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">Hook Event Feed</h2>
      </div>
      <div className="space-y-3">
        {placeholderEvents.map((event) => (
          <div key={event} className="rounded-xl border border-lime-200/10 bg-black/20 px-4 py-3 text-sm text-lime-50/70">
            {event}
          </div>
        ))}
      </div>
    </section>
  );
}

