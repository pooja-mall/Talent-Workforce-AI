import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  RadialBar,
  RadialBarChart,
  PolarAngleAxis,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { ChartCard } from "@/components/chart-card";
import { CHART, SectionTitle } from "@/components/dashboard-primitives";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  employees,
  filterEmployees,
  byDepartment,
  byJobRole,
  byGender,
  byEducation,
  byOvertime,
  incomeDistribution,
  jobSatisfactionDist,
  workLifeBalanceDist,
  yearsAtCompanyDist,
  avg,
} from "@/lib/data";
import { ChartTooltip } from "@/components/ChartToolTip";
import { Filter, RotateCcw, Users, TrendingDown, DollarSign, Clock } from "lucide-react";

export const Route = createFileRoute("/workforce")({
  head: () => ({
    meta: [
      { title: "Workforce Analytics — TalentPulse AI" },
      {
        name: "description",
        content: "Deep IBM HR analytics: attrition by department, role, gender, education, overtime, income, satisfaction, WLB, and tenure.",
      },
    ],
  }),
  component: WorkforcePage,
});

const uniques = (fn: (e: (typeof employees)[number]) => string) =>
  ["All", ...Array.from(new Set(employees.map(fn))).sort()];

const EDU_LABEL: Record<number, string> = {
  1: "Below College",
  2: "College",
  3: "Bachelor",
  4: "Master",
  5: "Doctor",
};

function WorkforcePage() {
  const departments = useMemo(() => uniques((e) => e.Department), []);
  const genders = useMemo(() => uniques((e) => e.Gender), []);
  const educations = useMemo(
    () => ["All", ...Array.from(new Set(employees.map((e) => EDU_LABEL[e.Education]))).sort()],
    [],
  );
  const roles = useMemo(() => uniques((e) => e.JobRole), []);
  const travels = useMemo(() => uniques((e) => e.BusinessTravel), []);

  const [dept, setDept] = useState("All");
  const [gender, setGender] = useState("All");
  const [edu, setEdu] = useState("All");
  const [role, setRole] = useState("All");
  const [travel, setTravel] = useState("All");

  const filtered = useMemo(
    () =>
      filterEmployees({
        Department: dept,
        Gender: gender,
        Education: edu,
        JobRole: role,
        BusinessTravel: travel,
      }),
    [dept, gender, edu, role, travel],
  );

  const reset = () => {
    setDept("All");
    setGender("All");
    setEdu("All");
    setRole("All");
    setTravel("All");
  };

  const deptData = useMemo(() => byDepartment(filtered), [filtered]);
  const roleData = useMemo(() => byJobRole(filtered), [filtered]);
  const genderData = useMemo(() => byGender(filtered), [filtered]);
  const eduData = useMemo(() => byEducation(filtered), [filtered]);
  const otData = useMemo(() => byOvertime(filtered), [filtered]);
  const incomeData = useMemo(() => incomeDistribution(filtered), [filtered]);
  const satData = useMemo(() => jobSatisfactionDist(filtered), [filtered]);
  const wlbData = useMemo(() => workLifeBalanceDist(filtered), [filtered]);
  const yearsData = useMemo(() => yearsAtCompanyDist(filtered), [filtered]);

  const attritionRate = filtered.length
    ? ((filtered.filter((e) => e.Attrition).length / filtered.length) * 100).toFixed(1)
    : "0.0";
  const avgSalary = filtered.length ? Math.round(avg(filtered.map((e) => e.MonthlyIncome))) : 0;
  const avgOt = filtered.filter((e) => e.OverTime).length;

  const activeCount = [dept, gender, edu, role, travel].filter((v) => v !== "All").length;

  return (
    <AppShell
      title="Workforce Analytics"
      subtitle="IBM HR — attrition, income, satisfaction & tenure signals"
    >
      {/* Sticky filter bar */}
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
          <FilterSelect label="Department" value={dept} onChange={setDept} options={departments} />
          <FilterSelect label="Gender" value={gender} onChange={setGender} options={genders} />
          <FilterSelect label="Education" value={edu} onChange={setEdu} options={educations} />
          <FilterSelect label="Job Role" value={role} onChange={setRole} options={roles} />
          <FilterSelect label="Travel" value={travel} onChange={setTravel} options={travels} />
          {activeCount > 0 && (
            <Button variant="ghost" size="sm" onClick={reset} className="h-8 gap-1 text-xs">
              <RotateCcw className="h-3 w-3" /> Reset
            </Button>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-1.5 text-[11px]">
            <QuickStat icon={Users} label="In view" value={filtered.length.toLocaleString()} />
            <QuickStat icon={TrendingDown} label="Attrition" value={attritionRate + "%"} accent="destructive" />
            <QuickStat icon={DollarSign} label="Avg $/mo" value={"$" + avgSalary.toLocaleString()} accent="success" />
            <QuickStat icon={Clock} label="Overtime" value={avgOt.toString()} accent="warning" />
          </div>
        </div>
      </div>

      <SectionTitle
        eyebrow="Attrition drivers"
        title="Who is leaving and why"
        description="9 lenses on the same filtered population"
      />

      <section className="grid gap-4 lg:grid-cols-6">
        <ChartCard title="Attrition by Department" description="Exit rate ranked" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={deptData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={130} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="attritionRate" name="Attrition %" radius={[0, 8, 8, 0]}>
                {deptData.map((_, i) => (
                  <Cell key={i} fill={CHART[i % CHART.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Attrition by Job Role" description="Top exit-risk roles" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={roleData.slice(0, 9)} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} horizontal={false} />
              <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
              <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={150} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="attritionRate" name="Attrition %" radius={[0, 8, 8, 0]}>
                {roleData.map((_, i) => (
                  <Cell key={i} fill={CHART[i % CHART.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Attrition by Gender" description="Population split" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={genderData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              <Bar dataKey="employees" name="Employees" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              <Bar dataKey="attrited" name="Attrited" fill="var(--chart-3)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Attrition by Education" description="Education level breakdown" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={eduData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} angle={-15} textAnchor="end" height={60} interval={0} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="attritionRate" name="Attrition %" radius={[8, 8, 0, 0]}>
                {eduData.map((_, i) => (
                  <Cell key={i} fill={CHART[i % CHART.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Overtime vs Attrition" description="Systemic risk indicator" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={otData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              <Bar dataKey="employees" name="Employees" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              <Bar dataKey="attritionRate" name="Attrition %" fill="var(--chart-3)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Income Distribution" description="Buckets in $USD" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={incomeData}>
              <defs>
                <linearGradient id="incomeG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={1} />
                  <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.3 }} />
              <Bar dataKey="count" name="Employees" fill="url(#incomeG)" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Job Satisfaction" description="Levels and their attrition" className="lg:col-span-3">
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={satData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis dataKey="level" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="l" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="r" orientation="right" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              <Bar yAxisId="l" dataKey="employees" name="Employees" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              <Line yAxisId="r" type="monotone" dataKey="attritionRate" name="Attrition %" stroke="var(--chart-3)" strokeWidth={3} dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Work-Life Balance" description="Self-rated by employees" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <RadialBarChart innerRadius="30%" outerRadius="90%" data={wlbData} startAngle={90} endAngle={-270}>
              <PolarAngleAxis type="number" domain={[0, Math.max(...wlbData.map((w) => w.employees))]} tick={false} />
              <RadialBar background dataKey="employees" cornerRadius={8}>
                {wlbData.map((_, i) => (
                  <Cell key={i} fill={CHART[i % CHART.length]} />
                ))}
              </RadialBar>
              <Legend
                iconSize={8}
                layout="vertical"
                verticalAlign="middle"
                align="right"
                wrapperStyle={{ fontSize: 11 }}
                payload={wlbData.map((w, i) => ({ value: `${w.level} (${w.employees})`, type: "circle", color: CHART[i % CHART.length] }))}
              />
              <Tooltip content={<ChartTooltip />} />
            </RadialBarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Years at Company" description="Tenure buckets" className="lg:col-span-4">
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={yearsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="l" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="r" orientation="right" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              <Bar yAxisId="l" dataKey="employees" name="Employees" fill="var(--chart-2)" radius={[8, 8, 0, 0]} />
              <Line yAxisId="r" type="monotone" dataKey="attritionRate" name="Attrition %" stroke="var(--chart-3)" strokeWidth={3} dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
    </AppShell>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-muted-foreground md:inline">
        {label}
      </span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-8 w-auto min-w-[110px] border-border/60 bg-card/50 text-xs backdrop-blur">
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o} className="text-xs">
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function QuickStat({
  icon: Icon,
  label,
  value,
  accent = "primary",
}: {
  icon: typeof Users;
  label: string;
  value: string;
  accent?: "primary" | "success" | "warning" | "destructive";
}) {
  const c = {
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
  }[accent];
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-card/50 px-2.5 py-1 backdrop-blur">
      <Icon className={"h-3 w-3 " + c} />
      <span className="text-muted-foreground">{label}</span>
      <span className={"font-semibold tabular-nums " + c}>{value}</span>
    </div>
  );
}
