import { money, portfolioAt, simulatedDate, type SimulationSession } from "@/lib/simulation-engine";
import { Panel, Ticker, assetOf, pct, units } from "./shared";
import { categories, type Filters } from "./LeftPanels";

export function HistoryCard({ session, filters }: { session: SimulationSession; filters: Filters }) {
  const q = filters.query.trim().toLowerCase();
  const rows = [...session.trades].reverse().filter((t) => {
    const a = assetOf(t.symbol);
    return (filters.category === "All" || a.category === filters.category) && (!filters.favoritesOnly || session.favorites.includes(t.symbol)) && (!q || t.symbol.toLowerCase().includes(q) || a.name.toLowerCase().includes(q));
  });
  return (
    <Panel testId="card-history">
      <h2 className="oui-display mb-3 text-[17px] font-semibold text-[#202230]">Trade History</h2>
      {session.trades.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#d6dae4] bg-[#f7f8fb] p-8 text-center" data-testid="status-history-empty">
          <p className="oui-display text-[15px] font-semibold text-[#202230]">No practice trades yet</p>
          <p className="mt-1 text-[13px] text-[#5d616e]">Every buy and sell you place appears here with its simulated day, price and total.</p>
        </div>
      ) : rows.length === 0 ? (
        <p className="p-4 text-center text-[13px] text-[#5d616e]" data-testid="status-history-filtered">No trades match your search or filters.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className="text-[12px] text-[#6c707d]"><tr><th className="py-2 font-medium">Date</th><th className="font-medium">Asset</th><th className="font-medium">Side</th><th className="text-right font-medium">Units</th><th className="text-right font-medium">Price</th><th className="text-right font-medium">Total</th></tr></thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="border-t border-[#eceef3]" data-testid={`row-trade-${t.id}`}>
                  <td className="py-2.5">Day {t.day} · {simulatedDate(t.day)}</td>
                  <td><Ticker symbol={t.symbol} /></td>
                  <td className={t.side === "buy" ? "text-[#1f9a4b]" : "text-[#d24a3c]"}>{t.side === "buy" ? "Buy" : "Sell"}</td>
                  <td className="text-right font-mono">{units(t.quantity)}</td>
                  <td className="text-right">{money(t.price)}</td>
                  <td className="text-right font-semibold">{money(t.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

export function ReportCard({ session }: { session: SimulationSession }) {
  const p = portfolioAt(session);
  const byCat = categories.map((c) => ({ c, v: p.holdings.filter((h) => assetOf(h.symbol).category === c).reduce((s, h) => s + h.value, 0) }));
  const rows = [...byCat, { c: "Cash", v: p.cash }];
  const diff = p.gainPercent - p.benchmarkPercent;
  return (
    <Panel testId="card-report">
      <h2 className="oui-display text-[17px] font-semibold text-[#202230]">Practice Report · Day {session.day}</h2>
      <dl className="my-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-[#e1e3ea] p-3"><dt className="text-[12px] text-[#6c707d]">Your return</dt><dd className="oui-display text-[20px] font-semibold" data-testid="text-report-return">{pct(p.gainPercent)}</dd><dd className="text-[12px] text-[#6c707d]">{money(p.gain)}</dd></div>
        <div className="rounded-lg border border-[#e1e3ea] p-3"><dt className="text-[12px] text-[#6c707d]">S&P 500 benchmark (VOO)</dt><dd className="oui-display text-[20px] font-semibold" data-testid="text-report-benchmark">{pct(p.benchmarkPercent)}</dd></div>
        <div className="rounded-lg border border-[#e1e3ea] p-3"><dt className="text-[12px] text-[#6c707d]">Difference</dt><dd className={`oui-display text-[20px] font-semibold ${diff >= 0 ? "text-[#1f9a4b]" : "text-[#d24a3c]"}`}>{pct(diff)}</dd></div>
      </dl>
      <h3 className="mb-2 text-[14px] font-semibold text-[#202230]">Allocation</h3>
      <ul className="space-y-2">
        {rows.map(({ c, v }) => {
          const share = p.total ? (v / p.total) * 100 : 0;
          return (
            <li key={c} data-testid={`row-allocation-${c}`}>
              <div className="flex justify-between text-[13px]"><span>{c}</span><span>{money(v)} · {share.toFixed(1)}%</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#eceef3]"><div className={`h-full origin-left ${c === "Cash" ? "bg-[#b9c3d8]" : "bg-[#303452]"}`} style={{ transform: `scaleX(${share / 100})` }} /></div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[12px] text-[#6c707d]">{session.trades.length} practice trades. Results come from synthetic prices and teach process, not predictions. Not financial advice.</p>
    </Panel>
  );
}
