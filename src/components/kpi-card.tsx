import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  accent?: "primary" | "accent" | "success" | "warning" | "destructive" | "chart3";
  trend?: { value: number; label?: string };
  invertTrend?: boolean; // when true, negative is "good" (e.g., attrition down)
}

const accentMap = {
  primary: "text-primary bg-primary/10 ring-primary/20",
  accent: "text-accent bg-accent/15 ring-accent/25",
  success: "text-success bg-success/15 ring-success/25",
  warning: "text-warning bg-warning/15 ring-warning/25",
  destructive: "text-destructive bg-destructive/10 ring-destructive/20",
  chart3: "text-[color:var(--chart-3)] bg-[color:var(--chart-3)]/10 ring-[color:var(--chart-3)]/20",
};

const glowMap = {
  primary: "from-primary/25",
  accent: "from-accent/25",
  success: "from-success/25",
  warning: "from-warning/25",
  destructive: "from-destructive/25",
  chart3: "from-[color:var(--chart-3)]/25",
};

export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = "primary",
  trend,
  invertTrend = false,
}: KpiCardProps) {
  const rawPositive = trend ? trend.value >= 0 : false;
  const isGood = invertTrend ? !rawPositive : rawPositive;
  const TrendIcon = rawPositive ? TrendingUp : TrendingDown;
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/60 gradient-card p-6 shadow-elegant transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-glow">
      <div
        className={cn(
          "pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br to-transparent blur-3xl opacity-50 transition-opacity duration-500 group-hover:opacity-90",
          glowMap[accent],
        )}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-4 font-display text-[32px] font-bold leading-none tabular-nums text-foreground sm:text-[36px]">
            {value}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            {trend && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                  isGood ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive",
                )}
              >
                <TrendIcon className="h-3 w-3" strokeWidth={2.5} />
                {Math.abs(trend.value).toFixed(1)}%
              </span>
            )}
            {sub && <p className="truncate text-[11.5px] text-muted-foreground">{sub}</p>}
          </div>
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 shadow-inset",
            accentMap[accent],
          )}
        >
          <Icon className="h-[19px] w-[19px]" strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}
