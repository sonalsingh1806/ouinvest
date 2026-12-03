import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { assets, maxDays, money, portfolioAt, priceAt, roundMoney, type SimulationSession } from "@/lib/simulation-engine";
import type { SimulationController } from "@/hooks/use-simulation";
import { Panel, assetOf, focusRing, units } from "./shared";

function lesson(side: "buy" | "sell", category: string, share: number) {
  if (side === "sell") return "Selling locks in the result of this position. Ask yourself whether your reason for holding changed, or only the price did.";
  if (share > 40) return `This position is now about ${share.toFixed(1)}% of your portfolio. Concentrating in one asset makes your results swing with it.`;
  if (category === "Crypto") return "Crypto is the most volatile asset class here. Practice watching big daily moves without reacting to each one.";
  if (category === "Bonds") return "Bond funds usually move less than stocks. They often act as a cushion when other assets fall.";
  if (category === "ETFs") return "An ETF spreads money across many companies at once. Holding it for 30 days counts toward a homework task.";
  return "A single stock depends on one company. Compare its moves with the S&P 500 benchmark in your report.";
}

export function OrderPanel({ sim, session }: { sim: SimulationController; session: SimulationSession }) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const asset = assetOf(session.selected);
  const price = priceAt(session, session.selected);
  const p = portfolioAt(session);
  const held = p.holdings.find((h) => h.symbol === session.selected)?.quantity ?? 0;
  const qty = Number(amount);
  const valid = /^\d*\.?\d{0,6}$/.test(amount) && amount !== "" && qty > 0;
  const ended = session.day >= maxDays(session.config);
  useEffect(() => { setAmount(""); setFeedback(null); setInputError(null); setFailed(false); }, [session.seed, session.selected]);
  useEffect(() => {
    if (session.trades.length === 0) { setAmount(""); setFeedback(null); setInputError(null); setFailed(false); }
  }, [session.trades.length]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    sim.setRunning(false);
    setFeedback(null); setFailed(false);
    if (!valid) { setInputError("Enter a positive number of units with up to six decimal places."); return; }
    setInputError(null);
    if (sim.trade(side, session.selected, qty)) {
      const total = roundMoney(price * qty);
      const after = portfolioAt({ ...session, trades: [...session.trades, { id: "x", day: session.day, symbol: session.selected, side, quantity: qty, price, total }] });
      const pos = after.holdings.find((h) => h.symbol === session.selected)?.value ?? 0;
      setFeedback(`${side === "buy" ? "Bought" : "Sold"} ${units(qty)} ${asset.symbol} for about ${money(total)}. ${lesson(side, asset.category, after.total ? (pos / after.total) * 100 : 0)}`);
      setAmount("");
    } else setFailed(true);
  };

  return (
    <Panel testId="card-order">
      <div role="group" aria-label="Order side" className="grid grid-cols-2 overflow-hidden rounded-lg border border-[#d9dce6]">
        {(["buy", "sell"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={side === s} onClick={() => { setSide(s); setFeedback(null); setFailed(false); }}
            className={`py-2.5 text-[14px] font-semibold ${focusRing} ${side === s ? "bg-[#303452] text-white" : "bg-[#f7f8fb] text-[#303452] hover:bg-white"}`} data-testid={`button-side-${s}`}>
            {s === "buy" ? "Buy" : "Sell"} {asset.symbol}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-3 space-y-3">
        <p className="rounded-lg border border-[#e1e3ea] bg-[#f7f8fb] px-3 py-2 text-[13px] text-[#3d404c]" data-testid="text-order-type">
          <span className="font-semibold">Market order</span> · fills immediately at the current simulated price.
        </p>
        <label className="flex items-center justify-between gap-3 rounded-lg border border-[#d9dce6] bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-[#4164ae]">
          <span className="text-[14px] text-[#202230]">Units</span>
          <input inputMode="decimal" value={amount} onChange={(e) => { setAmount(e.target.value); setInputError(null); setFailed(false); }} placeholder="0.000000"
            aria-invalid={!!inputError} aria-describedby="order-help" className="w-full bg-transparent text-right font-mono text-[14px] outline-none" data-testid="input-units" />
        </label>
        <dl id="order-help" className="space-y-1.5 text-[13px]">
          <div className="flex justify-between"><dt className="text-[#6c707d]">Price per unit</dt><dd>{money(price)}</dd></div>
          <div className="flex justify-between"><dt className="text-[#6c707d]">Approximate {side === "buy" ? "cost" : "proceeds"}</dt><dd className="font-semibold" data-testid="text-approx-cost">{money(valid ? price * qty : 0)}</dd></div>
          <div className="flex justify-between"><dt className="text-[#6c707d]">Units held</dt><dd data-testid="text-units-held">{units(held)}</dd></div>
          <div className="flex justify-between"><dt className="text-[#6c707d]">Available virtual cash</dt><dd className="text-[#1f9a4b]" data-testid="text-available-cash">{money(p.cash)}</dd></div>
        </dl>
        {side === "sell" && held > 0 && (
          <button type="button" onClick={() => setAmount(String(Math.round(held * 1e6) / 1e6))} className={`text-[12px] font-medium text-[#4164ae] underline ${focusRing}`} data-testid="button-sell-all">Fill all held units</button>
        )}
        {(inputError || (failed && sim.error)) && (
          <p role="alert" className="flex gap-2 rounded-lg border border-[#f0c9bf] bg-[#fdf3f0] px-3 py-2 text-[13px] text-[#9a3b26]" data-testid="status-trade-error">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{inputError ?? sim.error}
          </p>
        )}
        <button type="submit" disabled={ended} className={`oui-button w-full rounded-lg bg-[#303452] py-2.5 text-[14px] font-semibold text-white hover:bg-[#3d4266] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`} data-testid="button-submit-order">
          {ended ? "Simulation ended" : `${side === "buy" ? "Buy" : "Sell"} ${asset.symbol}`}
        </button>
      </form>
      {feedback && (
        <p role="status" className="mt-3 flex gap-2 rounded-lg border border-[#cfe3d6] bg-[#f3faf5] px-3 py-2 text-[13px] leading-relaxed text-[#2d5139]" data-testid="status-trade-feedback">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{feedback}
        </p>
      )}
      <p className="mt-3 text-[12px] text-[#6c707d]">Virtual practice only · {assets.length} synthetic assets · not financial advice.</p>
    </Panel>
  );
}
