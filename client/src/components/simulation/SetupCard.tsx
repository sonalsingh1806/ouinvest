import { useState } from "react";
import { Check } from "lucide-react";
import { setupGroups, type SimulationConfig } from "@/lib/simulation-engine";
import type { SimulationController } from "@/hooks/use-simulation";
import { Confirm, focusRing } from "./shared";

const benefits = [
  "Synthetic, deterministic price movements with scenario-based market events",
  "Pause, speed up or rewind the timeline at any time",
  "Short educational feedback after every trade you place",
  "Weekly practice prompts and six homework tasks",
  "Restart from scratch whenever you want",
];

export function SetupCard({ sim, onDone }: { sim: SimulationController; onDone: (started?: boolean) => void }) {
  const [config, setConfig] = useState<SimulationConfig>(sim.session?.config ?? sim.initialConfig);
  const [confirm, setConfirm] = useState(false);
  const replacing = !!sim.session;

  const go = () => { if (sim.start(config)) onDone(true); };

  return (
    <section className="oui-card px-5 py-6 sm:px-8 sm:py-7" data-testid="card-simulation-setup">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="rounded-full bg-[#e4ebf8] px-2.5 py-0.5 text-[12px] font-medium text-[#4164ae]">{replacing ? "New simulation" : "Setup"}</span>
        <span className="text-[12px] text-[#707581]">4 choices to make</span>
      </div>
      <h1 className="oui-display mb-3 text-[26px] font-semibold tracking-[-0.02em] text-[#202230]" data-testid="text-simulation-heading">Create Your Simulation</h1>
      <p className="mb-4 max-w-[640px] text-[15px] leading-[1.5] text-[#30323e]">
        Pick your starting capital, risk profile, duration and market scenario. You practice with virtual cash only: prices are generated for learning, not live quotes, and nothing here is financial advice.
      </p>
      <ul className="mb-7 space-y-2">
        {benefits.map((b) => (
          <li key={b} className="flex items-center gap-2.5 text-[14px] text-[#30323e]">
            <Check className="h-3.5 w-3.5 shrink-0 text-[#3f9e63]" strokeWidth={2} aria-hidden="true" />{b}
          </li>
        ))}
      </ul>
      <div className="space-y-5">
        {setupGroups.map((g) => (
          <div key={g.key} role="group" aria-labelledby={`label-${g.key}`}>
            <p id={`label-${g.key}`} className="mb-2 text-[14px] font-semibold text-[#202230]">{g.label}</p>
            <div className="flex flex-wrap gap-2">
              {g.options.map(([value, text]) => {
                const on = config[g.key] === value;
                return (
                  <button type="button" key={value} aria-pressed={on} onClick={() => setConfig({ ...config, [g.key]: value })}
                    className={`min-h-[36px] rounded-md border px-3.5 py-2 text-[13px] transition-colors ${focusRing} ${on ? "border-[#303452] bg-[#303452] text-white" : "border-[#e1e4eb] bg-white text-[#3d404c] hover:border-[#b9c3d8]"}`}
                    data-testid={`chip-${g.key}-${value}`}>{text}</button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {replacing && (
        <p className="mt-6 rounded-lg border border-[#f0dcb4] bg-[#fdf7ea] px-3 py-2 text-[13px] text-[#7a5414]" data-testid="text-replace-warning">
          Your current simulation stays saved until you press Start. Starting replaces its trades and timeline.
        </p>
      )}
      <div className="mt-7 flex flex-wrap gap-2">
        <button type="button" onClick={() => (replacing ? setConfirm(true) : go())}
          className={`oui-button rounded-md bg-[#303452] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#3d4266] ${focusRing}`} data-testid="button-start-simulation">
          Start Simulation
        </button>
        {replacing && (
          <button type="button" onClick={() => onDone(false)} className={`oui-button rounded-md border border-[#c9d0de] bg-white px-4 py-2 text-[14px] text-[#303452] hover:bg-[#f0f1f7] ${focusRing}`} data-testid="button-cancel-setup">
            Cancel, back to my simulation
          </button>
        )}
      </div>
      <Confirm open={confirm} testId="dialog-replace-simulation" title="Replace your current simulation?"
        body="Starting a new simulation permanently replaces your saved practice trades, holdings and timeline progress. This cannot be undone."
        action="Start new simulation" onCancel={() => setConfirm(false)} onConfirm={() => { setConfirm(false); go(); }} />
    </section>
  );
}
