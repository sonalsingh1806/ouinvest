import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceDays, assets, createSession, dailyChange, defaultConfig, executeTrade, maxDays, portfolioAt, priceAt, rewindTo, taskProgress, validateSession } from "./simulation-engine";

test("setup balance, price reproducibility and distinct scenarios/risk profiles", () => {
  const s = createSession(defaultConfig, 42);
  assert.equal(portfolioAt(s).total, 100000);
  assert.equal(portfolioAt(s).cash, 100000);
  assert.equal(portfolioAt(s).holdings.length, 0);
  assert.equal(dailyChange(s, "BTC"), 0);
  assert.equal(priceAt(s, "BTC", 200), priceAt(createSession(defaultConfig, 42), "BTC", 200));
  const crash = createSession({ ...defaultConfig, scenario: "crash" }, 42);
  const bull = createSession({ ...defaultConfig, scenario: "bull" }, 42);
  assert.ok(priceAt(crash, "VOO", 25) < priceAt(bull, "VOO", 25));
  assert.notEqual(priceAt(s, "BTC", 200), priceAt(createSession({ ...defaultConfig, risk: "aggressive" }, 42), "BTC", 200));
  for (const scenario of ["normal", "crash", "bull", "random"]) {
    const session = createSession({ ...defaultConfig, scenario, duration: "5years" }, 2026);
    for (const a of assets) assert.ok(Number.isFinite(priceAt(session, a.symbol, 1825)) && priceAt(session, a.symbol, 1825) > 0);
  }
});
test("buy and sell fractional units conserve cash and total at same price", () => {
  let s = createSession(defaultConfig, 42);
  s = executeTrade(s, "buy", "BTC", .015625);
  assert.equal(portfolioAt(s).cash, 99000);
  assert.equal(portfolioAt(s).total, 100000);
  assert.equal(portfolioAt(s).holdings[0].quantity, .015625);
  s = executeTrade(s, "sell", "BTC", .015625);
  assert.equal(portfolioAt(s).cash, 100000);
  assert.equal(portfolioAt(s).holdings.length, 0);
  assert.equal(s.trades.length, 2);
});
test("trade errors never mutate prior state", () => {
  const s = createSession({ ...defaultConfig, capital: "1000" }, 42);
  for (const q of [0, -1, NaN, Infinity, .0000001]) assert.throws(() => executeTrade(s, "buy", "BTC", q));
  assert.throws(() => executeTrade(s, "buy", "BTC", 1), /cash/);
  assert.throws(() => executeTrade(s, "sell", "AAPL", 1), /hold/);
  assert.equal(s.trades.length, 0);
});
test("fractional sale arithmetic leaves exact sell-all quantities", () => {
  let s = executeTrade(createSession(defaultConfig, 42), "buy", "VOO", .3);
  s = executeTrade(s, "sell", "VOO", .1);
  assert.equal(portfolioAt(s).holdings[0].quantity, .2);
  s = executeTrade(s, "sell", "VOO", .2);
  assert.equal(portfolioAt(s).holdings.length, 0);
});
test("returns and daily gains include realized sale gains", () => {
  let s = executeTrade(createSession(defaultConfig, 42), "buy", "AAPL", 10);
  s = advanceDays(s, 7);
  const previous = portfolioAt(s, 6).total;
  const total = portfolioAt(s).total;
  assert.equal(portfolioAt(s).today, Math.round((total - previous) * 100) / 100);
  s = executeTrade(s, "sell", "AAPL", 10);
  assert.equal(portfolioAt(s).total, total);
  assert.equal(portfolioAt(s).holdings.length, 0);
  assert.equal(portfolioAt(s).today, Math.round((total - previous) * 100) / 100);
});
test("timeline clamps at duration and stops trading after end", () => {
  const s = createSession({ ...defaultConfig, duration: "1month" }, 42);
  const ended = advanceDays(s, 9999);
  assert.equal(ended.day, 30);
  assert.equal(maxDays(s.config), 30);
  assert.throws(() => executeTrade(ended, "buy", "VOO", 1), /ended/);
});
test("rewind removes future trades, restores holdings and can accept new trades", () => {
  let s = executeTrade(createSession(defaultConfig, 42), "buy", "AAPL", 2);
  s = advanceDays(s, 10);
  s = executeTrade(s, "buy", "BTC", .001);
  const rewound = rewindTo(s, 5);
  assert.equal(rewound.day, 5);
  assert.equal(rewound.trades.length, 1);
  assert.equal(portfolioAt(rewound).holdings.length, 1);
  assert.deepEqual(validateSession(executeTrade(rewound, "buy", "VOO", 1)).trades.at(-1)?.symbol, "VOO");
});
test("JSON reload validates saved balance against the trade ledger", () => {
  let s = executeTrade(createSession(defaultConfig, 42), "buy", "VOO", 4);
  s = advanceDays(s, 8);
  s = executeTrade(s, "sell", "VOO", 1);
  assert.deepEqual(validateSession(JSON.parse(JSON.stringify(s))), s);
  assert.throws(() => validateSession({ ...s, day: -1 }));
  assert.throws(() => validateSession({ ...s, config: { ...s.config, capital: "bogus" } }));
  assert.throws(() => validateSession({ ...s, trades: s.trades.map(t => ({ ...t, total: 0 })) }));
  assert.throws(() => validateSession({ ...s, selected: "BAD" }));
});
test("homework follows actual trades and FIFO ETF holding periods", () => {
  let s = executeTrade(createSession(defaultConfig, 42), "buy", "VOO", 3);
  assert.equal(taskProgress(s)[0].completed, true);
  assert.equal(taskProgress(s)[1].completed, false);
  s = advanceDays(s, 7);
  assert.equal(taskProgress(s)[1].completed, true);
  s = advanceDays(s, 23);
  assert.equal(taskProgress(s)[2].completed, true);
  s = executeTrade(s, "sell", "VOO", 3);
  s = executeTrade(s, "buy", "VOO", 3);
  assert.equal(taskProgress(s)[2].completed, true);
  assert.equal(taskProgress(rewindTo(s, 10))[2].completed, false);
  s = executeTrade(s, "buy", "AAPL", 1);
  s = executeTrade(s, "buy", "AGG", 1);
  assert.equal(taskProgress(s)[3].completed, true);
});
