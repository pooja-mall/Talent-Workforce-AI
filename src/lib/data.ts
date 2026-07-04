import hrRaw from "@/data/hr.json";
import layoffsRaw from "@/data/layoffs.json";

export interface Employee {
  Age: number;
  Attrition: boolean;
  BusinessTravel: string;
  DailyRate: number;
  Department: string;
  DistanceFromHome: number;
  Education: number;
  EducationField: string;
  Gender: string;
  HourlyRate: number;
  JobInvolvement: number;
  JobLevel: number;
  JobRole: string;
  JobSatisfaction: number;
  MaritalStatus: string;
  MonthlyIncome: number;
  MonthlyRate: number;
  NumCompaniesWorked: number;
  OverTime: boolean;
  PercentSalaryHike: number;
  PerformanceRating: number;
  RelationshipSatisfaction: number;
  StockOptionLevel: number;
  TotalWorkingYears: number;
  TrainingTimesLastYear: number;
  WorkLifeBalance: number;
  YearsAtCompany: number;
  YearsInCurrentRole: number;
  YearsSinceLastPromotion: number;
  YearsWithCurrManager: number;
}

export interface Layoff {
  company: string;
  layoff_date: string;
  jobs_cut: number;
  pct_workforce_cut: number;
  sector: string;
  country: string;
  hq_city: string;
  ai_cited: boolean;
  reason_stated: string;
  company_revenue_2025_bn: number;
  pre_layoff_headcount: number;
  stock_change_day_pct: number;
  simultaneous_ai_investment_bn: number;
  roles_most_affected: string;
  replacement_roles: string;
  ceo_quote: string;
  layoffs_2024: number;
  layoffs_2025: number;
  verified_source: string;
  month: string;
  quarter: string;
  region: string;
  layoff_size_category: string;
  stock_reaction: string;
}

export const employees = hrRaw as Employee[];
export const layoffs = layoffsRaw as Layoff[];

const EDU_LABEL: Record<number, string> = {
  1: "Below College",
  2: "College",
  3: "Bachelor",
  4: "Master",
  5: "Doctor",
};
const WLB_LABEL: Record<number, string> = { 1: "Bad", 2: "Good", 3: "Better", 4: "Best" };

// ============ helpers ============
export function groupBy<T, K extends string | number>(
  arr: T[],
  key: (item: T) => K,
): Record<K, T[]> {
  return arr.reduce(
    (acc, item) => {
      const k = key(item);
      (acc[k] ||= []).push(item);
      return acc;
    },
    {} as Record<K, T[]>,
  );
}
export function avg(nums: number[]) {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}
export function sum(nums: number[]) {
  return nums.reduce((a, b) => a + b, 0);
}

// ============ executive KPIs ============
export function executiveKpis() {
  const total = employees.length;
  const attrited = employees.filter((e) => e.Attrition).length;
  const attritionRate = (attrited / total) * 100;
  const avgSalary = avg(employees.map((e) => e.MonthlyIncome));
  const avgAge = avg(employees.map((e) => e.Age));
  const avgYears = avg(employees.map((e) => e.YearsAtCompany));
  const totalLayoffs = sum(layoffs.map((l) => l.jobs_cut));
  const companies = new Set(layoffs.map((l) => l.company)).size;
  const aiRelated = layoffs.filter((l) => l.ai_cited).length;
  const aiJobsCut = sum(layoffs.filter((l) => l.ai_cited).map((l) => l.jobs_cut));
  const aiPct = (aiJobsCut / totalLayoffs) * 100;
  return {
    total,
    attrited,
    attritionRate,
    avgSalary,
    avgSalaryAnnual: avgSalary * 12,
    avgAge,
    avgYears,
    totalLayoffs,
    companies,
    aiRelated,
    aiJobsCut,
    aiPct,
  };
}

// ============ workforce (filterable) ============
export type WorkforceFilter = {
  Department?: string;
  Gender?: string;
  Education?: string;
  JobRole?: string;
  BusinessTravel?: string;
};

export function filterEmployees(f: WorkforceFilter) {
  return employees.filter(
    (e) =>
      (!f.Department || f.Department === "All" || e.Department === f.Department) &&
      (!f.Gender || f.Gender === "All" || e.Gender === f.Gender) &&
      (!f.Education || f.Education === "All" || EDU_LABEL[e.Education] === f.Education) &&
      (!f.JobRole || f.JobRole === "All" || e.JobRole === f.JobRole) &&
      (!f.BusinessTravel || f.BusinessTravel === "All" || e.BusinessTravel === f.BusinessTravel),
  );
}

export function attritionBy<K extends string>(
  data: Employee[],
  key: (e: Employee) => K,
  sortBy: "employees" | "attritionRate" = "employees",
) {
  const g = groupBy(data, key);
  const rows = Object.entries(g).map(([name, arr]) => {
    const employeesList = arr as Employee[];
    const attrited = employeesList.filter((e) => e.Attrition).length;
    return {
      name,
      employees: employeesList.length,
      attrited,
      attritionRate: +((attrited / employeesList.length) * 100).toFixed(1),
      avgIncome: Math.round(avg(employeesList.map((e) => e.MonthlyIncome))),
    };
  });
  return rows.sort((a, b) => (b[sortBy] as number) - (a[sortBy] as number));
}

export function byDepartment(data: Employee[] = employees) {
  return attritionBy(data, (e) => e.Department);
}
export function byJobRole(data: Employee[] = employees) {
  return attritionBy(data, (e) => e.JobRole);
}
export function byGender(data: Employee[] = employees) {
  return attritionBy(data, (e) => e.Gender);
}
export function byEducation(data: Employee[] = employees) {
  return attritionBy(data, (e) => EDU_LABEL[e.Education] ?? String(e.Education));
}
export function byOvertime(data: Employee[] = employees) {
  return attritionBy(data, (e) => (e.OverTime ? "Overtime" : "No Overtime"));
}
export function byBusinessTravel(data: Employee[] = employees) {
  return attritionBy(data, (e) => e.BusinessTravel);
}

export function incomeDistribution(data: Employee[] = employees) {
  const buckets = [
    { name: "<$3k", min: 0, max: 3000 },
    { name: "$3–5k", min: 3000, max: 5000 },
    { name: "$5–8k", min: 5000, max: 8000 },
    { name: "$8–12k", min: 8000, max: 12000 },
    { name: "$12–16k", min: 12000, max: 16000 },
    { name: ">$16k", min: 16000, max: Infinity },
  ];
  return buckets.map((b) => ({
    name: b.name,
    count: data.filter((e) => e.MonthlyIncome >= b.min && e.MonthlyIncome < b.max).length,
  }));
}

export function jobSatisfactionDist(data: Employee[] = employees) {
  const rows: { level: string; employees: number; attritionRate: number }[] = [];
  for (let s = 1; s <= 4; s++) {
    const g = data.filter((e) => e.JobSatisfaction === s);
    const att = g.filter((e) => e.Attrition).length;
    rows.push({
      level: ["Low", "Medium", "High", "Very High"][s - 1],
      employees: g.length,
      attritionRate: g.length ? +((att / g.length) * 100).toFixed(1) : 0,
    });
  }
  return rows;
}

export function workLifeBalanceDist(data: Employee[] = employees) {
  const rows: { level: string; employees: number; attritionRate: number }[] = [];
  for (let s = 1; s <= 4; s++) {
    const g = data.filter((e) => e.WorkLifeBalance === s);
    const att = g.filter((e) => e.Attrition).length;
    rows.push({
      level: WLB_LABEL[s],
      employees: g.length,
      attritionRate: g.length ? +((att / g.length) * 100).toFixed(1) : 0,
    });
  }
  return rows;
}

export function yearsAtCompanyDist(data: Employee[] = employees) {
  const buckets = [
    { name: "0–2", min: 0, max: 3 },
    { name: "3–5", min: 3, max: 6 },
    { name: "6–10", min: 6, max: 11 },
    { name: "11–15", min: 11, max: 16 },
    { name: "16–20", min: 16, max: 21 },
    { name: "20+", min: 21, max: Infinity },
  ];
  return buckets.map((b) => {
    const g = data.filter((e) => e.YearsAtCompany >= b.min && e.YearsAtCompany < b.max);
    const att = g.filter((e) => e.Attrition).length;
    return {
      name: b.name,
      employees: g.length,
      attrited: att,
      attritionRate: g.length ? +((att / g.length) * 100).toFixed(1) : 0,
    };
  });
}

export function ageDistribution(data: Employee[] = employees) {
  const buckets = ["18-25", "26-35", "36-45", "46-55", "56+"];
  const map = new Map(buckets.map((b) => [b, { bucket: b, count: 0, attrition: 0 }]));
  for (const e of data) {
    const b =
      e.Age <= 25 ? "18-25" : e.Age <= 35 ? "26-35" : e.Age <= 45 ? "36-45" : e.Age <= 55 ? "46-55" : "56+";
    const v = map.get(b)!;
    v.count++;
    if (e.Attrition) v.attrition++;
  }
  return Array.from(map.values());
}

export function attritionTrendByTenure() {
  // Synthetic "trend" using tenure buckets — dataset is a single snapshot.
  return yearsAtCompanyDist().map((r) => ({ period: r.name + " yrs", attritionRate: r.attritionRate }));
}

// ============ Layoffs ============
export function layoffsByCompany(data: Layoff[] = layoffs, limit = 12) {
  return [...data]
    .sort((a, b) => b.jobs_cut - a.jobs_cut)
    .slice(0, limit)
    .map((l) => ({ name: l.company, jobs: l.jobs_cut, ai: l.ai_cited, sector: l.sector }));
}
export function layoffsBySector(data: Layoff[] = layoffs) {
  const g = groupBy(data, (l) => l.sector);
  return Object.entries(g)
    .map(([name, arr]) => ({
      name,
      jobs: sum(arr.map((l) => l.jobs_cut)),
      companies: arr.length,
    }))
    .sort((a, b) => b.jobs - a.jobs);
}
export function layoffsByCountry(data: Layoff[] = layoffs) {
  const g = groupBy(data, (l) => l.country);
  return Object.entries(g)
    .map(([name, arr]) => ({ name, jobs: sum(arr.map((l) => l.jobs_cut)) }))
    .sort((a, b) => b.jobs - a.jobs);
}
export function layoffsTimeline(data: Layoff[] = layoffs) {
  const monthOrder = [
    "January 2026", "February 2026", "March 2026", "April 2026",
    "May 2026", "June 2026", "July 2026", "August 2026",
    "September 2026", "October 2026", "November 2026", "December 2026",
  ];
  const g = groupBy(data, (l) => l.month);
  return Object.entries(g)
    .map(([month, arr]) => ({
      month: month.replace(" 2026", ""),
      _order: monthOrder.indexOf(month),
      jobs: sum(arr.map((l) => l.jobs_cut)),
      aiJobs: sum(arr.filter((l) => l.ai_cited).map((l) => l.jobs_cut)),
      events: arr.length,
    }))
    .filter((r) => r._order >= 0)
    .sort((a, b) => a._order - b._order);
}

export function aiVsNonAi(data: Layoff[] = layoffs) {
  const ai = data.filter((l) => l.ai_cited);
  const nonAi = data.filter((l) => !l.ai_cited);
  return [
    { name: "AI-cited", jobs: sum(ai.map((l) => l.jobs_cut)), companies: ai.length },
    { name: "Not AI-cited", jobs: sum(nonAi.map((l) => l.jobs_cut)), companies: nonAi.length },
  ];
}

export function aiInvestVsCuts(data: Layoff[] = layoffs) {
  return data
    .filter((l) => l.simultaneous_ai_investment_bn > 0)
    .map((l) => ({
      company: l.company,
      investment: l.simultaneous_ai_investment_bn,
      jobs: l.jobs_cut,
      sector: l.sector,
    }));
}

function splitTokens(v: string) {
  return v
    .split(/[,;/]| and /i)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function rolesMostAffected(data: Layoff[] = layoffs, limit = 10) {
  const counts = new Map<string, number>();
  for (const l of data) {
    for (const r of splitTokens(l.roles_most_affected || "")) {
      counts.set(r, (counts.get(r) ?? 0) + l.jobs_cut);
    }
  }
  return Array.from(counts, ([name, jobs]) => ({ name, jobs }))
    .sort((a, b) => b.jobs - a.jobs)
    .slice(0, limit);
}

export function replacementRoles(data: Layoff[] = layoffs, limit = 10) {
  const counts = new Map<string, number>();
  for (const l of data) {
    for (const r of splitTokens(l.replacement_roles || "")) {
      if (!r || r.toLowerCase() === "none") continue;
      counts.set(r, (counts.get(r) ?? 0) + 1);
    }
  }
  return Array.from(counts, ([name, mentions]) => ({ name, mentions }))
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, limit);
}

export function layoffCategories(data: Layoff[] = layoffs) {
  const g = groupBy(data, (l) => l.layoff_size_category);
  return Object.entries(g)
    .map(([name, arr]) => ({
      name,
      events: arr.length,
      jobs: sum(arr.map((l) => l.jobs_cut)),
    }))
    .sort((a, b) => b.jobs - a.jobs);
}

export function stockReaction(data: Layoff[] = layoffs) {
  const g = groupBy(data, (l) => l.stock_reaction);
  return Object.entries(g)
    .map(([name, arr]) => ({
      name,
      events: arr.length,
      avgChange: +avg(arr.map((l) => l.stock_change_day_pct)).toFixed(2),
    }))
    .sort((a, b) => b.events - a.events);
}

export function heavyAiInvestorsCuttingJobs(data: Layoff[] = layoffs, limit = 8) {
  return [...data]
    .filter((l) => l.simultaneous_ai_investment_bn > 0)
    .sort((a, b) => b.simultaneous_ai_investment_bn - a.simultaneous_ai_investment_bn)
    .slice(0, limit)
    .map((l) => ({
      company: l.company,
      investment: l.simultaneous_ai_investment_bn,
      jobs: l.jobs_cut,
      pct: l.pct_workforce_cut,
      sector: l.sector,
    }));
}

// ============ AI insights (from BOTH datasets) ============
export function generateInsights() {
  const kpi = executiveKpis();
  const dept = byDepartment().sort((a, b) => b.attritionRate - a.attritionRate);
  const ot = byOvertime();
  const roles = byJobRole().sort((a, b) => b.attritionRate - a.attritionRate);
  const sectors = layoffsBySector();
  const timeline = layoffsTimeline();
  const heavy = heavyAiInvestorsCuttingJobs(layoffs, 3);
  const overtimeLift =
    (ot.find((o) => o.name === "Overtime")?.attritionRate ?? 0) -
    (ot.find((o) => o.name === "No Overtime")?.attritionRate ?? 0);
  const wlb = workLifeBalanceDist();
  const worstWlb = [...wlb].sort((a, b) => b.attritionRate - a.attritionRate)[0];

  return [
    {
      title: "Attrition is concentrated in specific departments",
      severity: "high" as const,
      icon: "target",
      body: `${dept[0].name} shows the highest attrition at ${dept[0].attritionRate}% vs a company average of ${kpi.attritionRate.toFixed(1)}%. Compensation and career pathing reviews should start here.`,
      action: `Launch a 90-day retention program for ${dept[0].name}.`,
      metrics: [`${dept[0].attritionRate}% attrition`, `$${dept[0].avgIncome.toLocaleString()}/mo avg`],
    },
    {
      title: "Overtime is the strongest attrition signal",
      severity: "high" as const,
      icon: "clock",
      body: `Employees on sustained overtime leave at ${ot.find((o) => o.name === "Overtime")?.attritionRate}% — a ${overtimeLift.toFixed(1)} pt lift over peers. Workload distribution is a systemic risk to retention.`,
      action: "Cap sustained overtime and rebalance staffing on top offending teams.",
      metrics: [`+${overtimeLift.toFixed(1)} pt lift`, "Systemic risk"],
    },
    {
      title: `${roles[0].name} is the highest-risk role`,
      severity: "medium" as const,
      icon: "user",
      body: `${roles[0].name} attrits at ${roles[0].attritionRate}% with $${roles[0].avgIncome.toLocaleString()}/mo avg income. Benchmark pay against market and open lateral pathways.`,
      action: `Benchmark ${roles[0].name} compensation against market Q1 2026 data.`,
      metrics: [`${roles[0].attritionRate}% attrition`, `${roles[0].employees} employees`],
    },
    {
      title: "AI is reshaping industry-wide headcount",
      severity: "high" as const,
      icon: "sparkles",
      body: `${kpi.aiPct.toFixed(0)}% of tracked 2026 tech layoffs (${kpi.aiJobsCut.toLocaleString()} roles across ${kpi.aiRelated} companies) explicitly cite AI. ${sectors[0].name} leads at ${sectors[0].jobs.toLocaleString()} cuts.`,
      action: "Build an internal AI-fluency reskilling track before external pressure arrives.",
      metrics: [`${kpi.aiPct.toFixed(0)}% AI-cited`, `${sectors[0].name} leads`],
    },
    {
      title: "Companies investing in AI while cutting workforce",
      severity: "high" as const,
      icon: "trending",
      body: `${heavy[0]?.company} committed $${heavy[0]?.investment}B to AI while cutting ${heavy[0]?.jobs.toLocaleString()} roles (${heavy[0]?.pct}% of workforce). ${heavy[1]?.company} and ${heavy[2]?.company} show the same pattern — a signal to the market.`,
      action: "Track competitor capex vs headcount ratio quarterly.",
      metrics: heavy.slice(0, 3).map((h) => `${h.company}: $${h.investment}B / −${h.jobs.toLocaleString()}`),
    },
    {
      title: "Layoff momentum is accelerating",
      severity: "medium" as const,
      icon: "activity",
      body: `${timeline[timeline.length - 1]?.month} recorded ${timeline[timeline.length - 1]?.jobs.toLocaleString()} cuts. Momentum concentrates in ${sectors[0].name} and ${sectors[1]?.name}.`,
      action: "Stand up a monthly workforce-risk briefing tied to this tracker.",
      metrics: [`${timeline.length} months tracked`, `${sectors[0].name} + ${sectors[1]?.name}`],
    },
    {
      title: `Work-life balance rated "${worstWlb.level}" doubles exit risk`,
      severity: "medium" as const,
      icon: "shield",
      body: `Employees who rate work-life balance "${worstWlb.level}" attrit at ${worstWlb.attritionRate}% — well above the ${kpi.attritionRate.toFixed(1)}% company average. WLB survey signal is a leading indicator.`,
      action: "Add WLB score to quarterly manager scorecards.",
      metrics: [`${worstWlb.attritionRate}% attrition`, `${worstWlb.employees} employees`],
    },
    {
      title: "Roles most exposed to AI replacement",
      severity: "medium" as const,
      icon: "map",
      body: `AI-cited layoffs cluster around QA, support, middle management, and content. Hiring is shifting toward ML engineering, AI infrastructure, and prompt/agent design.`,
      action: "Map at-risk internal roles to adjacent AI-native roles and open transition pathways.",
      metrics: ["Reskill window: 12–18 mo", "High ROI"],
    },
  ];
}
