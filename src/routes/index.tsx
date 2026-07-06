import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Users,
  TrendingDown,
  DollarSign,
  Briefcase,
  Building2,
  Sparkles,
  Cake,
  CalendarClock,
  Bot,
  ArrowUpRight,
  LayoutDashboard,
  Activity,
  Lightbulb,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { KpiCard } from "@/components/kpi-card";
import { ChartCard } from "@/components/chart-card";
import {
  CHART,
  CHART_MONO,
  tooltipLabelStyle,
  tooltipItemStyle,
  axisTick,
  formatCompact,
  SectionTitle,
} from "@/components/dashboard-primitives";
import {
  byDepartment,
  executiveKpis,
  layoffsBySector,
  layoffsTimeline,
  attritionTrendByTenure,
  generateInsights,
} from "@/lib/data";
import { ChartTooltip } from "@/components/ChartToolTip";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Executive Dashboard — TalentPulse AI" },
      {
        name: "description",
        content:
          "Real-time workforce intelligence: employees, attrition, salary, layoffs, and AI-driven displacement across the market.",
      },
    ],
  }),
  component: ExecutiveDashboard,
});

function ExecutiveDashboard() {
  const k = executiveKpis();
  const dept = byDepartment();
  const trend = attritionTrendByTenure();
  const sectors = layoffsBySector().slice(0, 6);
  const timeline = layoffsTimeline();
  const insights = generateInsights().slice(0, 3);

  return (
    <AppShell
      title="Executive Dashboard"
      subtitle="Cross-workforce & market signal snapshot"
    >
      {/* Hero */}
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 gradient-hero p-6 shadow-elegant md:p-10">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary-glow/40 blur-3xl animate-float" />
          <div className="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-accent/40 blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        </div>
        <div className="relative grid gap-6 md:grid-cols-[1.5fr_auto] md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
              <Sparkles className="h-3 w-3" /> AI-powered intelligence
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white md:text-[42px]">
              Your workforce and the market —<br className="hidden md:inline" />
              <span className="bg-gradient-to-r from-white via-white to-primary-glow bg-clip-text text-transparent">
                in one command center.
              </span>
            </h2>
            <p className="mt-3 max-w-xl text-sm text-white/70 md:text-base">
              {k.total.toLocaleString()} employees analyzed · {k.aiRelated} AI-cited layoff events tracked ·{" "}
              {k.companies} companies monitored across 2026.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/insights"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-primary shadow-lg transition-all hover:shadow-glow"
              >
                View AI insights
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/layoffs"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20"
              >
                Layoffs tracker
              </Link>
            </div>
          </div>
          <div className="hidden gap-3 md:grid">
            {[
              { l: "Records", v: k.total.toLocaleString() },
              { l: "AI events", v: k.aiRelated },
              { l: "Sectors", v: sectors.length },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-md">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">{s.l}</p>
                <p className="mt-0.5 font-display text-2xl font-bold text-white tabular-nums">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KPI grid — 8 KPIs */}
      <SectionTitle
        icon={LayoutDashboard}
        eyebrow="Executive KPIs"
        title="Command center"
        description="Top-line metrics from IBM HR + Global Layoff Tracker 2026"
      />
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Employees" value={k.total.toLocaleString()} sub="Under management" icon={Users} accent="primary" />
        <KpiCard
          label="Attrition Rate"
          value={k.attritionRate.toFixed(1) + "%"}
          sub={`${k.attrited} departed`}
          icon={TrendingDown}
          accent="destructive"
          trend={{ value: k.attritionRate }}
          invertTrend
        />
        <KpiCard
          label="Avg Monthly Salary"
          value={"$" + Math.round(k.avgSalary).toLocaleString()}
          sub={`${"$" + Math.round(k.avgSalaryAnnual / 1000) + "k"} annual`}
          icon={DollarSign}
          accent="success"
        />
        <KpiCard label="Avg Age" value={k.avgAge.toFixed(1)} sub="Years" icon={Cake} accent="accent" />
        <KpiCard
          label="Avg Tenure"
          value={k.avgYears.toFixed(1) + " yrs"}
          sub="At company"
          icon={CalendarClock}
          accent="chart3"
        />
        <KpiCard
          label="Companies w/ Layoffs"
          value={k.companies.toString()}
          sub="Tracked in 2026"
          icon={Building2}
          accent="primary"
        />
        <KpiCard
          label="Total Employees Laid Off"
          value={formatCompact(k.totalLayoffs)}
          sub="2026 YTD"
          icon={Briefcase}
          accent="warning"
        />
        <KpiCard
          label="AI-related Layoffs"
          value={k.aiPct.toFixed(0) + "%"}
          sub={`${formatCompact(k.aiJobsCut)} jobs`}
          icon={Bot}
          accent="accent"
          trend={{ value: k.aiPct }}
          invertTrend
        />
      </section>

      {/* Charts bento */}
      <div className="mt-10">
        <SectionTitle
          icon={Activity}
          eyebrow="Signal grid"
          title="Attrition & market pressure"
          description="Every panel is computed live from the underlying datasets"
        />
        <section className="grid gap-5 lg:grid-cols-6">
          <ChartCard
            title="Global Layoff Trend"
            description="Monthly jobs cut · AI-cited overlay"
            eyebrow="Market"
            className="lg:col-span-4"
          >
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={timeline} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="jobsG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="aiG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" opacity={0.5} vertical={false} />
                <XAxis dataKey="month" tick={axisTick} tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={formatCompact} width={48} />
                <Tooltip
                  content={<ChartTooltip />}
                  labelStyle={tooltipLabelStyle}
                  itemStyle={tooltipItemStyle}
                  cursor={{ stroke: "var(--primary)", strokeOpacity: 0.2, strokeWidth: 1.5 }}
                  formatter={(v: number) => formatCompact(v)}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} iconType="circle" iconSize={8} />
                <Area type="monotone" dataKey="jobs" name="Total jobs cut" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#jobsG)" animationDuration={900} />
                <Area type="monotone" dataKey="aiJobs" name="AI-cited cuts" stroke="var(--chart-2)" strokeWidth={2} fill="url(#aiG)" animationDuration={1100} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Attrition Trend"
            description="Exit rate by tenure bucket"
            eyebrow="Workforce"
            className="lg:col-span-2"
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trend} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" opacity={0.5} vertical={false} />
                <XAxis dataKey="period" tick={axisTick} tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tick={axisTick} tickLine={false} axisLine={false} unit="%" width={40} />
                <Tooltip
                  content={<ChartTooltip />}
                  labelStyle={tooltipLabelStyle}
                  itemStyle={tooltipItemStyle}
                  formatter={(v: number) => v.toFixed(1) + "%"}
                />
                <Line
                  type="monotone"
                  dataKey="attritionRate"
                  name="Attrition"
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "var(--primary)", strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "var(--primary-glow)" }}
                  animationDuration={900}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Department Attrition"
            description="Exit rate ranked by department"
            eyebrow="Workforce"
            className="lg:col-span-3"
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dept} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" opacity={0.5} horizontal={false} />
                <XAxis type="number" tick={axisTick} tickLine={false} axisLine={false} unit="%" />
                <YAxis type="category" dataKey="name" tick={axisTick} tickLine={false} axisLine={false} width={150} />
                <Tooltip
                  content={<ChartTooltip />}
                  labelStyle={tooltipLabelStyle}
                  itemStyle={tooltipItemStyle}
                  cursor={{ fill: "var(--muted)", opacity: 0.25 }}
                  formatter={(v: number) => v.toFixed(1) + "%"}
                />
                <Bar dataKey="attritionRate" name="Attrition %" radius={[0, 6, 6, 0]} animationDuration={900} barSize={18}>
                  {dept.map((_, i) => (
                    <Cell key={i} fill={CHART_MONO[i % CHART_MONO.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Layoffs by Industry"
            description="Top sectors by jobs cut"
            eyebrow="Market"
            className="lg:col-span-3"
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sectors} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" opacity={0.5} horizontal={false} />
                <XAxis type="number" tick={axisTick} tickLine={false} axisLine={false} tickFormatter={formatCompact} />
                <YAxis type="category" dataKey="name" tick={axisTick} tickLine={false} axisLine={false} width={150} />
                <Tooltip
                  content={<ChartTooltip />}
                  labelStyle={tooltipLabelStyle}
                  itemStyle={tooltipItemStyle}
                  cursor={{ fill: "var(--muted)", opacity: 0.25 }}
                  formatter={(v: number) => v.toLocaleString()}
                />
                <Bar dataKey="jobs" name="Jobs cut" radius={[0, 6, 6, 0]} animationDuration={900} barSize={18}>
                  {sectors.map((_, i) => (
                    <Cell key={i} fill={CHART_MONO[i % CHART_MONO.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>
      </div>

      {/* AI Executive Summary */}
      <div className="mt-10">
        <SectionTitle
          icon={Lightbulb}
          eyebrow="AI Executive Summary"
          title="Top signals from your data"
          description="Auto-synthesized from workforce + market datasets"
          actions={
            <Link
              to="/insights"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur transition-colors hover:border-primary/40 hover:text-primary"
            >
              See all {generateInsights().length} <ArrowUpRight className="h-3 w-3" />
            </Link>
          }
        />
        <section className="grid gap-4 md:grid-cols-3">
          {insights.map((i, idx) => (
            <div
              key={idx}
              className="group relative overflow-hidden rounded-2xl border border-border/60 gradient-card p-6 shadow-elegant transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-glow"
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
              <div className="relative">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary shadow-glow">
                    <Sparkles className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <span
                    className={
                      "rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider " +
                      (i.severity === "high"
                        ? "bg-destructive/15 text-destructive"
                        : "bg-warning/15 text-warning")
                    }
                  >
                    {i.severity}
                  </span>
                </div>
                <h4 className="font-display text-[15px] font-semibold leading-snug text-foreground">
                  {i.title}
                </h4>
                <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-muted-foreground">
                  {i.body}
                </p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
