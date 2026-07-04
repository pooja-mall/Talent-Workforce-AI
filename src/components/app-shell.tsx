import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Users, Globe2, Sparkles, Moon, Sun, Activity, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Executive", icon: LayoutDashboard, hint: "KPIs" },
  { to: "/workforce", label: "Workforce", icon: Users, hint: "HR" },
  { to: "/layoffs", label: "Global Layoffs", icon: Globe2, hint: "Market" },
  { to: "/insights", label: "AI Insights", icon: Sparkles, hint: "AI" },
] as const;

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl gradient-primary shadow-glow">
        <Activity className="h-[18px] w-[18px] text-primary-foreground" strokeWidth={2.5} />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success ring-2 ring-sidebar animate-pulse-glow" />
      </div>
      <div className="min-w-0">
        <p className="font-display text-[15px] font-bold tracking-tight text-sidebar-foreground">
          TalentPulse<span className="text-primary-glow"> AI</span>
        </p>
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/50">
          Workforce Intelligence
        </p>
      </div>
    </div>
  );
}

function NavItems({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/40">
        Analytics
      </p>
      {nav.map((item) => {
        const active = pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
              active
                ? "bg-gradient-to-r from-primary/25 via-primary/10 to-transparent text-sidebar-foreground shadow-inset"
                : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
            )}
          >
            {active && (
              <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-r-full gradient-primary" />
            )}
            <item.icon
              className={cn(
                "h-4 w-4 transition-colors",
                active ? "text-primary-glow" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground",
              )}
              strokeWidth={active ? 2.5 : 2}
            />
            <span className="flex-1">{item.label}</span>
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider transition-colors",
                active
                  ? "bg-primary/20 text-primary-glow"
                  : "bg-sidebar-accent/40 text-sidebar-foreground/40",
              )}
            >
              {item.hint}
            </span>
          </Link>
        );
      })}
    </>
  );
}

export function AppShell({
  children,
  title,
  subtitle,
  headerAction,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
}) {
  const { theme, toggle } = useTheme();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen w-full bg-background">
      {/* Background mesh */}
      <div className="pointer-events-none fixed inset-0 gradient-mesh opacity-40" aria-hidden />
      <div className="pointer-events-none fixed inset-0 grid-bg opacity-[0.15] dark:opacity-[0.08]" aria-hidden />

      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 z-30 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center border-b border-sidebar-border px-5">
          <Logo />
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <NavItems pathname={pathname} />
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-primary/5 p-3">
            <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-primary/20 blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                <p className="text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/70">
                  Live tracker
                </p>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-sidebar-foreground/60">
                1,470 employees · 28 companies tracked across 2026 layoff cycles.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="animate-in slide-in-from-left absolute left-0 top-0 flex h-full w-72 flex-col border-r border-sidebar-border bg-sidebar shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
              <Logo />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                className="text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              <NavItems pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            </nav>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-[15px] font-semibold tracking-tight text-foreground md:text-base">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {headerAction}
              <div className="hidden items-center gap-1.5 rounded-full border border-border/70 bg-card/50 px-3 py-1.5 backdrop-blur md:flex">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-success/60" />
                  <span className="relative h-2 w-2 rounded-full bg-success" />
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">Live · Q1 2026</span>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={toggle}
                aria-label="Toggle theme"
                className="border-border/70 bg-card/50 backdrop-blur hover:bg-accent/20"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </header>

        <main className="relative flex-1 px-4 py-6 animate-in fade-in duration-500 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
