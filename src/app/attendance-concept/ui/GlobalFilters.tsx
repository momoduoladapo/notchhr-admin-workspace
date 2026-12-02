// Global attendance filters, following the Employee Overview's "Global workforce filters":
// the same multi-select outline buttons, period picker, active-selection chips and Reset all.
// Shown as a horizontal band (horizontal navigation) or inside the sidebar (sidebar navigation),
// with only the filters that apply to the current page.
import { useMemo, useState } from "react";
import { CalendarDays, ChevronDown, RefreshCcw, X } from "lucide-react";
import { HoverTip, InfoTip } from "../../components/InfoTip";
import { OVERLAY_HOVER_SCOPE } from "../../components/interactionTheme";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Input } from "../../components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import type { DayStatus } from "../data/types";
import { formatShortDate } from "../calc/format";
import { STATUS_ORDER } from "../calc/metrics";
import { PERIOD_START, YESTERDAY } from "../calc/schedule";
import { DEFAULT_FILTERS, PERIOD_PRESETS, useConcept, type FilterKey, type Filters } from "../state/conceptStore";
import { TEXT, TIP } from "./kit";

type Layout = "band" | "sidebar";
type ListKey = Exclude<FilterKey, "period">;

const FILTER_META: Array<{ key: ListKey; label: string; tip: string }> = [
  { key: "departments", label: "Department", tip: "Show only people in the departments you choose." },
  { key: "branches", label: "Branch / Location", tip: "Show only people at the branches you choose." },
  { key: "categories", label: "Employment Type", tip: "Show Fulltime staff, Outsourced staff, or both." },
  { key: "statuses", label: "Attendance Status", tip: "Show only days with the statuses you choose, such as Late or Absent." },
];

/** Same markup as the Employee Overview's MultiFilter. */
function MultiFilter({ label, tip, options, selected, onChange, onOpenChange, layout }: { label: string; tip: string; options: string[]; selected: string[]; onChange: (values: string[]) => void; onOpenChange?: (open: boolean) => void; layout: Layout }) {
  const [open, setOpen] = useState(false);
  const full = layout === "sidebar";
  return (
    <Popover open={open} onOpenChange={next => { setOpen(next); onOpenChange?.(next); }}>
      <HoverTip className={TIP} side={full ? "right" : "top"} content={tip}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" size="sm" className={`h-9 justify-between gap-2 rounded-lg px-3 text-[12px] ${full ? "w-full" : "max-w-52"}`}>
            <span className="truncate">{label}{selected.length ? ` · ${selected.length}` : ""}</span><ChevronDown className="size-3.5" />
          </Button>
        </PopoverTrigger>
      </HoverTip>
      <PopoverContent align="start" side={full ? "right" : "bottom"} className={`w-64 rounded-xl bg-white p-2 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        <Button type="button" variant={selected.length === 0 ? "soft" : "ghost"} size="sm" className="mb-1 w-full justify-start text-[12px]" onClick={() => onChange([])}>All {label}</Button>
        <div className="max-h-64 overflow-y-auto">
          {options.map(option => {
            const checked = selected.includes(option);
            return (
              <Button key={option} type="button" variant="ghost" size="sm" className="w-full justify-start text-[12px]" onClick={() => onChange(checked ? selected.filter(value => value !== option) : [...selected, option])}>
                <Checkbox checked={checked} aria-label={`Filter ${label} by ${option}`} tabIndex={-1} /> <span className="truncate">{option}</span>
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Same trigger and pop-over treatment as the Overview's DateRangeFilter, with day-level presets for attendance. */
function PeriodFilter({ onOpenChange, layout }: { onOpenChange?: (open: boolean) => void; layout: Layout }) {
  const { filters, setFilters } = useConcept();
  const [open, setOpen] = useState(false);
  const full = layout === "sidebar";
  return (
    <Popover open={open} onOpenChange={next => { setOpen(next); onOpenChange?.(next); }}>
      <HoverTip className={TIP} side={full ? "right" : "top"} content="The dates the figures cover. Today is always shown separately.">
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" size="sm" className={`h-9 justify-between gap-2 rounded-lg px-3 text-[12px] ${full ? "w-full" : "min-w-48"}`} aria-label={`Reporting period: ${formatShortDate(filters.from)} to ${formatShortDate(filters.to)}`}>
            <span className="flex items-center gap-2"><CalendarDays className="size-3.5" /> {formatShortDate(filters.from)} – {formatShortDate(filters.to)}</span><ChevronDown className="size-3.5" />
          </Button>
        </PopoverTrigger>
      </HoverTip>
      <PopoverContent align={full ? "start" : "end"} side={full ? "right" : "bottom"} className={`w-72 rounded-xl bg-white p-3 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        <span className="mb-2 block text-[12px] font-semibold" style={{ color: TEXT }}>Reporting period</span>
        <div className="mb-3 grid gap-1">
          {PERIOD_PRESETS.map(preset => (
            <Button key={preset.id} type="button" variant={filters.preset === preset.id ? "soft" : "ghost"} size="sm" className="h-8 justify-start text-[12px]" onClick={() => { setFilters({ preset: preset.id }); setOpen(false); }}>{preset.label}</Button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1 text-[12px]" style={{ color: TEXT }}>From<Input type="date" min={PERIOD_START} max={YESTERDAY} value={filters.from} onChange={event => event.target.value && setFilters({ from: event.target.value })} className="h-9 text-[12px]" /></label>
          <label className="grid gap-1 text-[12px]" style={{ color: TEXT }}>To<Input type="date" min={PERIOD_START} max={YESTERDAY} value={filters.to} onChange={event => event.target.value && setFilters({ to: event.target.value })} className="h-9 text-[12px]" /></label>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function GlobalFilters({ keys, layout, onPopoverOpenChange }: { keys: FilterKey[]; layout: Layout; onPopoverOpenChange?: (open: boolean) => void }) {
  const { engine, filters, setFilters } = useConcept();
  const options = useMemo(() => ({
    departments: [...new Set(engine.dataset.employees.map(employee => employee.department))].sort(),
    branches: [...new Set(engine.dataset.employees.map(employee => employee.branch))].sort(),
    categories: ["Fulltime", "Outsourced"],
    statuses: STATUS_ORDER.filter(status => status !== "Not yet due" && status !== "Not clocked in") as string[],
  }), [engine.dataset]);
  const lists = FILTER_META.filter(item => keys.includes(item.key));
  const showPeriod = keys.includes("period");
  const active = lists.reduce((count, item) => count + filters[item.key].length, 0);
  const periodChanged = showPeriod && filters.preset !== DEFAULT_FILTERS.preset;
  const set = (key: ListKey, values: string[]) => setFilters({ [key]: values } as Partial<Filters>);
  // Reset clears only the filters this page uses, so a filter the page cannot show is never cleared out of sight.
  const reset = () => setFilters({ ...Object.fromEntries(lists.map(item => [item.key, []])), ...(showPeriod ? { preset: DEFAULT_FILTERS.preset } : {}) } as Partial<Filters>);
  const resetButton = <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-[12px]" disabled={!active && !periodChanged} onClick={reset}><RefreshCcw /> Reset</Button>;
  const chips = lists.flatMap(item => filters[item.key].map(value => (
    <Button key={`${item.key}-${value}`} type="button" variant="soft" size="sm" className={`h-7 px-2 text-[12px] ${layout === "sidebar" ? "max-w-full" : "max-w-48"}`} onClick={() => set(item.key, (filters[item.key] as string[]).filter(selected => selected !== value))} aria-label={`Remove ${item.label} filter ${value}`}>
      <span className="truncate">{value}</span><X className="size-3" />
    </Button>
  )));
  const controls = (
    <>
      {lists.map(item => <MultiFilter key={item.key} layout={layout} label={item.label} tip={item.tip} options={options[item.key]} selected={filters[item.key]} onChange={values => set(item.key, values)} onOpenChange={onPopoverOpenChange} />)}
      {showPeriod && <PeriodFilter layout={layout} onOpenChange={onPopoverOpenChange} />}
    </>
  );
  const title = (
    <span className="flex items-center gap-1 text-[13px] font-semibold" style={{ color: TEXT }}>
      Filters
      <InfoTip className={TIP} label="Filters">Filters combine: a record must match every filter you set. They apply to every Attendance page that uses them and are remembered on this device. Only the filters that apply to this page are shown.</InfoTip>
    </span>
  );

  if (layout === "sidebar") {
    return (
      <section aria-label="Attendance filters" className="grid gap-2">
        <div className="flex items-center justify-between gap-2">{title}{resetButton}</div>
        <div className="grid gap-2">{controls}</div>
        {chips.length > 0 && <div className="flex flex-wrap gap-1.5 pt-1">{chips}</div>}
      </section>
    );
  }
  return (
    <section aria-label="Attendance filters" className="flex flex-wrap items-center gap-2">
      <span className="mr-1">{title}</span>
      {controls}
      {chips}
      <span className="ml-auto">{resetButton}</span>
    </section>
  );
}

export type { DayStatus };
