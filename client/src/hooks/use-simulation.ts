import { useCallback, useEffect, useRef, useState } from "react";
import { advanceDays, assets, createSession, defaultConfig, executeTrade, maxDays, rewindTo, validConfig, validateSession, type AssetSymbol, type SimulationConfig, type SimulationSession } from "@/lib/simulation-engine";
import { useAuth } from "@/lib/auth";

// Simulations are saved to the learner's account. Changes show immediately and are
// sent to the server shortly after they settle (auto-play changes state every few
// seconds, so saves are batched). Each save names the revision it was based on; if
// another tab or device saved something newer, the newer copy is shown instead.

const LOCAL_KEY = "ouiinvest.simulation.session.v1";
const LEGACY_SETUP_KEY = "ouiinvest.simulation.setup.v1";
const SAVE_DELAY_MS = 600;
const RETRY_DELAY_MS = 5000;

type ServerCopy = { session: SimulationSession | null; revision: number };

// A simulation saved in this browser before accounts existed, if any.
function readBrowserSimulation(): { session: SimulationSession | null; config: SimulationConfig } {
  let config = { ...defaultConfig };
  try {
    const rawConfig = localStorage.getItem(LEGACY_SETUP_KEY);
    if (rawConfig) { const legacy = JSON.parse(rawConfig); if (validConfig(legacy.config)) config = legacy.config; }
  } catch { /* ignore an unreadable old setup */ }
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    const session = raw ? validateSession(JSON.parse(raw)) : null;
    return { session, config: session?.config ?? config };
  } catch {
    return { session: null, config };
  }
}

function clearBrowserSimulation() {
  try {
    localStorage.removeItem(LOCAL_KEY);
    localStorage.removeItem(LEGACY_SETUP_KEY);
  } catch { /* storage unavailable */ }
}

async function fetchServerCopy(): Promise<ServerCopy> {
  const res = await fetch("/api/simulation", { credentials: "include" });
  if (!res.ok) throw new Error("load failed");
  const data = (await res.json()) as ServerCopy;
  return { session: data.session ? validateSession(data.session) : null, revision: data.revision };
}

export function useSimulation() {
  const { user } = useAuth();
  const [isLoaded, setIsLoaded] = useState(false);
  const [initialConfig, setInitialConfig] = useState<SimulationConfig>(defaultConfig);
  const [session, setSession] = useState<SimulationSession | null>(null);
  const current = useRef<SimulationSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunningState] = useState(false);
  const runningRef = useRef(false);
  const timer = useRef<number | null>(null);
  const [speed, setSpeed] = useState(1);

  // Save bookkeeping.
  const revision = useRef(0);
  const dirty = useRef(false);
  const inFlight = useRef(false);
  const saveTimer = useRef<number | null>(null);
  const importedFromBrowser = useRef(false);

  const setRunning = useCallback((next: boolean) => {
    runningRef.current = next;
    if (!next && timer.current !== null) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
    setRunningState(next);
  }, []);

  const show = useCallback((next: SimulationSession | null) => {
    current.current = next;
    setSession(next);
  }, []);

  const saveNow = useCallback(async () => {
    if (saveTimer.current !== null) { window.clearTimeout(saveTimer.current); saveTimer.current = null; }
    if (inFlight.current || !dirty.current || !current.current) return;
    inFlight.current = true;
    dirty.current = false;
    const sent = current.current;
    try {
      const res = await fetch("/api/simulation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ session: sent, baseRevision: revision.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        revision.current = data.revision;
        if (importedFromBrowser.current) { clearBrowserSimulation(); importedFromBrowser.current = false; }
        setError((e) => (e?.startsWith("Your simulation could not be saved") ? null : e));
      } else if (res.status === 409) {
        // Something newer was saved in another tab or on another device: show that copy.
        setRunning(false);
        dirty.current = false;
        revision.current = data.revision;
        try {
          show(data.session ? validateSession(data.session) : null);
        } catch {
          show(null);
        }
        setError("This simulation was updated in another tab or on another device, so you're now seeing the latest version.");
      } else {
        throw new Error(data.message || "save failed");
      }
    } catch {
      dirty.current = true;
      setError("Your simulation could not be saved. We'll keep trying; check your connection.");
      saveTimer.current = window.setTimeout(() => void saveNow(), RETRY_DELAY_MS);
    } finally {
      inFlight.current = false;
      if (dirty.current && saveTimer.current === null) {
        saveTimer.current = window.setTimeout(() => void saveNow(), SAVE_DELAY_MS);
      }
    }
  }, [setRunning, show]);

  const commit = useCallback((next: SimulationSession) => {
    show(next);
    dirty.current = true;
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => void saveNow(), SAVE_DELAY_MS);
    return true;
  }, [saveNow, show]);

  // Load this learner's simulation.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setIsLoaded(false);
    (async () => {
      const local = readBrowserSimulation();
      try {
        const server = await fetchServerCopy();
        if (cancelled) return;
        revision.current = server.revision;
        if (server.session) {
          show(server.session);
          setInitialConfig(server.session.config);
        } else if (local.session) {
          // Move a simulation started before this learner had an account into the account.
          importedFromBrowser.current = true;
          setInitialConfig(local.session.config);
          commit(local.session);
        } else {
          show(null);
          setInitialConfig(local.config);
        }
        setError(null);
      } catch {
        if (cancelled) return;
        setError("Your saved simulation could not be loaded. Please refresh the page.");
      }
      if (!cancelled) setIsLoaded(true);
    })();
    return () => { cancelled = true; };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Send any unsaved change when the tab is hidden or closed.
  useEffect(() => {
    const flush = () => {
      if (!dirty.current || !current.current || inFlight.current) return;
      const body = JSON.stringify({ session: current.current, baseRevision: revision.current });
      if (body.length > 60_000) { void saveNow(); return; } // keepalive requests are size-limited
      dirty.current = false;
      fetch("/api/simulation", { method: "PUT", headers: { "Content-Type": "application/json" }, credentials: "include", body, keepalive: true })
        .then(async (res) => { if (res.ok) revision.current = (await res.json()).revision; else dirty.current = true; })
        .catch(() => { dirty.current = true; });
    };
    const onVisibility = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      flush(); // leaving the Simulation page inside the app
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    };
  }, [saveNow]);

  // When the learner comes back to this tab, pick up anything saved elsewhere meanwhile.
  useEffect(() => {
    const onFocus = async () => {
      if (!isLoaded || runningRef.current || dirty.current || inFlight.current) return;
      try {
        const server = await fetchServerCopy();
        if (server.revision > revision.current && !dirty.current) {
          revision.current = server.revision;
          show(server.session);
        }
      } catch { /* keep showing what we have */ }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [isLoaded, show]);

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
  }, [running, session?.day, speed, advance, !!session]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (session && session.day >= maxDays(session.config)) setRunning(false);
  }, [session?.day, session?.config.duration]); // eslint-disable-line react-hooks/exhaustive-deps

  return { session, isLoaded, initialConfig, error, clearError: () => setError(null), running, setRunning, speed, setSpeed, start, trade, advance, rewind, restart, select, favorite };
}
export type SimulationController = ReturnType<typeof useSimulation>;
