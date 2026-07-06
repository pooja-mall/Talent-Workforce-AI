import { TooltipProps } from "recharts";

export function ChartTooltip({
  active,
  payload,
  label,
}: TooltipProps<number, string>) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      className="
        rounded-xl
        border
        border-slate-700
        bg-slate-900
        px-4
        py-3
        shadow-2xl
      "
    >
      {label && (
        <div className="mb-2 border-b border-slate-700 pb-2 text-sm font-semibold text-white">
          {label}
        </div>
      )}

      <div className="space-y-2">
        {payload.map((entry, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-5"
          >
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{
                  background: entry.color,
                }}
              />

              <span className="text-xs text-slate-300">
                {entry.name}
              </span>
            </div>

            <span className="text-sm font-semibold text-white">
              {typeof entry.value === "number"
                ? entry.value.toLocaleString()
                : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}