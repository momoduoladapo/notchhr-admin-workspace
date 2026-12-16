// "Employee Statistics Chart" from the Figma capture: January to December, with Confirmed Employees, Pending
// Confirmations and Employees Due. With nothing to show it keeps its frame (0 to 1.0), as captured.
import { C } from "../tokens";
import { MONTHS } from "../volunteering/volunteeringData";

const TEXT = C.tertiary400;
export const CHART_SERIES = [
  { key: "confirmed", label: "Confirmed Employees", color: "#16a34a" },
  { key: "pending", label: "Pending Confirmations", color: "#eab308" },
  { key: "due", label: "Employees Due", color: "var(--c-magenta)" },
] as const;

export function ChartLegend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold" style={{ color: TEXT }}>
      {CHART_SERIES.map(series => <li key={series.key} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: series.color }} aria-hidden="true" />{series.label}</li>)}
    </ul>
  );
}

export function StatisticsChart({ data, year, height = 260 }: { data: Record<"confirmed" | "pending" | "due", number[]>; year: number; height?: number }) {
  const most = Math.max(...CHART_SERIES.flatMap(series => data[series.key]), 0);
  const top = most === 0 ? 1 : Math.max(5, Math.ceil(most / 5) * 5);
  const ticks = most === 0 ? [1, 0.8, 0.6, 0.4, 0.2, 0] : [0, 1, 2, 3, 4, 5].map(step => (top / 5) * step).reverse();
  const text = MONTHS.map((month, index) => `${month}: ${CHART_SERIES.map(series => `${series.label} ${data[series.key][index]}`).join(", ")}`).join(". ");
  return (
    <div role="img" aria-label={`Employee Statistics Chart, ${year}. ${text}`}>
      <div className="flex gap-2" style={{ height }} aria-hidden="true">
        <div className="flex w-7 flex-shrink-0 flex-col justify-between text-right text-[10px] leading-none" style={{ color: TEXT }}>{ticks.map(tick => <span key={tick}>{most === 0 && tick ? tick.toFixed(1) : tick}</span>)}</div>
        <div className="relative my-[5px] min-w-0 flex-1">
          <div className="absolute inset-0 flex flex-col justify-between">{ticks.map(tick => <span key={tick} className="h-px w-full bg-border" />)}</div>
          <div className="absolute inset-0 flex">
            {MONTHS.map((month, index) => (
              <div key={month} className="flex min-w-0 flex-1 items-end justify-center gap-px px-px">
                {CHART_SERIES.map(series => {
                  const value = data[series.key][index];
                  return value > 0 && (
                    <span key={series.key} className="relative w-full max-w-5 rounded-t-[3px]" style={{ height: `${(value / top) * 100}%`, background: series.color }} title={`${month} ${year}. ${series.label}: ${value}`}>
                      <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-semibold" style={{ color: TEXT }}>{value}</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-1 flex pl-9 text-[10px]" style={{ color: TEXT }} aria-hidden="true">{MONTHS.map(month => <span key={month} className="min-w-0 flex-1 text-center"><span className="sm:hidden">{month[0]}</span><span className="hidden sm:inline">{month.slice(0, 3)}</span></span>)}</div>
    </div>
  );
}
