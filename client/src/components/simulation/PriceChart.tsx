import { useMemo, useState } from "react";
import { Maximize2, Star } from "lucide-react";
import { dailyChange, money, priceAt, simulatedDate, type SimulationSession } from "@/lib/simulation-engine";
import type { SimulationController } from "@/hooks/use-simulation";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Change, Panel, assetOf, focusRing } from "./shared";

const periods = [["1D", 1], ["1W", 7], ["1M", 30], ["3M", 90], ["1Y", 365], ["5Y", 1825], ["ALL", Infinity]] as const;
type Period = (typeof periods)[number][0];
type Candle = { from: number; to: number; open: number; close: number; high: number; low: number };

function buildCandles(session: SimulationSession, length: number): Candle[] {
  const day = session.day;
  const start = Math.max(1, day - Math.min(length, day) + 1);
  const count = day - start + 1;
  if (count <= 0) return [];
  const bucket = Math.ceil(count / 90);
  const out: Candle[] = [];
  for (let from = start; from <= day; from += bucket) {
    const to = Math.min(day, from + bucket - 1);
    const open = priceAt(session, session.selected, from - 1);
    let high = open, low = open, close = open;
    for (let d = from; d <= to; d++) { close = priceAt(session, session.selected, d); high = Math.max(high, close); low = Math.min(low, close); }
    out.push({ from, to, open, close, high, low });
  }
  return out;
}

function Candles({ candles, height }: { candles: Candle[]; height: number }) {
  const W = 600, pad = 8, axis = 22;
  const hi = Math.max(...candles.map((c) => c.high)), lo = Math.min(...candles.map((c) => c.low));
  const span = hi - lo || hi * 0.01 || 1;
  const y = (v: number) => pad + ((hi - v) / span) * (height - pad * 2 - axis);
  const step = W / candles.length;
  const bw = Math.max(1.5, Math.min(14, step * 0.6));
  const last = candles[candles.length - 1];
  const ticks = [0, Math.floor(candles.length / 2), candles.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  return (
    <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className="h-full w-full" role="img"
      aria-label={`Generated illustrative candles, ${candles.length} shown, last close ${money(last.close)}`}>
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} x2={W} y1={pad + f * (height - pad * 2 - axis)} y2={pad + f * (height - pad * 2 - axis)} stroke="#eceef3" />)}
      {candles.map((c, i) => {
        const x = i * step + step / 2, up = c.close >= c.open, color = up ? "#2f3452" : "#e0574a";
        const top = y(Math.max(c.open, c.close)), bot = y(Math.min(c.open, c.close));
        return (
          <g key={c.from}>
            <title>{`${simulatedDate(c.from)}${c.to !== c.from ? ` to ${simulatedDate(c.to)}` : ""}: open ${money(c.open)}, close ${money(c.close)}`}</title>
            <line x1={x} x2={x} y1={y(c.high)} y2={y(c.low)} stroke={color} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <rect x={x - bw / 2} y={top} width={bw} height={Math.max(1, bot - top)} fill={color} />
          </g>
        );
      })}
      <line x1={0} x2={W} y1={y(last.close)} y2={y(last.close)} stroke="#303452" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
      {ticks.map((i) => (
        <text key={i} x={Math.min(W - 40, Math.max(2, i * step))} y={height - 6} fontSize={12} fill="#6c707d">{simulatedDate(candles[i].from).replace(/, \d{4}$/, "")}</text>
      ))}
    </svg>
  );
}

export function PriceChart({ sim, session }: { sim: SimulationController; session: SimulationSession }) {
  const [period, setPeriod] = useState<Period>("ALL");
  const [expanded, setExpanded] = useState(false);
  const asset = assetOf(session.selected);
  const length = periods.find((p) => p[0] === period)![1];
  const candles = useMemo(() => buildCandles(session, length), [session.seed, session.selected, session.day, session.config.scenario, session.config.risk, length]);
  const fav = session.favorites.includes(session.selected);

  const body = (h: number) => candles.length === 0 ? (
    <div className="flex items-center justify-center rounded-lg border border-dashed border-[#d6dae4] bg-[#f7f8fb] p-6 text-center text-[13px] text-[#5d616e]" style={{ height: h }} data-testid="status-chart-empty">
      Day 0: no price history yet. Advance the timeline to generate the first candle.
    </div>
  ) : <div style={{ height: h }}><Candles candles={candles} height={h} /></div>;

  return (
    <Panel testId="card-price-chart">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="oui-display text-[17px] font-semibold text-[#202230]" data-testid="text-selected-name">{asset.name}</h2>
            <span className="rounded bg-[#f0f1f4] px-1.5 font-mono text-[12px] text-[#5d616e]">{asset.symbol}</span>
          </div>
          <p className="flex items-center gap-2"><span className="oui-display text-[24px] font-semibold text-[#202230]" data-testid="text-selected-price">{money(priceAt(session, session.selected))}</span><Change value={dailyChange(session, session.selected)} testId="text-selected-change" /></p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => sim.favorite(session.selected)} aria-pressed={fav} aria-label={fav ? `Remove ${asset.symbol} from favorites` : `Add ${asset.symbol} to favorites`}
            className={`rounded-md p-2 hover:bg-[#f0f1f6] ${focusRing}`} data-testid="button-favorite-selected">
            <Star className={`h-5 w-5 ${fav ? "fill-[#f2b51d] text-[#f2b51d]" : "text-[#8a8e9b]"}`} />
          </button>
          <button type="button" onClick={() => setExpanded(true)} disabled={!candles.length} aria-label="Expand chart" className={`rounded-md p-2 text-[#4d5160] hover:bg-[#f0f1f6] disabled:opacity-40 ${focusRing}`} data-testid="button-expand-chart">
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div role="group" aria-label="Chart period" className="my-3 inline-flex flex-wrap gap-0.5 rounded-lg bg-[#f0f1f6] p-1">
        {periods.map(([p, len]) => {
          const ok = session.day > 0 && (p === "ALL" || session.day >= len || p === "1D");
          return (
            <button key={p} type="button" disabled={!ok} aria-pressed={period === p} onClick={() => setPeriod(p)}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium disabled:cursor-not-allowed disabled:opacity-40 ${focusRing} ${period === p ? "bg-[#303452] text-white" : "text-[#3d404c] hover:bg-white"}`}
              data-testid={`button-period-${p}`}>{p}</button>
          );
        })}
      </div>
      {body(220)}
      <p className="mt-2 text-[12px] text-[#6c707d]">Generated illustrative candles from synthetic daily closes. Not live data, not a forecast, not financial advice.</p>
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="max-w-[min(1000px,95vw)] bg-[#fbfbfd]" data-testid="dialog-chart">
          <DialogTitle className="oui-display">{asset.name} · {period} · through {simulatedDate(session.day)}</DialogTitle>
          <DialogDescription className="text-[13px]">Synthetic practice prices only. Each candle opens at the previous close.</DialogDescription>
          {body(420)}
        </DialogContent>
      </Dialog>
    </Panel>
  );
}
