import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { generateInsights, executiveKpis } from "@/lib/data";
import {
  AlertTriangle,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  Clock,
  User,
  Bot,
  Activity,
  Shield,
  Map,
  CheckCircle2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionTitle } from "@/components/dashboard-primitives";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "AI Executive Insights — TalentPulse AI" },
      {
        name: "description",
        content: "AI-generated executive recommendations synthesized from workforce and market data with prescribed actions.",
      },
    ],
  }),
  component: InsightsPage,
});

const iconMap: Record<string, LucideIcon> = {
  target: Target,
  clock: Clock,
  user: User,
  sparkles: Sparkles,
  trending: TrendingUp,
  activity: Activity,
  shield: Shield,
  map: Map,
  bot: Bot,
};

const severityBadge = {
  high: "border-destructive/40 bg-destructive/10 text-destructive",
  medium: "border-warning/40 bg-warning/10 text-warning",
  low: "border-success/40 bg-success/10 text-success",
};

const severityLabel = { high: "High priority", medium: "Monitor", low: "Info" };

function InsightsPage() {
  const insights = generateInsights();
  const k = executiveKpis();
  const highCount = insights.filter((i) => i.severity === "high").length;
  const medCount = insights.filter((i) => i.severity === "medium").length;

  return (
    <AppShell
      title="AI Executive Insights"
      subtitle="Synthesized recommendations across workforce & market signal"
    >
      {/* Hero summary */}
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-primary/20 gradient-hero p-6 shadow-elegant md:p-10">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <div className="absolute -left-10 top-10 h-64 w-64 rounded-full bg-primary-glow/30 blur-3xl animate-float" />
          <div className="absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-accent/30 blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        </div>
        <div className="relative grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-md md:h-16 md:w-16">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
              AI executive summary
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-white md:text-3xl">
              {insights.length} strategic signals detected
              <br className="hidden md:inline" />
              <span className="bg-gradient-to-r from-white to-primary-glow bg-clip-text text-transparent">
                across your workforce and the market.
              </span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-white/70">
              Recommendations generated from {k.total.toLocaleString()} employee records and{" "}
              {k.companies} tracked layoff events. Each includes a suggested action for your next
              executive review.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                <AlertTriangle className="h-3.5 w-3.5" /> {highCount} high priority
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                <TrendingUp className="h-3.5 w-3.5" /> {medCount} monitor
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                <CheckCircle2 className="h-3.5 w-3.5" /> Actionable
              </span>
            </div>
          </div>
        </div>
      </section>

      <SectionTitle
        eyebrow="Insight cards"
        title="What to do next"
        description="Every card ties back to a metric you can drill into"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {insights.map((ins, i) => {
          const Icon = iconMap[ins.icon] ?? Sparkles;
          return (
            <article
              key={i}
              className="group relative overflow-hidden rounded-2xl border border-border/60 gradient-card p-5 shadow-elegant transition-all duration-300 hover:-translate-y-1 hover:border-primary/30"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl transition-opacity duration-500 group-hover:opacity-80" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

              <div className="relative">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl gradient-primary shadow-glow ring-1 ring-primary/30">
                    <Icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={
                        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider " +
                        severityBadge[ins.severity]
                      }
                    >
                      {severityLabel[ins.severity]}
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/60">
                      Insight {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                </div>

                <h3 className="font-display text-[17px] font-semibold leading-snug text-foreground">
                  {ins.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ins.body}</p>

                {ins.metrics && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ins.metrics.map((m, mi) => (
                      <span
                        key={mi}
                        className="rounded-md border border-border/60 bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/15">
                    <ArrowRight className="h-3 w-3 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                      Recommended action
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-foreground">{ins.action}</p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
