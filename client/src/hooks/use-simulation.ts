import { useCallback, useEffect, useRef, useState } from "react";
import { advanceDays, assets, createSession, defaultConfig, executeTrade, maxDays, rewindTo, validConfig, validateSession, type AssetSymbol, type SimulationConfig, type SimulationSession } from "@/lib/simulation-engine";

const KEY = "ouiinvest.simulation.session.v1";
const LEGACY_KEY = "ouiinvest.simulation.setup.v1";
function loadInitial() {
  let config = { ...defaultConfig };
  try {
    const rawConfig = localStorage.getItem(LEGACY_KEY);
    if (rawConfig) { const legacy = JSON.parse(rawConfig); if (validConfig(legacy.config)) config = legacy.config; }
  } catch { /* A valid saved session takes priority over an unreadable old setup. */ }
  try {
    const raw = localStorage.getItem(KEY);
    const session = raw ? validateSession(JSON.parse(raw)) : null;
    return { session, config: session?.config ?? config, error: null as string | null };
  } catch (e) {
    return { session: null, config, error: e instanceof Error ? e.message : "Browser storage could not be read." };
  }
}
export function useSimulation() {
  const [initial] = useState(loadInitial);
  const [session, setSession] = useState<SimulationSession | null>(initial.session);
  const current = useRef(session);
  const [error, setError] = useState<string | null>(initial.error);
  const [running, setRunningState] = useState(false);
  const runningRef = useRef(false);
  const timer = useRef<number | null>(null);
  const setRunning = useCallback((next: boolean) => {
    runningRef.current = next;
    if (!next && timer.current !== null) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
    setRunningState(next);
  }, []);
  const [speed, setSpeed] = useState(1);
  const commit = useCallback((next: SimulationSession) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      current.current = next;
      setSession(next);
      setError(null);
      return true;
    } catch {
      setRunning(false);
      setError("Unable to save in browser storage. Your previous simulation is unchanged. Enable storage or free space before continuing.");
      return false;
    }
  }, [setRunning]);
  const start = useCallback((config: SimulationConfig) => {
    setRunning(false);
    return commit(createSession(config));
  }, [commit, setRunning]);
  const trade = useCallback((side: "buy" | "sell", symbol: AssetSymbol, quantity: number) => {
    if (!current.current) return false;
    try { return commit(executeTrade(current.current, side, symbol, quantity)); }
    catch (e) { setError(e instanceof Error ? e.message : "Trade failed."); return false; }
  }, [commit]);
  const advance = useCallback((days: number) => {
    if (current.current) commit(advanceDays(current.current, days));
  }, [commit]);
  const rewind = (day: number) => {
    setRunning(false);
    if (current.current) commit(rewindTo(current.current, day));
  };
  const restart = () => {
    setRunning(false);
    if (current.current) commit(createSession(current.current.config, current.current.seed));
  };
  const select = (symbol: AssetSymbol) => {
    if (current.current && assets.some(a => a.symbol === symbol)) commit({ ...current.current, selected: symbol });
  };
  const favorite = (symbol: AssetSymbol) => {
    if (!current.current) return;
    const s = current.current;
    commit({ ...s, favorites: s.favorites.includes(symbol) ? s.favorites.filter(v => v !== symbol) : [...s.favorites, symbol] });
  };
  useEffect(() => {
    if (!running || !session || session.day >= maxDays(session.config)) return;
    const interval = window.setInterval(() => { if (runningRef.current) advance(speed); }, 1800);
    timer.current = interval;
    return () => {
      window.clearInterval(interval);
      if (timer.current === interval) timer.current = null;
    };
  }, [running, session?.day, speed, advance, !!session]);
  useEffect(() => {
    if (session && session.day >= maxDays(session.config)) setRunning(false);
  }, [session?.day, session?.config.duration]);
  // Another tab's saved changes replace this tab's view before it can write stale data.
  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (event.key !== KEY) return;
      setRunning(false);
      try {
        const next = event.newValue ? validateSession(JSON.parse(event.newValue)) : null;
        current.current = next; setSession(next); setError(null);
      } catch { setError("Another tab saved an unreadable simulation. Reload before continuing."); }
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, []);
  return { session, initialConfig: initial.config, error, clearError: () => setError(null), running, setRunning, speed, setSpeed, start, trade, advance, rewind, restart, select, favorite };
}
export type SimulationController = ReturnType<typeof useSimulation>;
