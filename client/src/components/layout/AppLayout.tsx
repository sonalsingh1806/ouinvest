import { type ReactNode, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  Bell,
  BookOpen,
  Home,
  Menu,
  MessageCircle,
  LogOut,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

type NavItem = {
  label: string;
  href: string;
  icon: typeof Home;
};

const mainNav: NavItem[] = [
  { label: "Learn", href: "/learn", icon: BookOpen },
  { label: "Simulation", href: "/simulation", icon: TrendingUp },
];

const utilityNav: NavItem[] = [
  { label: "Get Help", href: "/help", icon: MessageCircle },
];

export function BrandMark() {
  return (
    <img
      src={`${import.meta.env.BASE_URL}ouiinvest-logo.png`}
      alt=""
      width={28}
      height={28}
      className="h-7 w-7 shrink-0 object-contain"
      aria-hidden="true"
    />
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, logout } = useAuth();
  const initials = (user?.name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("") || "?";
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  // Both sections use the same, readable navigation type scale.
  const isLearn = true;
  const navTypography = isLearn
    ? "text-[14px] font-medium leading-[1.4]"
    : "text-[10px] font-medium";

  const filteredNav = useMemo(
    () => mainNav.filter((item) => item.label.toLowerCase().includes(search.toLowerCase())),
    [search],
  );

  const notify = (title: string, description = "This interaction is ready for your next step.") => {
    toast({ title, description });
  };

  const handleNav = (href: string, label: string) => {
    setMobileOpen(false);

    if (href === "/learn" || href === "/simulation") {
      setLocation(href);
    } else {
      notify(label, `${label} is selected. Your view will be ready soon.`);
    }
  };

  const isActiveRoute = (href: string) =>
    location === href || (href !== "/" && location.startsWith(`${href}/`));

  const activeItem = [...mainNav, ...utilityNav].find((n) => isActiveRoute(n.href))?.label || "Learn";

  return (
    <div className="oui-dashboard oui-noise flex min-h-[100dvh]">
      <button
        type="button"
        className="fixed left-4 top-4 z-40 rounded-lg border border-[#d9dce6] bg-white p-2.5 text-[#303452] shadow-sm md:hidden"
        onClick={() => setMobileOpen((value) => !value)}
        aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        data-testid="button-toggle-navigation"
      >
        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-[255px] flex-col border-r border-[#dfe2e9] bg-[#f8f8f8] px-3.5 py-3.5 transition-transform duration-200 md:sticky md:top-0 md:h-[100dvh] md:w-[180px] md:translate-x-0 xl:w-[255px] ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        data-testid="sidebar-navigation"
      >
        <button
          type="button"
          onClick={() => handleNav("/learn", "Learn")}
          className="mb-6 flex items-center gap-2 px-2 text-left"
          data-testid="button-brand"
        >
          <BrandMark />
          <span className={`oui-display font-semibold text-[#2f3345] ${isLearn ? "text-[16px] leading-[1.4] tracking-[-0.02em]" : "text-[13px] tracking-[-0.03em]"}`}>OUIinvest</span>
        </button>

        <label className="relative mb-3 block" htmlFor="dashboard-search">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9aa0ae]" />
          <input
            id="dashboard-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search"
            className={`h-8 w-full rounded-md border border-[#dfe2e9] bg-white pl-8 pr-2 text-[#303452] outline-none placeholder:text-[#a4a8b4] focus:border-[#6d83bd] focus:ring-2 focus:ring-[#d6def1] ${isLearn ? "text-[14px] leading-[1.4]" : "text-[10px]"}`}
            data-testid="input-dashboard-search"
          />
        </label>

        <nav aria-label="Primary navigation" className="space-y-1">
          {filteredNav.map(({ label, href, icon: Icon }) => {
            const selected = isActiveRoute(href);
            return (
              <button
                type="button"
                key={label}
                onClick={() => handleNav(href, label)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left ${navTypography} transition-colors ${
                  selected ? "bg-[#303452] text-white" : "text-[#5b5f6d] hover:bg-[#eceef3] hover:text-[#303452]"
                }`}
                data-testid={`nav-${label.toLowerCase().replaceAll(" ", "-")}`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                {label}
              </button>
            );
          })}
        </nav>

        <nav aria-label="Support navigation" className="mt-auto space-y-1">
          {utilityNav.map(({ label, href, icon: Icon }) => {
            const selected = isActiveRoute(href);
            return (
              <button
                type="button"
                key={label}
                onClick={() => handleNav(href, label)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left ${navTypography} transition-colors ${
                  selected ? "bg-[#e4e6ef] text-[#303452]" : "text-[#6b6e79] hover:bg-[#eceef3] hover:text-[#303452]"
                }`}
                data-testid={`nav-${label.toLowerCase().replaceAll(" ", "-")}`}
              >
                <Icon className="h-3 w-3" strokeWidth={1.8} />
                {label}
              </button>
            )
          })}

          <div className="mt-5 flex items-center gap-2 border-t border-[#e2e4ea] px-1.5 pt-3">
            <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#d98d6b] font-bold text-white ${isLearn ? "text-[11px]" : "text-[9px]"}`} data-testid="avatar-user" aria-hidden="true">{initials}</div>
            <div className="min-w-0" data-testid="text-current-user">
              <p className={`truncate font-semibold text-[#383b48] ${isLearn ? "text-[14px] leading-[1.4]" : "text-[9px]"}`}>{user?.name}</p>
              <p className={`truncate text-[#9296a3] ${isLearn ? "text-[12px] leading-[1.5]" : "text-[8px]"}`}>{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="ml-auto rounded-md p-1.5 text-[#7e8290] hover:bg-[#eceef3] hover:text-[#303452]"
              aria-label="Log out"
              title="Log out"
              data-testid="button-logout"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </nav>
      </aside>

      {mobileOpen && <button type="button" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-20 bg-[#1d2140]/20 md:hidden" aria-label="Close navigation overlay" />}

      <main className="min-w-0 flex-1 flex flex-col">
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#e1e3e9] bg-[#fafafa] px-5 pl-16 md:px-7">
          <p className={`oui-display font-semibold text-[#383b48] ${isLearn ? "text-[14px] leading-[1.4]" : "text-[11px]"}`} data-testid="text-page-title">{activeItem}</p>
          <div className="flex items-center gap-3">
            <div className={`hidden items-center gap-1.5 rounded-[8px] border border-[#e4e5ea] bg-white px-2 py-1 text-[#555866] shadow-[0_1px_2px_rgba(31,35,53,0.04)] sm:flex ${isLearn ? "text-[14px] font-semibold leading-[1.4] tabular-nums" : "text-[10px] font-bold"}`} data-testid="badge-learning-points">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#dff5e7] text-[#2b9d59]">
                <TrendingUp className="h-2.5 w-2.5" strokeWidth={2.5} />
              </span>
              12,450
            </div>
            <button type="button" onClick={() => notify("No new notifications", "You are all caught up.")} className="rounded-md p-1.5 text-[#444858] hover:bg-[#eceef3]" aria-label="Notifications" data-testid="button-notifications">
              <Bell className="h-[17px] w-[17px]" strokeWidth={1.7} />
              <span className="relative -right-2 -top-4 block h-1.5 w-1.5 rounded-full bg-[#de614d]" />
            </button>
          </div>
        </header>

        <div className="oui-scrollbar flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
