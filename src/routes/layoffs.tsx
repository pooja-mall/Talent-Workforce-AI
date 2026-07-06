import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { ChartCard } from "@/components/chart-card";
import { ChartTooltip} from "@/components/ChartToolTip";
import { CHART,SectionTitle,tooltipLabelStyle,tooltipItemStyle} from "@/components/dashboard-primitives";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  layoffs,
  layoffsByCompany,
  layoffsBySector,
  layoffsByCountry,
  layoffsTimeline,
  aiInvestVsCuts,
  rolesMostAffected,
  replacementRoles,
  layoffCategories,
  stockReaction,
  sum,
} from "@/lib/data";
import { Filter, RotateCcw, Sparkles, TrendingDown, TrendingUp, Minus } from "lucide-react";

export const Route = createFileRoute("/layoffs")({
  head: () => ({
    meta: [
      { title: "Global Layoffs — TalentPulse AI" },
      {
        name: "description",
        content: "Tech layoffs 2026: company, sector, country, timeline, AI investment, roles displaced and stock reaction.",
      },
    ],
  }),
  component: LayoffsPage,
});

function LayoffsPage() {
  const sectors = useMemo(() => ["All", ...Array.from(new Set(layoffs.map((l) => l.sector))).sort()], []);
  const regions = useMemo(() => ["All", ...Array.from(new Set(layoffs.map((l) => l.region))).sort()], []);
  const countries = useMemo(() => ["All", ...Array.from(new Set(layoffs.map((l) => l.country))).sort()], []);

  const [sector, setSector] = useState("All");
  const [region, setRegion] = useState("All");
  const [country, setCountry] = useState("All");
  const [aiOnly, setAiOnly] = useState("All");

  const filtered = useMemo(
    () =>
      layoffs.filter(
        (l) =>
          (sector === "All" || l.sector === sector) &&
          (region === "All" || l.region === region) &&
          (country === "All" || l.country === country) &&
          (aiOnly === "All" || (aiOnly === "AI" ? l.ai_cited : !l.ai_cited)),
      ),
    [sector, region, country, aiOnly],
  );

  const reset = () => {
    setSector("All");
    setRegion("All");
    setCountry("All");
    setAiOnly("All");
  };

  const byCompany = useMemo(() => layoffsByCompany(filtered, 12), [filtered]);
  const bySector = useMemo(() => layoffsBySector(filtered), [filtered]);
  const byCountry = useMemo(() => layoffsByCountry(filtered).slice(0, 10), [filtered]);
  const timeline = useMemo(() => layoffsTimeline(filtered), [filtered]);
  const invest = useMemo(() => aiInvestVsCuts(filtered), [filtered]);
  const roles = useMemo(() => rolesMostAffected(filtered), [filtered]);
  const repl = useMemo(() => replacementRoles(filtered), [filtered]);
  const cats = useMemo(() => layoffCategories(filtered), [filtered]);
  const stock = useMemo(() => stockReaction(filtered), [filtered]);

  const totalJobs = sum(filtered.map((l) => l.jobs_cut));
  const aiJobs = sum(filtered.filter((l) => l.ai_cited).map((l) => l.jobs_cut));
  const activeCount = [sector, region, country, aiOnly].filter((v) => v !== "All").length;

  return (
    <AppShell
      title="Global Layoffs 2026"
      subtitle="Company, sector, geography & AI-driven displacement"
    >
      {/* Sticky filters */}
      <div className="sticky top-16 z-10 -mx-4 mb-6 border-y border-border/60 bg-background/70 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Filter className="h-3.5 w-3.5" />
            <span className="uppercase tracking-wider">Filters</span>
            {activeCount > 0 && (
              <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] text-primary">
                {activeCount}
              </span>
            )}
          </div>
          <FilterSelect label="Sector" value={sector} onChange={setSector} options={sectors} width="min-w-[140px]" />
          <FilterSelect label="Region" value={region} onChange={setRegion} options={regions} />
          <FilterSelect label="Country" value={country} onChange={setCountry} options={countries} />
          <FilterSelect
            label="AI relevance"
            value={aiOnly}
            onChange={setAiOnly}
            options={["All", "AI", "NonAI"]}
          />
          {activeCount > 0 && (
            <Button variant="ghost" size="sm" onClick={reset} className="h-8 gap-1 text-xs">
              <RotateCcw className="h-3 w-3" /> Reset
            </Button>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="border-primary/30 bg-primary/5 text-xs">
              {filtered.length} events · {totalJobs.toLocaleString()} jobs
            </Badge>
            <Badge variant="outline" className="border-accent/40 bg-accent/10 text-xs">
              <Sparkles className="mr-1 h-3 w-3" />
              {aiJobs.toLocaleString()} AI-cited
            </Badge>
          </div>
        </div>
      </div>

      <SectionTitle
        eyebrow="Market intelligence"
        title="2026 layoff landscape"
        description="Live from the Global Tech Layoff Tracker"
      />

      <section className="grid gap-4 lg:grid-cols-6">
        <ChartCard title="Layoffs by Company" description="Top 12 in current filter" className="lg:col-span-4">
          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={byCompany} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={130} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="jobs" name="Jobs cut" radius={[0, 8, 8, 0]}>
                {byCompany.map((d, i) => (
                  <Cell key={i} fill={d.ai ? "var(--chart-3)" : "var(--chart-1)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm" style={{ background: "var(--chart-3)" }} /> AI-cited
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm" style={{ background: "var(--chart-1)" }} /> Other
            </span>
          </div>
        </ChartCard>

        <ChartCard title="Layoff Categories" description="By size bucket" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={360}>
            <PieChart>
              <Pie data={cats} dataKey="jobs" nameKey="name" innerRadius={60} outerRadius={110} paddingAngle={3}>
                {cats.map((_, i) => (
                  <Cell key={i} fill={CHART[i % CHART.length]} stroke="var(--card)" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />}
  labelStyle={tooltipLabelStyle}
  itemStyle={tooltipItemStyle}
/>
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Layoffs by Sector" description="Cumulative jobs cut" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bySector} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={140} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="jobs" radius={[0, 8, 8, 0]}>
                {bySector.map((_, i) => (
                  <Cell key={i} fill={CHART[i % CHART.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Layoffs by Country" description="Top 10 geographies" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={byCountry} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={110} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="jobs" fill="var(--chart-2)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Timeline" description="Cuts with AI overlay" className="lg:col-span-6">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={timeline}>
              <defs>
                <linearGradient id="tJobs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="tAi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-3)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--chart-3)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              <Area type="monotone" dataKey="jobs" name="Total cuts" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#tJobs)" />
              <Area type="monotone" dataKey="aiJobs" name="AI-cited" stroke="var(--chart-3)" strokeWidth={2} fill="url(#tAi)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="AI Investment vs Jobs Cut" description="Companies spending on AI while cutting" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={320}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis
                type="number"
                dataKey="investment"
                name="AI Investment"
                unit="B"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                label={{ value: "AI Investment ($B)", position: "insideBottom", offset: -5, style: { fill: "var(--muted-foreground)", fontSize: 10 } }}
              />
              <YAxis
                type="number"
                dataKey="jobs"
                name="Jobs Cut"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <ZAxis type="number" range={[80, 400]} />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ strokeDasharray: "3 3" }}
                formatter={(v: number, n: string) => [n === "jobs" ? v.toLocaleString() : "$" + v + "B", n === "jobs" ? "Jobs cut" : "AI invest"]}
                labelFormatter={() => ""}
                content={({ payload }) => {
                  if (!payload || !payload.length) return null;
                  const d = payload[0].payload as { company: string; investment: number; jobs: number; sector: string };
                  return (
                    <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: 10, fontSize: 12, color: "var(--foreground)" }}>
                      <div className="font-semibold text-foreground">{d.company}</div>
                      <div className="text-[11px] text-muted-foreground">{d.sector}</div>
                      <div className="mt-1 text-xs">AI: ${d.investment}B · Cut: {d.jobs.toLocaleString()}</div>
                    </div>
                  );
                }}
              />
              <Scatter data={invest} fill="var(--chart-3)">
                {invest.map((_, i) => (
                  <Cell key={i} fill={CHART[i % CHART.length]} fillOpacity={0.75} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Stock Market Reaction" description="Same-day price change" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={stock} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={110} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              <Bar dataKey="events" name="Events" fill="var(--chart-2)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {stock.slice(0, 3).map((s) => {
              const Icon = s.avgChange > 0.5 ? TrendingUp : s.avgChange < -0.5 ? TrendingDown : Minus;
              const cls = s.avgChange > 0.5 ? "text-success" : s.avgChange < -0.5 ? "text-destructive" : "text-muted-foreground";
              return (
                <div key={s.name} className="rounded-lg border border-border/50 bg-card/40 px-2 py-1.5">
                  <p className="truncate text-[10px] text-muted-foreground">{s.name}</p>
                  <p className={"flex items-center gap-1 text-xs font-semibold tabular-nums " + cls}>
                    <Icon className="h-3 w-3" />
                    {s.avgChange > 0 ? "+" : ""}
                    {s.avgChange}%
                  </p>
                </div>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard title="Roles Most Affected" description="Aggregated across events" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={roles} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={140} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="jobs" name="Jobs cut" fill="var(--chart-3)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Replacement Roles" description="Where the hiring is shifting" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={repl} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={140} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="mentions" name="Mentions" fill="var(--chart-4)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      {/* Detail table */}
      <div className="mt-8">
        <SectionTitle eyebrow="Detail" title="Layoff events" description="Every row in the current filter" />
        <div className="overflow-hidden rounded-2xl border border-border/60 gradient-card shadow-elegant">
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10 border-b border-border/60 bg-card/95 text-[10px] uppercase tracking-wider text-muted-foreground backdrop-blur">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Company</th>
                  <th className="px-4 py-3 text-left font-semibold">Sector</th>
                  <th className="px-4 py-3 text-left font-semibold">Country</th>
                  <th className="px-4 py-3 text-right font-semibold">Jobs</th>
                  <th className="px-4 py-3 text-right font-semibold">% WF</th>
                  <th className="px-4 py-3 text-right font-semibold">Stock</th>
                  <th className="px-4 py-3 text-left font-semibold">AI</th>
                  <th className="px-4 py-3 text-left font-semibold">Reason</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l, i) => (
                  <tr
                    key={i}
                    className="border-b border-border/30 transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-2.5 font-medium text-foreground">{l.company}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{l.sector}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{l.country}</td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{l.jobs_cut.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">{l.pct_workforce_cut}%</td>
                    <td className={"px-4 py-2.5 text-right tabular-nums font-medium " + (l.stock_change_day_pct > 0 ? "text-success" : l.stock_change_day_pct < 0 ? "text-destructive" : "text-muted-foreground")}>
                      {l.stock_change_day_pct > 0 ? "+" : ""}
                      {l.stock_change_day_pct}%
                    </td>
                    <td className="px-4 py-2.5">
                      {l.ai_cited ? (
                        <Badge className="border-0 bg-gradient-to-r from-primary/20 to-accent/20 text-[10px] font-semibold text-foreground">
                          <Sparkles className="mr-1 h-3 w-3" /> AI
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground/50">—</span>
                      )}
                    </td>
                    <td className="max-w-[300px] truncate px-4 py-2.5 text-xs text-muted-foreground">{l.reason_stated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  width,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  width?: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-muted-foreground md:inline">
        {label}
      </span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={"h-8 border-border/60 bg-card/50 text-xs backdrop-blur " + (width ?? "min-w-[110px]")}>
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o} className="text-xs">
              {o === "NonAI" ? "Non-AI only" : o === "AI" ? "AI-cited only" : o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
