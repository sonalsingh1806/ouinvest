import { useEffect, useState } from "react";
import { FastForward, Pause, Play, RotateCcw, Undo2 } from "lucide-react";
import { maxDays, simulatedDate, type SimulationSession } from "@/lib/simulation-engine";
import type { SimulationController } from "@/hooks/use-simulation";
import { Confirm, focusRing } from "./shared";

const btn = `oui-button inline-flex items-center gap-1.5 rounded-md border border-[#d9dce6] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#303452] hover:bg-[#f0f1f7] disabled:opacity-40 ${focusRing}`;

export function Timeline({ sim, session, onReset }: { sim: SimulationController; session: SimulationSession; onReset?: () => void }) {
  const total = maxDays(session.config);
  const [draft, setDraft] = useState(session.day);
  const [rewindTo, setRewindTo] = useState<number | null>(null);
  const [restart, setRestart] = useState(false);
  useEffect(() => setDraft(session.day), [session.day]);
  const ended = session.day >= total;

  const commit = () => {
    if (draft > session.day) sim.advance(draft - session.day);
    else if (draft < session.day) { sim.setRunning(false); setRewindTo(draft); }
  };
  const later = rewindTo === null ? 0 : session.trades.filter((t) => t.day > rewindTo).length;

  return (
    <div className="rounded-xl border border-[#e1e3ea] bg-[#f7f8fb] p-3.5" data-testid="card-timeline">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="timeline-slider" className="text-[13px] font-semibold text-[#202230]">Simulation Timeline</label>
        <span className="text-[12px] text-[#5d616e]" data-testid="text-timeline-day">Day {session.day} / {total} · {simulatedDate(session.day)}</span>
      </div>
      <input id="timeline-slider" type="range" min={0} max={total} value={draft} onChange={(e) => setDraft(Number(e.target.value))}
        onPointerUp={commit} onKeyUp={commit} onBlur={() => draft !== session.day && commit()}
        aria-valuetext={`Day ${draft} of ${total}`} className="w-full accent-[#303452]" data-testid="slider-timeline" />
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <button type="button" className={btn} onClick={() => { sim.setRunning(false); setRestart(true); }} data-testid="button-restart"><RotateCcw className="h-3.5 w-3.5" />Restart</button>
        <button type="button" disabled={ended} onClick={() => sim.setRunning(!sim.running)}
          className={`oui-button inline-flex items-center gap-1.5 rounded-md bg-[#303452] px-2.5 py-1.5 text-[12px] font-medium text-white disabled:opacity-40 ${focusRing}`} data-testid="button-play-pause">
          {sim.running ? <><Pause className="h-3.5 w-3.5" />Pause</> : <><Play className="h-3.5 w-3.5" />{ended ? "Ended" : "Play"}</>}
        </button>
        <button type="button" className={btn} disabled={ended} onClick={() => sim.advance(7)} data-testid="button-advance-week"><FastForward className="h-3.5 w-3.5" />1 Week</button>
        <button type="button" className={btn} disabled={ended} onClick={() => sim.advance(30)} data-testid="button-advance-month"><FastForward className="h-3.5 w-3.5" />1 Month</button>
        <button type="button" className={btn} disabled={session.day === 0} onClick={() => { sim.setRunning(false); setRewindTo(Math.max(0, session.day - 7)); }} data-testid="button-rewind-week"><Undo2 className="h-3.5 w-3.5" />Back 1 week</button>
      </div>
      <div role="group" aria-label="Playback speed" className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[12px] text-[#5d616e]">
        Speed:
        {[1, 7, 30].map((s) => (
          <button key={s} type="button" aria-pressed={sim.speed === s} onClick={() => sim.setSpeed(s)}
            className={`rounded-md px-2 py-1 ${focusRing} ${sim.speed === s ? "bg-[#dfe4f1] font-semibold text-[#303452]" : "hover:bg-white"}`} data-testid={`button-speed-${s}`}>
            {s === 1 ? "1 day" : `${s} days`}/tick
          </button>
        ))}
      </div>
      {ended && <p className="mt-2 text-[12px] text-[#5d616e]" data-testid="text-simulation-ended">This simulation has reached its final day. Rewind, restart or start a new one to keep practicing.</p>}
      <Confirm open={rewindTo !== null} testId="dialog-rewind" title={`Rewind to day ${rewindTo ?? 0}?`}
        body={`${later ? `${later} practice trade${later === 1 ? "" : "s"} placed after day ${rewindTo} will be removed permanently.` : "No trades are placed after that day."} Task achievements earned after that day will also be removed.`}
        action="Rewind" onCancel={() => { setRewindTo(null); setDraft(session.day); }} onConfirm={() => { sim.rewind(rewindTo ?? 0); setRewindTo(null); }} />
      <Confirm open={restart} testId="dialog-restart" title="Restart this simulation?"
        body="All practice trades and timeline progress will be lost. You'll return to day 0 with the same setup and the same generated prices."
        action="Restart" onCancel={() => setRestart(false)} onConfirm={() => { sim.restart(); onReset?.(); setRestart(false); }} />
    </div>
  );
}
