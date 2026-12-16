// ─── NotchHR Overview kit: the Employee Overview structure for every Concept ──
// Employee Overview (EmployeeModule.tsx) is the master. Every module Overview is built from the same sections in the
// same order and markup:
//   1. Summary section: SectionHeader + the 1 × 8 / 2 × 4 layout toggle (one preference for the whole product) and the
//      Employee KPI cards (label + info tip, value, comparison, icon; each card opens the records behind it).
//   2. Analytics section: SectionHeader, then rows of white chart cards: a trend card (Employee SimpleAreaChart)
//      beside two distribution cards (Employee DistributionBars), then a row of four cards (bars or donut + legend).
//   3. Activity sections: tables / lists in white cards.
// The chart and bar components ARE the Employee Overview's own (exported from EmployeeModule.tsx), not copies.
import { useContext, useLayoutEffect, useRef, useState } from "react";
import { InfoTip } from "../components/InfoTip";
import { DARK_TOOLTIP } from "../components/interactionTheme";
import { CompactChartLegend, DistributionBars, SUMMARY_LAYOUT_KEY, SummaryLayoutToggle, readSummaryLayout, type SummaryLayout } from "../EmployeeModule";
import { DonutChart, SimpleAreaChart } from "../lib/charts";
import { C, KPI_CARD_RADIUS } from "../tokens";
import { SectionHeader, ViewModeContext } from "../attendance-concept/ui/kit";

export { SectionHeader };
export const LEAD = "var(--ov-lead, var(--c-purple))";
export const SECOND = "var(--ov-second, var(--c-magenta))";
/** Employee Overview theme variables for the chart colours (light and dark). */
export const OVERVIEW_SCOPE = "[--ov-lead:var(--c-purple)] [--ov-second:var(--c-magenta)] dark:[--ov-lead:var(--c-magenta)] dark:[--ov-second:var(--c-tertiary400)]";

export type SummaryKpi = { label: string; value: number | string; compare?: string; icon: React.ElementType; info: React.ReactNode; onClick?: () => void; action?: string };

/** Employee Overview "Workforce Summary": the same cards and the same 1 × 8 / 2 × 4 toggle. */
export function SummarySection({ title, description, kpis }: { title: string; description?: string; kpis: SummaryKpi[] }) {
  const viewMode = useContext(ViewModeContext);
  const [layout, setLayout] = useState<SummaryLayout>(readSummaryLayout);
  const change = (next: SummaryLayout) => { setLayout(next); try { localStorage.setItem(SUMMARY_LAYOUT_KEY, next); } catch { /* lasts for this visit */ } };
  const display = (v: number | string) => (typeof v === "number" ? v.toLocaleString() : v);
  const overlay = (kpi: SummaryKpi, radius: string) => kpi.onClick && (
    <button type="button" className={`absolute inset-0 cursor-pointer ${radius} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`} onClick={kpi.onClick}
      aria-label={`${kpi.label}: ${display(kpi.value)}. ${kpi.action ?? "Open the records behind this figure"}`} />
  );
  const tip = (kpi: SummaryKpi) => <InfoTip className={DARK_TOOLTIP} label={kpi.label}>{kpi.info}</InfoTip>;
  return (
    <section>
      <SectionHeader title={title} description={description} action={<SummaryLayoutToggle value={layout} onChange={change} label={title} />} />
      {layout === "2x4" ? (
        <div className="grid gap-1.5" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(4, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))" }}>
          {kpis.map(kpi => (
            <div key={kpi.label} className={`relative min-w-0 ${KPI_CARD_RADIUS.inner} border bg-white px-3 py-2.5 transition-colors hover:border-primary/30`} style={{ borderColor: "var(--c-border-solid)" }} data-kpi-style="2x4">
              {overlay(kpi, KPI_CARD_RADIUS.inner)}
              <span className="pointer-events-none flex h-full flex-col justify-between gap-1">
                <span className="flex items-center gap-1 text-[11px] font-semibold leading-tight" style={{ color: C.tertiary400 }}>
                  {kpi.label}<span className="pointer-events-auto relative z-10 inline-flex">{tip(kpi)}</span>
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-baseline gap-1.5">
                    <strong className="text-[20px] leading-none" style={{ color: C.tertiary400 }}>{display(kpi.value)}</strong>
                    {kpi.compare && <span className={`${viewMode === "mobile" ? "" : "truncate "}text-[10px] font-medium leading-tight`} style={{ color: C.tertiary400 }}>{kpi.compare}</span>}
                  </span>
                  <span className="flex size-6 flex-shrink-0 items-center justify-center rounded-md bg-muted"><kpi.icon className="size-3.5" style={{ color: C.tertiary400 }} /></span>
                </span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className={`grid pb-1 ${viewMode === "desktop" ? "gap-1.5 overflow-x-hidden" : "gap-3 overflow-x-auto"}`}
          style={{ gridTemplateColumns: viewMode === "desktop" ? `repeat(${kpis.length}, minmax(0, 1fr))` : `repeat(${kpis.length}, minmax(180px, 1fr))` }}>
          {kpis.map(kpi => (
            <div key={kpi.label} className={`@container relative h-full min-h-28 min-w-0 rounded-[4px] border border-border bg-white transition-colors hover:border-primary/30 ${viewMode === "desktop" ? "p-2" : "p-3"}`} data-kpi-style="1x8">
              {overlay(kpi, "rounded-[4px]")}
              <span className="pointer-events-none flex h-full w-full min-w-0 flex-col justify-between gap-1">
                <span className="block min-h-7 text-[11px] font-semibold leading-tight" style={{ color: C.tertiary400 }}>
                  {kpi.label.split(" ").slice(0, -1).join(" ")}{" "}
                  <span className="whitespace-nowrap">{kpi.label.split(" ").pop()} <span className="pointer-events-auto inline-flex align-[-2px]">{tip(kpi)}</span></span>
                </span>
                {/* Long values (e.g. naira amounts) scale with the card so they never spill past it; the icon may wrap below. Short values keep the Employee 24px. */}
                <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <strong className={`${String(display(kpi.value)).length > 6 ? "text-[length:clamp(16px,15cqi,24px)]" : "text-[24px]"} leading-none`} style={{ color: C.tertiary400 }}>{display(kpi.value)}</strong>
                  <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-md bg-muted"><kpi.icon className="size-4" style={{ color: C.tertiary400 }} /></span>
                </span>
                {kpi.compare && <span className="block text-[10px] font-medium leading-tight" style={{ color: C.tertiary400 }}>{kpi.compare}</span>}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** A titled Overview section (Employee "Workforce Analytics" pattern). */
export function OverviewSection({ title, description, info, action, children }: { title: string; description?: string; info?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return <section><SectionHeader title={title} description={description} info={info} action={action} /><div className="grid gap-4">{children}</div></section>;
}

/** Employee Overview chart card. */
export function ChartCard({ title, description, info, action, children, className = "" }: { title: string; description?: string; info?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white ${className}`}>
      <SectionHeader title={title} description={description} info={info} action={action} />
      {children}
    </div>
  );
}

/** Employee Overview chart rows: "trend" = one wide card and two cards; "four" = four cards (two on tablets). */
export function ChartRow({ layout, children }: { layout: "trend" | "four" | "two"; children: React.ReactNode }) {
  const viewMode = useContext(ViewModeContext);
  const columns = layout === "trend"
    ? (viewMode === "desktop" ? "minmax(0, 2fr) repeat(2, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "1fr")
    : layout === "four" ? (viewMode === "desktop" ? "repeat(4, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "1fr")
    : (viewMode === "mobile" ? "1fr" : "repeat(2, minmax(0, 1fr))");
  return <div className={`grid gap-4 ${layout === "trend" && viewMode === "tablet" ? "[&>*:first-child]:col-span-2" : ""}`} style={{ gridTemplateColumns: columns, rowGap: layout === "four" ? 24 : undefined }}>{children}</div>;
}

/** Employee "Workforce Growth Trend" chart. `points` in time order. */
export function TrendChart({ points, valueLabel, height = 220 }: { points: Array<{ label: string; value: number }>; valueLabel: string; height?: number }) {
  if (!points.length || points.every(p => !p.value)) return <p className="py-4 text-[12px]" style={{ color: C.tertiary400 }}>No records in this selection.</p>;
  return (
    <SimpleAreaChart data={points.map(p => ({ month: p.label, value: p.value }))} dataKey="value" xKey="month" height={height} stroke={LEAD} fill={LEAD} fillOpacity={0.06} strokeWidth={1}
      showGrid showXAxis interactive valueLabel={valueLabel} tickColor={C.tertiary400} textColor={C.tertiary400} tooltipTone="dark" gridColor="var(--c-border-solid)" />
  );
}

/** Employee "By Department" bars. `unit` names what is counted ("cases", "employees"…). */
export function Bars({ data, onSelect, unit, formatValue, emptyText }: { data: Array<{ name: string; value: number }>; onSelect?: (name: string) => void; unit: [string, string]; formatValue?: (v: number) => string; emptyText?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return <DistributionBars data={data} total={total} onSelect={onSelect} formatValue={formatValue} emptyText={emptyText ?? "No records match the selected filters."}
    countLabel={v => `${formatValue ? formatValue(v) : v.toLocaleString()} ${v === 1 ? unit[0] : unit[1]}`} />;
}

/** Employee "Employment Type" donut and legend. Colours follow the Employee Overview (lead, second, then tertiary). */
export function Composition({ data, onSelect, unit }: { data: Array<{ name: string; value: number; color?: string }>; onSelect?: (name: string) => void; unit: [string, string] }) {
  const viewMode = useContext(ViewModeContext);
  const palette = [LEAD, SECOND, C.tertiary300, C.tertiary600];
  const items = data.map((d, i) => ({ ...d, color: d.color ?? palette[i % palette.length] }));
  // In a narrow card (e.g. four across at 1280px) the full-size donut left the legend too little room and its
  // "162 · 100%" figures ran past the card edge. Shrink the donut just enough to keep LEGEND_ROOM for the legend;
  // wider cards keep the original sizes.
  const hasData = items.some(d => d.value > 0);
  const rowRef = useRef<HTMLDivElement>(null);
  const [rowWidth, setRowWidth] = useState(0);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setRowWidth(Math.round(entry.contentRect.width)));
    observer.observe(row);
    return () => observer.disconnect();
  }, [hasData]);
  const LEGEND_ROOM = 84;
  const base = viewMode === "tablet" ? { size: 146, inner: 43, outer: 65 } : { size: 170, inner: 50, outer: 76 };
  const size = rowWidth ? Math.max(120, Math.min(base.size, rowWidth - LEGEND_ROOM)) : base.size;
  const scale = size / base.size;
  if (!hasData) return <p className="py-4 text-[12px]" style={{ color: C.tertiary400 }}>No records match the selected filters.</p>;
  return (
    <div ref={rowRef} className="flex items-center">
      <div className="-ml-2 flex-shrink-0">
        <DonutChart textColor={C.tertiary400} tooltipTone="dark" data={items.filter(d => d.value > 0)} size={size} innerRadius={Math.round(base.inner * scale)} outerRadius={Math.round(base.outer * scale)} startAngle={90} gap={2} valueLabel={unit[1]} />
      </div>
      <CompactChartLegend data={items} onSelect={onSelect} countLabel={v => `${v.toLocaleString()} ${v === 1 ? unit[0] : unit[1]}`} />
    </div>
  );
}
