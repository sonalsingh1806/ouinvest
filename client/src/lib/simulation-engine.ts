export const setupGroups = [
  { key: "capital", label: "Starting Capital", options: [["1000", "$1,000"], ["10000", "$10,000"], ["100000", "$100,000"]] },
  { key: "risk", label: "Risk Profile", options: [["cautious", "Cautious"], ["balanced", "Balanced"], ["aggressive", "Aggressive"]] },
  { key: "duration", label: "Duration", options: [["1month", "1 Month"], ["6months", "6 Months"], ["1year", "1 Year"], ["5years", "5 Years"]] },
  { key: "scenario", label: "Market Scenario", options: [["normal", "Normal"], ["crash", "Crash"], ["bull", "Bull Run"], ["random", "Random"]] },
] as const;
export type SimulationConfig = Record<(typeof setupGroups)[number]["key"], string>;
export const defaultConfig: SimulationConfig = { capital: "100000", risk: "balanced", duration: "1year", scenario: "normal" };
export const assets = [
  { symbol: "AAPL", name: "Apple Inc.", category: "Stocks", base: 185, volatility: .016 },
  { symbol: "DIS", name: "Disney", category: "Stocks", base: 92, volatility: .019 },
  { symbol: "MSFT", name: "Microsoft", category: "Stocks", base: 420, volatility: .014 },
  { symbol: "VOO", name: "Vanguard S&P 500 ETF", category: "ETFs", base: 480, volatility: .009 },
  { symbol: "AGG", name: "iShares Core US Bond ETF", category: "Bonds", base: 99.14, volatility: .003 },
  { symbol: "TLT", name: "iShares 20+ Year Treasury", category: "Bonds", base: 92.3, volatility: .006 },
  { symbol: "US10Y", name: "Treasury 10 Year Fund", category: "Bonds", base: 100, volatility: .002 },
  { symbol: "US2Y", name: "US Treasury 2 Year Fund", category: "Bonds", base: 100, volatility: .0015 },
  { symbol: "BTC", name: "Bitcoin", category: "Crypto", base: 64000, volatility: .032 },
  { symbol: "ETH", name: "Ethereum", category: "Crypto", base: 3200, volatility: .035 },
] as const;
export type AssetSymbol = (typeof assets)[number]["symbol"];
export type AssetCategory = (typeof assets)[number]["category"];
export type Trade = { id: string; day: number; symbol: AssetSymbol; side: "buy" | "sell"; quantity: number; price: number; total: number };
export type SimulationSession = { version: 1; config: SimulationConfig; seed: number; day: number; trades: Trade[]; selected: AssetSymbol; favorites: AssetSymbol[]; achievements: { task: number; day: number }[] };
export type Holding = { symbol: AssetSymbol; quantity: number; costBasis: number; value: number; gain: number; gainPercent: number };
export type Portfolio = { cash: number; invested: number; total: number; gain: number; gainPercent: number; today: number; benchmarkPercent: number; holdings: Holding[] };
export const roundMoney = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const roundUnits = (n: number) => Math.round(n * 1e6) / 1e6;
export const maxDays = (config: SimulationConfig) => ({ "1month": 30, "6months": 180, "1year": 365, "5years": 1825 }[config.duration] ?? 365);
export function validConfig(value: unknown): value is SimulationConfig {
  return !!value && typeof value === "object" && setupGroups.every(g => g.options.some(([v]) => v === (value as SimulationConfig)[g.key]));
}
export function createSession(config: SimulationConfig, seed = Date.now() >>> 0): SimulationSession {
  if (!validConfig(config)) throw new Error("Choose a valid simulation setup.");
  return { version: 1, config: { ...config }, seed, day: 0, trades: [], selected: "BTC", favorites: [], achievements: [] };
}
const curves = new Map<string, number[]>();
function noise(seed: number, day: number, index: number) {
  let n = (seed ^ Math.imul(day + 1, 374761393) ^ Math.imul(index + 1, 668265263)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296 * 2 - 1;
}
/** Deterministic synthetic closing prices, not real market quotes or forecasts. */
export function priceAt(session: SimulationSession, symbol: AssetSymbol, day = session.day): number {
  const index = assets.findIndex(a => a.symbol === symbol);
  if (index < 0) throw new Error("Unknown asset.");
  const asset = assets[index];
  const key = `${session.seed}:${session.config.scenario}:${session.config.risk}:${symbol}`;
  let curve = curves.get(key);
  if (!curve) {
    if (curves.size > 200) curves.clear();
    curve = [asset.base]; curves.set(key, curve);
  }
  const target = Math.max(0, Math.min(maxDays(session.config), Math.floor(day)));
  const risk = session.config.risk === "cautious" ? .7 : session.config.risk === "aggressive" ? 1.4 : 1;
  for (let d = curve.length; d <= target; d++) {
    const shared = noise(session.seed, d, 20);
    const own = noise(session.seed, d, index);
    let drift = .00025;
    if (session.config.scenario === "bull") drift = .0014;
    if (session.config.scenario === "crash") drift = d <= 25 ? -.013 : .00055;
    const shock = session.config.scenario === "random" && d % 37 === 0 ? shared * .075 : 0;
    const change = drift + (shared * .55 + own * .45) * asset.volatility * risk + shock;
    curve.push(Math.max(.01, roundMoney(curve[d - 1] * (1 + change))));
  }
  return curve[target];
}
export function dailyChange(session: SimulationSession, symbol: AssetSymbol) {
  const previous = priceAt(session, symbol, Math.max(0, session.day - 1));
  return (priceAt(session, symbol) / previous - 1) * 100;
}
function portfolioSnapshot(session: SimulationSession, day: number) {
  let cash = Number(session.config.capital);
  const ledger = new Map<AssetSymbol, { quantity: number; cost: number }>();
  for (const t of session.trades.filter(t => t.day <= day)) {
    const h = ledger.get(t.symbol) ?? { quantity: 0, cost: 0 };
    if (t.side === "buy") {
      cash = roundMoney(cash - t.total);
      h.quantity = roundUnits(h.quantity + t.quantity); h.cost += t.total;
    } else {
      cash = roundMoney(cash + t.total);
      h.cost *= Math.max(0, 1 - t.quantity / h.quantity);
      h.quantity = Math.max(0, roundUnits(h.quantity - t.quantity));
    }
    ledger.set(t.symbol, h);
  }
  const holdings: Holding[] = Array.from(ledger).filter(([, h]) => h.quantity > .00000001).map(([symbol, h]) => {
    const value = roundMoney(h.quantity * priceAt(session, symbol, day));
    return { symbol, quantity: h.quantity, costBasis: h.cost, value, gain: value - h.cost, gainPercent: h.cost ? (value / h.cost - 1) * 100 : 0 };
  });
  const invested = roundMoney(holdings.reduce((sum, h) => sum + h.value, 0));
  const total = roundMoney(cash + invested);
  const initial = Number(session.config.capital);
  return { cash, invested, total, gain: roundMoney(total - initial), gainPercent: (total / initial - 1) * 100, holdings };
}
export function portfolioAt(session: SimulationSession, day = session.day): Portfolio {
  const snapshot = portfolioSnapshot(session, day);
  const previous = portfolioSnapshot(session, Math.max(0, day - 1));
  return { ...snapshot, today: roundMoney(snapshot.total - previous.total), benchmarkPercent: (priceAt(session, "VOO", day) / priceAt(session, "VOO", 0) - 1) * 100 };
}
export function executeTrade(session: SimulationSession, side: "buy" | "sell", symbol: AssetSymbol, quantity: number): SimulationSession {
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 1e9) throw new Error("Enter a positive number of units.");
  if (Math.abs(quantity - Math.round(quantity * 1e6) / 1e6) > 1e-10) throw new Error("Use no more than six decimal places.");
  if (session.day >= maxDays(session.config)) throw new Error("This simulation has ended. Restart or create a new simulation to trade.");
  if (session.trades.length >= 2000) throw new Error("The practice trade limit has been reached. Start a new simulation.");
  const p = portfolioAt(session);
  const price = priceAt(session, symbol);
  const total = roundMoney(price * quantity);
  if (total < .01) throw new Error("Trade value must be at least $0.01.");
  if (side === "buy" && total > p.cash) throw new Error("Not enough virtual cash for this purchase.");
  if (side === "sell" && quantity > (p.holdings.find(h => h.symbol === symbol)?.quantity ?? 0) + 1e-10) throw new Error("You cannot sell more units than you hold.");
  return recordAchievements({ ...session, trades: [...session.trades, { id: `${session.seed}-${session.trades.length}-${session.day}`, day: session.day, side, symbol, quantity, price, total }] });
}
export function advanceDays(session: SimulationSession, days: number): SimulationSession {
  if (!Number.isFinite(days)) throw new Error("Choose a valid number of days.");
  const end = Math.min(maxDays(session.config), session.day + Math.max(0, Math.floor(days)));
  let next = session;
  for (let day = session.day + 1; day <= end; day++) next = recordAchievements({ ...next, day });
  return next;
}
/** Rewinding removes later trades; UI must confirm before calling. */
export function rewindTo(session: SimulationSession, day: number): SimulationSession {
  const nextDay = Math.max(0, Math.min(session.day, Math.floor(day)));
  return { ...session, day: nextDay, trades: session.trades.filter(t => t.day <= nextDay), achievements: session.achievements.filter(a => a.day <= nextDay) };
}
function taskCriteria(session: SimulationSession) {
  const p = portfolioAt(session);
  const latestTradeDay = session.trades.at(-1)?.day ?? 0;
  const etfHold = p.holdings.some(h => {
    if (assets.find(a => a.symbol === h.symbol)?.category !== "ETFs") return false;
    // FIFO lots ensure a sold and repurchased ETF does not inherit its old hold period.
    const lots: { day: number; quantity: number }[] = [];
    for (const t of session.trades.filter(t => t.symbol === h.symbol)) {
      if (t.side === "buy") lots.push({ day: t.day, quantity: t.quantity });
      else {
        let remaining = t.quantity;
        for (const lot of lots) { const sold = Math.min(lot.quantity, remaining); lot.quantity -= sold; remaining -= sold; }
      }
    }
    return lots.some(lot => lot.quantity > 1e-8 && session.day - lot.day >= 30);
  });
  const diversity = new Set(p.holdings.map(h => assets.find(a => a.symbol === h.symbol)!.category)).size;
  const dip = p.holdings.some(h => {
    const bought = session.trades.find(t => t.symbol === h.symbol && t.side === "buy")?.day ?? session.day;
    const from = Math.max(bought, session.day - 30);
    let peak = 0;
    for (let d = from; d <= session.day; d++) peak = Math.max(peak, priceAt(session, h.symbol, d));
    return peak > priceAt(session, h.symbol) * 1.05 && !session.trades.some(t => t.side === "sell" && t.day >= from);
  });
  return [
    session.trades.filter(t => t.side === "buy").reduce((sum, t) => sum + t.total, 0) >= 1000,
    session.trades.length > 0 && session.day - latestTradeDay >= 7,
    etfHold, diversity >= 3, dip, session.day >= 90 && p.gainPercent > p.benchmarkPercent,
  ];
}
function recordAchievements(session: SimulationSession) {
  if (session.achievements.length === 6) return session;
  const earned = taskCriteria(session).flatMap((done, task) => done && !session.achievements.some(a => a.task === task) ? [{ task, day: session.day }] : []);
  return earned.length ? { ...session, achievements: [...session.achievements, ...earned] } : session;
}
export function taskProgress(session: SimulationSession) {
  const criteria = taskCriteria(session).map((done, task) => done || session.achievements.some(a => a.task === task));
  const labels = ["Make your first $1,000 investment", "Watch one full market week without trading", "Buy an ETF and hold it for 30 days", "Split your portfolio across 3 asset types", "Hold through a market dip without panic selling", "Beat the S&P 500 over one quarter"];
  const xp = [50, 70, 100, 100, 150, 200];
  return labels.map((title, i) => ({ title, xp: xp[i], completed: criteria[i], locked: i > 0 && !criteria[i - 1] && !criteria[i] }));
}
export function validateSession(value: unknown): SimulationSession {
  const s = value as SimulationSession;
  if (!s || s.version !== 1 || !validConfig(s.config) || !Number.isInteger(s.seed) || s.seed < 0 || s.seed > 4294967295 ||
      !Number.isInteger(s.day) || s.day < 0 || s.day > maxDays(s.config) || !assets.some(a => a.symbol === s.selected) ||
      !Array.isArray(s.favorites) || !s.favorites.every(v => assets.some(a => a.symbol === v)) ||
      !Array.isArray(s.achievements) || s.achievements.length > 6 || !s.achievements.every(a => a && Number.isInteger(a.task) && a.task >= 0 && a.task < 6 && Number.isInteger(a.day) && a.day >= 0 && a.day <= s.day) ||
      !Array.isArray(s.trades) || s.trades.length > 2000) throw new Error("The saved simulation is invalid. It has been kept in storage; start a new simulation to replace it.");
  let replay = createSession(s.config, s.seed);
  for (const t of s.trades) {
    if (!t || !Number.isInteger(t.day) || t.day < replay.day || t.day > s.day || (t.side !== "buy" && t.side !== "sell") ||
        !assets.some(a => a.symbol === t.symbol)) throw new Error("The saved trade history is invalid.");
    replay = advanceDays(replay, t.day - replay.day);
    replay = executeTrade(replay, t.side, t.symbol, t.quantity);
    const expected = replay.trades.at(-1)!;
    if (t.price !== expected.price || t.total !== expected.total || t.id !== expected.id) throw new Error("The saved trade history does not match its generated prices.");
  }
  replay = advanceDays(replay, s.day - replay.day);
  return { ...replay, selected: s.selected, favorites: Array.from(new Set(s.favorites)) };
}
export function simulatedDate(day: number) {
  return new Date(Date.UTC(2026, 0, 1 + day)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
export const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
