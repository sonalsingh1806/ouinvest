import { useState } from "react";
import { AlertTriangle, Filter, Loader2, Plus, Search, Star, X } from "lucide-react";
import { useSimulation } from "@/hooks/use-simulation";
import type { AssetCategory, SimulationSession } from "@/lib/simulation-engine";
import { SetupCard } from "@/components/simulation/SetupCard";
import { PriceChart } from "@/components/simulation/PriceChart";
import { Timeline } from "@/components/simulation/Timeline";
import { OrderPanel } from "@/components/simulation/OrderPanel";
import { HoldingsCard, MarketCard, PortfolioCard, TasksCard, categories, type Filters } from "@/components/simulation/LeftPanels";
import { HistoryCard, ReportCard } from "@/components/simulation/HistoryReport";
import { Panel, focusRing } from "@/components/simulation/shared";

const tabs = ["Overview", "Trade", "History", "Report"] as const;
type Tab = (typeof tabs)[number];

function weeklyPrompt(s: SimulationSession) {
  const week = Math.floor(s.day / 7) + 1;
  const scenario: Record<string, string> = {
    normal: "Markets drift slowly here. Notice how little most days matter on their own.",
    crash: s.day <= 25 ? "Prices are falling sharply early on. Practice deciding in advance what you would do, before reacting." : "The early crash has passed. Compare who recovered faster: diversified or concentrated positions.",
    bull: "Prices are rising broadly. Check whether you are taking more risk just because everything looks good.",
    random: "Sudden shocks can arrive without warning. Keep a cash cushion and observe how each asset class reacts.",
  };
  const risk: Record<string, string> = { cautious: "As a cautious investor, try including a bond fund.", balanced: "As a balanced investor, aim to hold at least two asset types.", aggressive: "As an aggressive investor, set yourself a limit for how much one asset may hold." };
  return { week, text: `${scenario[s.config.scenario] ?? ""} ${risk[s.config.risk] ?? ""}` };
}

export function Simulation() {
  const sim = useSimulation();
  // null until the learner picks: show setup only when they have no saved simulation.
  const [setupChoice, setSetup] = useState<boolean | null>(null);
  const setup = setupChoice ?? !sim.session;
  const [tab, setTab] = useState<Tab>("Overview");
  const [filters, setFilters] = useState<Filters>({ query: "", category: "All", favoritesOnly: false });
  const [filterOpen, setFilterOpen] = useState(false);
  const session = sim.session;
  const setCategory = (category: AssetCategory | "All") => setFilters((f) => ({ ...f, category }));

  const errorBanner = sim.error && (
    <div role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-[#f0c9bf] bg-[#fdf3f0] px-3 py-2.5 text-[13px] text-[#9a3b26]" data-testid="status-simulation-error">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span className="flex-1">{sim.error}</span>
      <button type="button" onClick={sim.clearError} aria-label="Dismiss error" className={`rounded p-0.5 ${focusRing}`} data-testid="button-dismiss-error"><X className="h-4 w-4" /></button>
    </div>
  );

  if (!sim.isLoaded) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4" aria-busy="true">
        {errorBanner}
        {!sim.error && <Loader2 className="h-6 w-6 animate-spin text-[#4164ae]" aria-label="Loading your simulation" />}
      </div>
    );
  }

  if (setup || !session) {
    return (
      <div className="mx-auto max-w-[1140px] px-4 py-5 sm:px-6 lg:px-7">
        {errorBanner}
        <SetupCard sim={sim} onDone={(started) => {
          setSetup(false);
          if (started) { setFilters({ query: "", category: "All", favoritesOnly: false }); setTab("Overview"); }
        }} />
      </div>
    );
  }

  const prompt = weeklyPrompt(session);
  const filterCount = (filters.category !== "All" ? 1 : 0) + (filters.favoritesOnly ? 1 : 0);
  const left = (
    <>
      {tab === "Overview" && <PortfolioCard session={session} />}
      <MarketCard sim={sim} session={session} filters={filters} setCategory={setCategory} />
      {tab === "Overview" && <><HoldingsCard sim={sim} session={session} /><TasksCard session={session} /></>}
    </>
  );
  const right = (
    <>
      <PriceChart sim={sim} session={session} />
      <Timeline sim={sim} session={session} onReset={() => setFilters({ query: "", category: "All", favoritesOnly: false })} />
      <OrderPanel sim={sim} session={session} />
      {tab === "Overview" && (
        <Panel testId="card-new-simulation" className="flex flex-col items-center justify-center py-10 text-center">
          <p className="oui-display text-[17px] font-semibold text-[#202230]">Start a new simulation?</p>
          <p className="mt-1 max-w-[320px] text-[13px] text-[#5d616e]">Choose a new setup. Your current one stays saved until you confirm Start.</p>
          <button type="button" onClick={() => { sim.setRunning(false); setSetup(true); }} className={`oui-button mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#303452] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#3d4266] ${focusRing}`} data-testid="button-new-simulation">
            <Plus className="h-4 w-4" />New simulation
          </button>
        </Panel>
      )}
    </>
  );

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-5 text-[14px] sm:px-6 lg:px-7">
      {errorBanner}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#eef1f8] px-3 py-2 text-[12px] text-[#4a5670]" data-testid="text-practice-disclaimer">
        <span><strong>Practice mode:</strong> virtual cash, synthetic prices, no real funds. Not live data, not financial advice.</span>
        <span>Week {prompt.week}</span>
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Simulation views" className="inline-flex w-fit rounded-lg bg-[#eceef4] p-1">
          {tabs.map((t) => (
            <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`rounded-md px-3.5 py-1.5 text-[14px] font-medium ${focusRing} ${tab === t ? "bg-[#303452] text-white shadow-sm" : "text-[#5d616e] hover:text-[#202230]"}`} data-testid={`tab-${t.toLowerCase()}`}>{t}</button>
          ))}
        </div>
        {tab !== "Report" && (
          <div className="relative flex gap-2">
            <label className="relative flex-1 lg:w-[260px]">
              <span className="sr-only">Search {tab === "History" ? "trade history" : "assets"}</span>
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa0ae]" />
              <input value={filters.query} onChange={(e) => setFilters({ ...filters, query: e.target.value })} placeholder={tab === "History" ? "Search trades" : "Search assets"}
                className="h-9 w-full rounded-lg border border-[#d9dce6] bg-white pl-8 pr-2 text-[14px] outline-none focus:ring-2 focus:ring-[#4164ae]" data-testid="input-simulation-search" />
            </label>
            <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen(!filterOpen)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d9dce6] bg-white px-3 text-[14px] text-[#303452] hover:bg-[#f0f1f7] ${focusRing}`} data-testid="button-filter">
              <Filter className="h-4 w-4" />Filter{filterCount > 0 && ` (${filterCount})`}
            </button>
            {filterOpen && (
              <div className="absolute right-0 top-11 z-20 w-[260px] rounded-xl border border-[#d9dce6] bg-[#fbfbfd] p-3 shadow-lg" data-testid="panel-filter">
                <label className="flex items-center gap-2 text-[14px]">
                  <input type="checkbox" checked={filters.favoritesOnly} onChange={(e) => setFilters({ ...filters, favoritesOnly: e.target.checked })} className="accent-[#303452]" data-testid="checkbox-favorites-only" />
                  <Star className="h-4 w-4 text-[#f2b51d]" />Favorites only
                </label>
                <p className="mb-1.5 mt-3 text-[12px] font-semibold text-[#5d616e]">Category</p>
                <div className="flex flex-wrap gap-1.5">
                  {(["All", ...categories] as const).map((c) => (
                    <button key={c} type="button" aria-pressed={filters.category === c} onClick={() => setCategory(c)}
                      className={`rounded-full border px-2.5 py-1 text-[12px] ${focusRing} ${filters.category === c ? "border-[#303452] bg-[#303452] text-white" : "border-[#d9dce6]"}`} data-testid={`filter-category-${c}`}>{c}</button>
                  ))}
                </div>
                <div className="mt-3 flex justify-between">
                  <button type="button" onClick={() => setFilters({ ...filters, category: "All", favoritesOnly: false })} className={`text-[12px] text-[#4164ae] underline ${focusRing}`} data-testid="button-clear-filters">Clear</button>
                  <button type="button" onClick={() => setFilterOpen(false)} className={`rounded-md bg-[#303452] px-3 py-1 text-[12px] text-white ${focusRing}`} data-testid="button-close-filter">Done</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {(tab === "Overview" || tab === "Trade") && (
        <p className="mb-4 rounded-lg border border-[#e1e3ea] bg-[#fbfbfd] px-3 py-2 text-[13px] text-[#3d404c]" data-testid="text-weekly-prompt">
          <span className="font-semibold">Week {prompt.week} practice:</span> {prompt.text}
        </p>
      )}

      {tab === "History" ? <HistoryCard session={session} filters={filters} /> : tab === "Report" ? <ReportCard session={session} /> : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className={`space-y-4 ${tab === "Trade" ? "order-2 lg:order-1" : ""}`}>{left}</div>
          <div className={`space-y-4 ${tab === "Trade" ? "order-1 lg:order-2" : ""}`}>{right}</div>
        </div>
      )}
    </div>
  );
}
