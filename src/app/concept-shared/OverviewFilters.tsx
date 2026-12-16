// ─── NotchHR global Overview filter (all module Concepts) ─────────────────────
// The Employee Overview's "Global workforce filters" (EmployeeModule.tsx), generalised: the same panel, multi-select
// popovers, reporting-period picker (1M/3M/6M/12M, year and month), chip row and Reset all. Each module passes its
// filter definitions; the selection is kept per module in sessionStorage. Pages scope their records with
// `matchesOrgFilters` (people) and `inPeriod` (record dates), so every card, chart and table changes together.
import { useEffect, useMemo, useState } from "react";
import { DateRangeFilter, MultiFilter } from "../EmployeeModule";
import { Filter, RefreshCcw } from "lucide-react";
import { Button } from "../components/ui/button";
import { C } from "../tokens";
import { SectionHeader } from "../attendance-concept/ui/kit";
import { TODAY, earlier, monthEnd, monthStart, type Employee } from "../workforce";
import { BRANCHES, DEPARTMENTS, EMPLOYMENT_TYPES } from "./people";

// ─── Reporting period ─────────────────────────────────────────────────────────
export type Period = { month: number; year: number };
export type DateRange = { start: Period; end: Period };
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTHS_SHORT = MONTHS.map(m => m.slice(0, 3));
export const CURRENT_PERIOD: Period = { month: Number(TODAY.slice(5, 7)) - 1, year: Number(TODAY.slice(0, 4)) };
const serial = (p: Period) => p.year * 12 + p.month;
const fromSerial = (s: number): Period => ({ month: ((s % 12) + 12) % 12, year: Math.floor(s / 12) });
export const offsetPeriod = (p: Period, offset: number) => fromSerial(serial(p) + offset);
export const rangeLength = (r: DateRange) => serial(r.end) - serial(r.start) + 1;
export const rangeOfMonths = (months: number, end: Period = CURRENT_PERIOD): DateRange => ({ start: offsetPeriod(end, -(months - 1)), end });
export const DEFAULT_RANGE = rangeOfMonths(12);
const shortLabel = (p: Period) => `${MONTHS_SHORT[p.month]} ${String(p.year).slice(-2)}`;
export const periodText = (r: DateRange) => `${MONTHS_SHORT[r.start.month]} ${r.start.year} – ${MONTHS_SHORT[r.end.month]} ${r.end.year}`;
/** First and last day (ISO) of the range; the last day never passes today. */
export const rangeBounds = (r: DateRange) => ({ from: monthStart(r.start.year, r.start.month), to: earlier(monthEnd(r.end.year, r.end.month), TODAY) });
export const inPeriod = (iso: string | null | undefined, r: DateRange) => { if (!iso) return false; const { from, to } = rangeBounds(r); return iso >= from && iso <= to; };
/** The months of the range in order, for monthly charts. */
export const rangeMonths = (r: DateRange) => Array.from({ length: rangeLength(r) }, (_, i) => offsetPeriod(r.start, i));
export const monthKey = (p: Period) => `${p.year}-${String(p.month + 1).padStart(2, "0")}`;
export const monthLabel = (p: Period) => shortLabel(p);

// ─── Filter definitions ───────────────────────────────────────────────────────
export type FilterDef = { key: string; label: string; options: string[]; match?: (employee: Employee, value: string) => boolean };
/** The organisational filters every module Overview offers (values from the employee directory). */
export const ORG_FILTERS: FilterDef[] = [
  { key: "department", label: "Department", options: DEPARTMENTS, match: (e, v) => e.department === v },
  { key: "branch", label: "Branch / Location", options: BRANCHES, match: (e, v) => e.branch === v },
  { key: "employmentType", label: "Employment Type", options: EMPLOYMENT_TYPES, match: (e, v) => e.category === v },
];
export type FilterValues = Record<string, string[]>;
export type OverviewFilterState = ReturnType<typeof useOverviewFilters>;

/** True when the person matches every organisational filter that has a selection. */
export function matchesOrgFilters(employee: Employee | undefined, defs: FilterDef[], values: FilterValues) {
  return defs.every(def => {
    const selected = values[def.key] ?? [];
    if (!selected.length || !def.match) return true;
    return Boolean(employee) && selected.some(v => def.match!(employee!, v));
  });
}

type Stored = { values: FilterValues; range: DateRange };
const read = (key: string): Stored | null => {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored;
    if (!parsed?.range?.start || !parsed?.range?.end || typeof parsed.values !== "object") return null;
    return parsed;
  } catch { return null; }
};

/** Filter state for one module Overview, kept in sessionStorage under `storageKey`. */
export function useOverviewFilters(storageKey: string, defs: FilterDef[], initialRange: DateRange = DEFAULT_RANGE) {
  const [stored, setStored] = useState<Stored>(() => read(storageKey) ?? { values: {}, range: initialRange });
  useEffect(() => { try { sessionStorage.setItem(storageKey, JSON.stringify(stored)); } catch { /* storage unavailable */ } }, [storageKey, stored]);
  const { values, range } = stored;
  const activeCount = defs.reduce((n, d) => n + (values[d.key]?.length ?? 0), 0);
  const defaultRange = serial(range.start) === serial(initialRange.start) && serial(range.end) === serial(initialRange.end);
  return useMemo(() => ({
    defs, values, range, activeCount, defaultRange,
    setFilter: (key: string, next: string[]) => setStored(s => ({ ...s, values: { ...s.values, [key]: next } })),
    setRange: (next: DateRange) => setStored(s => ({ ...s, range: next })),
    reset: () => setStored({ values: {}, range: initialRange }),
    matches: (employee: Employee | undefined) => matchesOrgFilters(employee, defs, values),
    inRange: (iso: string | null | undefined) => inPeriod(iso, range),
  }), [defs, values, range, activeCount, defaultRange, initialRange]);
}

// ─── Controls: the Employee Overview's own MultiFilter and DateRangeFilter (EmployeeModule.tsx) ──────────
/**
 * The global filter panel. ConceptFrame places it under the module header on every module Overview (as on the
 * Employee Overview), with the same Hide/Show filters panel control.
 * `scopeLabel` names what the filters apply to, e.g. "Payroll runs".
 */
export function OverviewFilterPanel({ state, scopeLabel, initialRange = DEFAULT_RANGE, extra, onPopoverOpenChange, title = "Global filters" }: {
  state: OverviewFilterState; scopeLabel: string; initialRange?: DateRange; extra?: React.ReactNode; onPopoverOpenChange?: (open: boolean) => void; title?: string;
}) {
  const { defs, values, range, activeCount, defaultRange, setFilter, setRange, reset } = state;
  return (
    <div data-overview-filters>
      <div>
        <SectionHeader title={title} description="Combine organisational scope and reporting period filters."
          info="Pick filters to see only some people and a reporting period. Every card, chart and table on this page changes to match."
          action={<Button type="button" variant="ghost" size="sm" disabled={activeCount === 0 && defaultRange} onClick={reset}><RefreshCcw /> Reset all</Button>} />
        <div className="flex flex-wrap gap-2">
          {defs.map(def => <MultiFilter key={def.key} label={def.label} options={def.options} selected={values[def.key] ?? []} onChange={next => setFilter(def.key, next)} onOpenChange={onPopoverOpenChange} />)}
          <DateRangeFilter value={range} onChange={setRange} resetTo={initialRange} onOpenChange={onPopoverOpenChange} />
          {extra}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
          <Filter className="size-3" style={{ color: C.tertiary400 }} />
          <span className="text-[12px]" style={{ color: C.tertiary400 }} aria-live="polite">{activeCount ? `${activeCount} active selections` : "Organisation-wide view"}</span>
          {defs.flatMap(def => (values[def.key] ?? []).map(value => (
            <Button key={`${def.key}-${value}`} type="button" variant="soft" size="sm" className="h-6 max-w-40 px-2 text-[11px]"
              onClick={() => setFilter(def.key, (values[def.key] ?? []).filter(v => v !== value))} aria-label={`Remove ${def.label} filter ${value}`}>
              <span className="truncate">{value}</span> ×
            </Button>
          )))}
          <span className="text-[11px]" style={{ color: C.tertiary400 }}>{scopeLabel} · {periodText(range)}</span>
        </div>
      </div>
    </div>
  );
}
