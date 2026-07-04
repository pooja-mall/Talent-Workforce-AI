import type { ReactNode, ComponentType } from "react";
import { cn } from "@/lib/utils";

// Rainbow chart scale (kept for categorical distinctions like AI vs non-AI)
export const CHART = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

// Monochrome primary scale — Stripe/Fabric style. Use for ordered comparisons
// (top-N bars, ranked lists) so charts read as a single cohesive lens.
export const CHART_MONO = [
  "color-mix(in oklab, var(--primary) 95%, transparent)",
  "color-mix(in oklab, var(--primary) 82%, transparent)",
  "color-mix(in oklab, var(--primary) 68%, transparent)",
  "color-mix(in oklab, var(--primary) 55%, transparent)",
  "color-mix(in oklab, var(--primary) 44%, transparent)",
  "color-mix(in oklab, var(--primary) 34%, transparent)",
  "color-mix(in oklab, var(--primary) 26%, transparent)",
  "color-mix(in oklab, var(--primary) 20%, transparent)",
];

export const tooltipStyle = {
  background: "color-mix(in oklab, var(--popover) 92%, transparent)",
  border: "1px solid color-mix(in oklab, var(--border) 90%, transparent)",
  borderRadius: 12,
  color: "var(--popover-foreground)",
  fontSize: 12,
  boxShadow: "var(--shadow-elegant)",
  padding: "10px 12px",
  backdropFilter: "blur(12px)",
};

export const tooltipLabelStyle = {
  color: "var(--muted-foreground)",
  fontSize: 11,
  fontWeight: 600,
  textTransform: "uppercase" as const,
  letterSpacing: "0.08em",
  marginBottom: 4,
};

export const tooltipItemStyle = {
  color: "var(--popover-foreground)",
  fontSize: 12,
  padding: "2px 0",
};

export const axisTick = {
  fill: "var(--muted-foreground)",
  fontSize: 11,
};

export function formatCompact(n: number) {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (abs >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return n.toLocaleString();
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg bg-muted/40",
        "before:absolute before:inset-0 before:-translate-x-full",
        "before:animate-[shimmer_1.6s_infinite]",
        "before:bg-gradient-to-r before:from-transparent before:via-white/8 before:to-transparent",
        className,
      )}
    />
  );
}

export function ChartSkeleton({ height = 280 }: { height?: number }) {
  return (
    <div className="relative w-full" style={{ height }}>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton
            key={i}
            className="w-full"
            // deterministic pseudo-random heights
            {...{ style: { height: `${30 + ((i * 37) % 65)}%` } as never }}
          />
        ))}
      </div>
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  actions,
  icon: Icon,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-card/60 text-primary shadow-inset backdrop-blur">
            <Icon className="h-[18px] w-[18px]" />
          </div>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-primary">
              {eyebrow}
            </p>
          )}
          <h2 className="font-display text-[22px] font-semibold leading-tight tracking-tight text-foreground md:text-[26px]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
