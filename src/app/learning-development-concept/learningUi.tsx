// Shared pieces for the L&D and LMS Concept Overviews and people pages, in the Employee Module's markup: the All
// Employees list toolbar (search box, Filter button, filter grid panel), the "Showing records for" chip, status pills,
// and the monthly points for the Overview trend charts.
import { useState } from "react";
import { ChevronDown, Filter, Search, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { StatusPill } from "../attendance/attendanceUi";
import { monthKey, monthLabel, rangeMonths, type DateRange } from "../concept-shared/OverviewFilters";
import { C } from "../tokens";

/** Removable chip shown when a people page is narrowed to one employee (`?employee=<id>`). */
export function EmployeeScopeChip({ name, onClear }: { name: string; onClear: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="status">
      <Button type="button" variant="soft" size="sm" className="h-7 max-w-full text-[11px]" onClick={onClear} aria-label={`Showing records for ${name}. Remove to show everyone`}>
        <span className="truncate">Showing records for {name}</span> <X className="size-3" />
      </Button>
    </div>
  );
}

export const ALL = "__all__";

/** One filter in the All Employees filter grid: a select with "All …" first. */
export function FilterSelect({ label, value, options, allLabel, onChange }: { label: string; value: string; options: string[]; allLabel: string; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-0.5 text-[10px]" style={{ color: C.tertiary400 }}>
      <span>{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger size="sm" className="w-full text-[10px]" aria-label={label}><SelectValue /></SelectTrigger>
        <SelectContent className="font-['Poppins']"><SelectItem value={ALL}>{allLabel}</SelectItem>{options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

/**
 * The All Employees list toolbar: a white rounded card with the search box, the Filter button (opening the filter
 * grid below it) and a summary on the right; then the filter grid with "N filters applied" and Clear filters.
 */
export function ListToolbar({ search, onSearch, placeholder, searchLabel, activeFilters, onClearFilters, summary, filters }: {
  search: string; onSearch: (value: string) => void; placeholder: string; searchLabel: string;
  activeFilters: number; onClearFilters: () => void; summary: React.ReactNode; filters: React.ReactNode;
}) {
  const [open, setOpen] = useState(activeFilters > 0);
  return (
    <>
      <div className="flex flex-shrink-0 flex-wrap items-center gap-2 rounded-xl border border-border p-2" style={{ background: C.white }}>
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-border px-3 py-1.5" style={{ background: "var(--c-white)" }}>
          <Search size={13} style={{ color: C.tertiary400, flexShrink: 0 }} aria-hidden="true" />
          <input value={search} onChange={e => onSearch(e.target.value)} placeholder={placeholder} aria-label={searchLabel}
            className="min-w-0 flex-1 bg-transparent text-[11px] outline-none" style={{ color: C.tertiary, fontFamily: "Poppins" }} />
          {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search"><X size={11} style={{ color: C.tertiary400 }} /></button>}
        </div>
        <Button type="button" variant="soft" size="sm" onClick={() => setOpen(o => !o)} aria-expanded={open}>
          <Filter /> Filter{activeFilters ? ` (${activeFilters})` : ""} <ChevronDown className={open ? "rotate-180" : ""} />
        </Button>
        <div className="flex-1" />
        <span className="text-[11px] font-semibold" style={{ color: C.tertiary400 }} aria-live="polite">{summary}</span>
      </div>
      {open && (
        <div className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-2 lg:grid-cols-4" style={{ background: C.white }}>
          {filters}
          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-4">
            <span className="text-[10px]" style={{ color: C.tertiary400 }} aria-live="polite">{activeFilters ? `${activeFilters} filters applied` : "Select one or more filters to refine the table."}</span>
            <Button type="button" variant="ghost" size="sm" className="ml-auto" disabled={!activeFilters} onClick={onClearFilters}><X /> Clear filters ({activeFilters})</Button>
          </div>
        </div>
      )}
    </>
  );
}

const SUCCESS = new Set(["Trained", "Completed", "Approved"]);
const WARNING = new Set(["On-hold", "Pending", "Study Later"]);
const ERROR = new Set(["Absent", "Rejected"]);
export function RecordStatus({ status }: { status: string }) {
  return <StatusPill tone={SUCCESS.has(status) ? "success" : WARNING.has(status) ? "warning" : ERROR.has(status) ? "error" : "neutral"}>{status}</StatusPill>;
}

export const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "–");

/** Monthly counts over the reporting period, for the Overview TrendChart. */
export function monthlyPoints(range: DateRange, dates: string[]) {
  const counts = new Map<string, number>();
  dates.forEach(d => counts.set(d.slice(0, 7), (counts.get(d.slice(0, 7)) ?? 0) + 1));
  return rangeMonths(range).map(p => ({ label: monthLabel(p), value: counts.get(monthKey(p)) ?? 0 }));
}

/** Counts by a key, largest first, for Bars and Composition. */
export function countBy<T>(rows: T[], key: (row: T) => string) {
  const map = new Map<string, number>();
  rows.forEach(r => { const k = key(r); map.set(k, (map.get(k) ?? 0) + 1); });
  return [...map.entries()].sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }));
}
