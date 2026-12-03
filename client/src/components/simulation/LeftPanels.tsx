import { Check, ChevronRight, Lock, Play, Star } from "lucide-react";
import { assets, dailyChange, money, portfolioAt, priceAt, taskProgress, type AssetCategory, type SimulationSession } from "@/lib/simulation-engine";
import type { SimulationController } from "@/hooks/use-simulation";
import { Change, Panel, Ticker, assetOf, focusRing, pct, units } from "./shared";

export const categories: AssetCategory[] = ["Stocks", "ETFs", "Bonds", "Crypto"];
export type Filters = { query: string; category: AssetCategory | "All"; favoritesOnly: boolean };

export function PortfolioCard({ session }: { session: SimulationSession }) {
  const p = portfolioAt(session);
  const tone = (n: number) => (n >= 0 ? "text-[#1f9a4b]" : "text-[#d24a3c]");
  const stats = [
    ["Cash", money(p.cash), ""], ["Invested", money(p.invested), ""],
    ["Today", `${p.today >= 0 ? "+" : ""}${money(p.today)}`, tone(p.today)], ["vs S&P 500", pct(p.gainPercent - p.benchmarkPercent), tone(p.gainPercent - p.benchmarkPercent)],
  ];
  return (
    <Panel testId="card-portfolio">
      <h2 className="oui-display text-[17px] font-semibold text-[#202230]">Your Portfolio</h2>
      <p className="mt-1 flex flex-wrap items-baseline gap-3">
        <span className="oui-display text-[28px] font-semibold text-[#202230]" data-testid="text-portfolio-total">{money(p.total)}</span>
        <Change value={p.gainPercent} testId="text-portfolio-gain" /><span className="text-[12px] text-[#6c707d]">all time</span>
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map(([k, v, c]) => (
          <div key={k} className="rounded-lg border border-[#e1e3ea] px-3 py-2">
            <dt className="text-[12px] text-[#6c707d]">{k}</dt>
            <dd className={`text-[14px] font-semibold ${c || "text-[#202230]"}`} data-testid={`text-stat-${k.replace(/\W+/g, "-").toLowerCase()}`}>{v}</dd>
          </div>
        ))}
      </dl>
      {session.trades.length === 0 && <p className="mt-3 text-[13px] text-[#5d616e]">You start with all virtual cash and no holdings. Pick an asset to place your first practice trade.</p>}
    </Panel>
  );
}

export function MarketCard({ sim, session, filters, setCategory }: { sim: SimulationController; session: SimulationSession; filters: Filters; setCategory: (c: AssetCategory | "All") => void }) {
  const q = filters.query.trim().toLowerCase();
  const list = assets.filter((a) => (filters.category === "All" || a.category === filters.category) && (!filters.favoritesOnly || session.favorites.includes(a.symbol)) && (!q || a.symbol.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)));
  return (
    <Panel testId="card-market">
      <div className="flex items-center justify-between"><h2 className="oui-display text-[17px] font-semibold text-[#202230]">Market</h2><span className="text-[12px] text-[#6c707d]">Pick an asset to trade</span></div>
      <div role="group" aria-label="Asset category" className="my-3 flex flex-wrap gap-1.5">
        {(["All", ...categories] as const).map((c) => (
          <button key={c} type="button" aria-pressed={filters.category === c} onClick={() => setCategory(c)}
            className={`rounded-full border px-3 py-1 text-[12px] font-medium ${focusRing} ${filters.category === c ? "border-[#303452] bg-[#303452] text-white" : "border-[#d9dce6] text-[#3d404c] hover:bg-[#f0f1f7]"}`} data-testid={`chip-category-${c}`}>{c}</button>
        ))}
      </div>
      <ul className="space-y-2">
        {list.map((a) => {
          const on = session.selected === a.symbol;
          return (
            <li key={a.symbol}>
              <button type="button" onClick={() => sim.select(a.symbol)} aria-current={on}
                className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left ${focusRing} ${on ? "border-[#303452] bg-[#f3f4fa]" : "border-[#e1e3ea] hover:border-[#b9c3d8]"}`} data-testid={`row-asset-${a.symbol}`}>
                <Ticker symbol={a.symbol} />
                <span className="min-w-0 flex-1 truncate text-[14px] text-[#202230]">{a.name}{session.favorites.includes(a.symbol) && <Star className="ml-1.5 inline h-3 w-3 fill-[#f2b51d] text-[#f2b51d]" aria-label="favorite" />}</span>
                <span className="text-[14px] text-[#202230]">{money(priceAt(session, a.symbol))}</span>
                <span className="hidden w-[72px] justify-end sm:flex"><Change value={dailyChange(session, a.symbol)} /></span>
                <ChevronRight className="h-4 w-4 text-[#9aa0ae]" />
              </button>
            </li>
          );
        })}
        {list.length === 0 && <li className="rounded-lg border border-dashed border-[#d6dae4] p-4 text-center text-[13px] text-[#5d616e]" data-testid="status-market-empty">No assets match your search or filters.</li>}
      </ul>
      <p className="mt-3 text-[12px] text-[#6c707d]">Bond rows are modeled bond funds priced in dollars, not yields. All prices are synthetic.</p>
    </Panel>
  );
}

export function HoldingsCard({ sim, session }: { sim: SimulationController; session: SimulationSession }) {
  const { holdings } = portfolioAt(session);
  return (
    <Panel testId="card-holdings">
      <h2 className="oui-display mb-3 text-[17px] font-semibold text-[#202230]">Your Holdings</h2>
      {holdings.length === 0 ? (
        <p className="rounded-lg border border-dashed border-[#d6dae4] bg-[#f7f8fb] p-4 text-[13px] text-[#5d616e]" data-testid="status-holdings-empty">No holdings yet. Everything is still in virtual cash.</p>
      ) : (
        <ul className="space-y-2">
          {holdings.map((h) => (
            <li key={h.symbol}>
              <button type="button" onClick={() => sim.select(h.symbol)} className={`flex w-full items-center gap-3 rounded-lg border border-[#e1e3ea] px-3 py-2.5 text-left hover:border-[#b9c3d8] ${focusRing}`} data-testid={`row-holding-${h.symbol}`}>
                <Ticker symbol={h.symbol} />
                <span className="min-w-0 flex-1"><span className="block truncate text-[14px] text-[#202230]">{assetOf(h.symbol).name}</span><span className="text-[12px] text-[#6c707d]">{units(h.quantity)} units</span></span>
                <span className="text-[14px] text-[#202230]">{money(h.value)}</span>
                <span className="flex w-[72px] justify-end"><Change value={h.gainPercent} /></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export function TasksCard({ session }: { session: SimulationSession }) {
  const tasks = taskProgress(session);
  const done = tasks.filter((t) => t.completed);
  const xp = done.reduce((s, t) => s + t.xp, 0);
  const nextIdx = tasks.findIndex((t) => !t.completed && !t.locked);
  return (
    <Panel testId="card-tasks">
      <div className="flex items-center justify-between gap-2">
        <h2 className="oui-display text-[17px] font-semibold text-[#202230]">Tasks & Homework</h2>
        <span className="rounded-full bg-[#e5f5ea] px-2.5 py-0.5 text-[12px] font-medium text-[#1f7a40]" data-testid="text-task-summary">{done.length} of 6 done · +{xp} XP</span>
      </div>
      <div className="my-3 h-1.5 overflow-hidden rounded-full bg-[#eceef3]" role="progressbar" aria-valuemin={0} aria-valuemax={6} aria-valuenow={done.length} aria-label="Tasks completed">
        <div className="h-full origin-left bg-[#303452] transition-transform" style={{ transform: `scaleX(${done.length / 6})` }} />
      </div>
      <ul className="space-y-1">
        {tasks.map((t, i) => (
          <li key={t.title} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] ${i === nextIdx ? "bg-[#eef2fb] text-[#2f4f9a]" : t.locked ? "text-[#8a8e9b]" : "text-[#202230]"}`} data-testid={`row-task-${i}`}>
            {t.completed ? <Check className="h-4 w-4 text-[#1f9a4b]" aria-label="Completed" /> : t.locked ? <Lock className="h-4 w-4" aria-label="Locked" /> : <Play className="h-3.5 w-3.5" aria-label="In progress" />}
            <span className="flex-1">{t.title}</span>
            <span className={`text-[12px] ${t.completed ? "text-[#1f9a4b]" : ""}`}>+{t.xp} XP</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12px] text-[#6c707d]">Earned tasks and XP stay saved. Rewinding removes achievements earned after that day; restarting clears all progress.</p>
    </Panel>
  );
}
