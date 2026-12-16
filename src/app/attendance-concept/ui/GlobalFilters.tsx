// Global attendance filters. Same layout, markup and behaviour as the Employee Overview's
// "Global workforce filters" (EmployeeModule.tsx): a section header with Reset all, multi-select
// outline buttons, a reporting-period picker, and a summary line with removable selection chips.
// The options are attendance-specific: department, branch, employment type, employee, attendance
// status, a day-level reporting period, and Month and Year, each shown only where PAGE_FILTERS lists it. Currently
// the Attendance Overview is the only page with global filters (department, branch, employment type, employee,
// month and year).
import { useContext, useMemo, useState } from "react";
import { CalendarDays, CheckIcon, ChevronDown, Filter, RefreshCcw, Search } from "lucide-react";
import { OVERLAY_HOVER_SCOPE } from "../../components/interactionTheme";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { C } from "../../tokens";
import { MONTHS_LONG, formatShortDate } from "../calc/format";
import { PERIOD_START, DEMO_DATE } from "../calc/schedule";
import { DEFAULT_FILTERS, FILTER_YEARS, PERIOD_PRESETS, useConcept, type FilterKey, type Filters } from "../state/conceptStore";
import { SectionHeader, ViewModeContext } from "./kit";

type ListKey = "departments" | "branches" | "categories" | "statuses";

const FILTER_META: Array<{ key: ListKey; label: string }> = [
  { key: "departments", label: "Department" },
  { key: "branches", label: "Branch / Location" },
  { key: "categories", label: "Employment Type" },
  { key: "statuses", label: "Attendance Status" },
];

/** Statuses a recorded attendance day can have (the Attendance List's rows). */
export const LIST_STATUSES = ["On time", "Late", "Absent", "Not clocked in", "Not yet due", "On leave", "Excused", "Public holiday", "Rest day", "Unscheduled"] as const;

/**
 * The checkbox's look (components/ui/checkbox.tsx classes) without its button, because each option is already a
 * button: a button inside a button is invalid HTML. The option button carries the state with aria-pressed.
 */
function CheckMark({ checked }: { checked: boolean }) {
  return (
    <span aria-hidden="true" data-state={checked ? "checked" : "unchecked"}
      className="flex size-4 shrink-0 items-center justify-center rounded-[4px] border bg-input-background shadow-xs dark:bg-input/30 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary">
      {checked && <CheckIcon className="size-3.5" />}
    </span>
  );
}

/** The Employee Overview's MultiFilter, unchanged in markup and sizes. */
function MultiFilter({ label, options, selected, onChange, onOpenChange }: { label: string; options: string[]; selected: string[]; onChange: (values: string[]) => void; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={next => { setOpen(next); onOpenChange?.(next); }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 max-w-44 justify-between gap-2 rounded-lg px-2.5 text-[11px]">
          <span className="truncate">{label}{selected.length ? ` · ${selected.length}` : ""}</span><ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className={`w-64 rounded-xl bg-white p-2 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        <Button type="button" variant={selected.length === 0 ? "soft" : "ghost"} size="sm" className="mb-1 w-full justify-start text-[11px]" onClick={() => onChange([])}>All {label}</Button>
        <div className="max-h-56 overflow-y-auto">
          {options.length === 0 && <p className="px-3 py-2 text-[11px] leading-relaxed" style={{ color: C.tertiary400 }}>No {label.toLowerCase()} is recorded on employee records.</p>}
          {options.map(option => {
            const checked = selected.includes(option);
            return (
              <Button key={option} type="button" variant="ghost" size="sm" className="w-full justify-start text-[11px]" aria-pressed={checked} aria-label={`Filter ${label} by ${option}`} onClick={() => onChange(checked ? selected.filter(value => value !== option) : [...selected, option])}>
                <CheckMark checked={checked} /> <span className="truncate">{option}</span>
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** MultiFilter with a search box, for choosing employees from the whole workforce. */
function EmployeeFilter({ options, selected, onChange, onOpenChange }: { options: Array<{ id: number; name: string; staffId: string; department: string }>; selected: number[]; onChange: (values: number[]) => void; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter(option => !q || option.name.toLowerCase().includes(q) || option.staffId.toLowerCase().includes(q) || option.department.toLowerCase().includes(q));
  }, [options, query]);
  return (
    <Popover open={open} onOpenChange={next => { setOpen(next); onOpenChange?.(next); if (!next) setQuery(""); }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 max-w-44 justify-between gap-2 rounded-lg px-2.5 text-[11px]">
          <span className="truncate">Employee{selected.length ? ` · ${selected.length}` : ""}</span><ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className={`w-72 rounded-xl bg-white p-2 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        <div className="relative mb-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2" style={{ color: C.tertiary400 }} />
          <Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, staff ID or department" aria-label="Search employees" className="h-8 pl-8 text-[11px]" />
        </div>
        <Button type="button" variant={selected.length === 0 ? "soft" : "ghost"} size="sm" className="mb-1 w-full justify-start text-[11px]" onClick={() => onChange([])}>All Employees</Button>
        <div className="max-h-56 overflow-y-auto">
          {shown.length === 0 && <p className="px-3 py-2 text-[11px] leading-relaxed" style={{ color: C.tertiary400 }}>No employee matches “{query.trim()}”.</p>}
          {shown.map(option => {
            const checked = selected.includes(option.id);
            return (
              <Button key={option.id} type="button" variant="ghost" size="sm" className="h-auto w-full justify-start py-1.5 text-left text-[11px]" aria-pressed={checked} aria-label={`Filter Employee by ${option.name}`} onClick={() => onChange(checked ? selected.filter(value => value !== option.id) : [...selected, option.id])}>
                <CheckMark checked={checked} />
                <span className="grid min-w-0"><span className="truncate">{option.name}</span><span className="truncate text-[10px]" style={{ color: C.tertiary400 }}>{option.staffId} · {option.department}</span></span>
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** A single-choice filter (Month, Year) in the same outline button and pop-over as MultiFilter. */
function SingleFilter({ label, value, options, onChange, onOpenChange }: { label: string; value: number; options: Array<{ value: number; label: string }>; onChange: (value: number) => void; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const current = options.find(option => option.value === value);
  return (
    <Popover open={open} onOpenChange={next => { setOpen(next); onOpenChange?.(next); }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 max-w-44 justify-between gap-2 rounded-lg px-2.5 text-[11px]" aria-label={`${label}: ${current?.label ?? ""}`}>
          <span className="truncate">{label} · {current?.label}</span><ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className={`w-48 rounded-xl bg-white p-2 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        <div className="max-h-64 overflow-y-auto" role="listbox" aria-label={label}>
          {options.map(option => {
            const checked = option.value === value;
            return (
              <Button key={option.value} type="button" role="option" aria-selected={checked} variant={checked ? "soft" : "ghost"} size="sm" className="w-full justify-start text-[11px]" onClick={() => { onChange(option.value); setOpen(false); }}>
                {option.label}
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

const MONTH_OPTIONS = MONTHS_LONG.map((name, index) => ({ value: index, label: name }));
const YEAR_OPTIONS = FILTER_YEARS.map(value => ({ value, label: String(value) }));

/** The Employee Overview's DateRangeFilter trigger and pop-over, with day-level presets for attendance. */
function PeriodFilter({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  const { filters, setFilters } = useConcept();
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={next => { setOpen(next); onOpenChange?.(next); }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 min-w-44 justify-between rounded-lg text-[11px]" aria-label={`Reporting period: ${formatShortDate(filters.from)} to ${formatShortDate(filters.to)}`}>
          <CalendarDays className="size-3" /> {formatShortDate(filters.from)} – {formatShortDate(filters.to)} <ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className={`w-72 rounded-xl bg-white p-3 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        <span className="mb-2 block text-[11px] font-semibold" style={{ color: C.tertiary400 }}>Reporting period</span>
        <div className="mb-3 grid gap-1">
          {PERIOD_PRESETS.map(preset => (
            <Button key={preset.id} type="button" variant={filters.preset === preset.id ? "soft" : "ghost"} size="sm" className="h-7 justify-start text-[11px]" onClick={() => { setFilters({ preset: preset.id }); setOpen(false); }}>{preset.label}</Button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1 text-[11px]" style={{ color: C.tertiary400 }}>From<Input type="date" min={PERIOD_START} max={DEMO_DATE} value={filters.from} onChange={event => event.target.value && setFilters({ from: event.target.value })} className="h-8 text-[11px]" aria-label="Reporting period from" /></label>
          <label className="grid gap-1 text-[11px]" style={{ color: C.tertiary400 }}>To<Input type="date" min={PERIOD_START} max={DEMO_DATE} value={filters.to} onChange={event => event.target.value && setFilters({ to: event.target.value })} className="h-8 text-[11px]" aria-label="Reporting period to" /></label>
        </div>
        <Button type="button" variant="soft" size="sm" className="mt-3 w-full text-[11px]" onClick={() => { setFilters({ preset: DEFAULT_FILTERS.preset }); setOpen(false); }}>Reset to this month</Button>
      </PopoverContent>
    </Popover>
  );
}

/** How many selections are active on a page, and whether its period differs from the default. */
export function useFilterState(keys: FilterKey[]) {
  const { filters } = useConcept();
  const lists = FILTER_META.filter(item => keys.includes(item.key));
  const active = lists.reduce((count, item) => count + filters[item.key].length, 0) + (keys.includes("employeeIds") ? filters.employeeIds.length : 0);
  const periodChanged = (keys.includes("period") && (filters.from !== DEFAULT_FILTERS.from || filters.to !== DEFAULT_FILTERS.to))
    || (keys.includes("month") && filters.month !== DEFAULT_FILTERS.month) || (keys.includes("year") && filters.year !== DEFAULT_FILTERS.year);
  return { active, periodChanged };
}

export function GlobalFilters({ keys, onPopoverOpenChange, context }: { keys: FilterKey[]; onPopoverOpenChange?: (open: boolean) => void; context: string }) {
  const { engine, filters, setFilters } = useConcept();
  const mobile = useContext(ViewModeContext) === "mobile";
  const options = useMemo(() => ({
    departments: [...new Set(engine.dataset.employees.map(employee => employee.department))].sort(),
    branches: [...new Set(engine.dataset.employees.map(employee => employee.branch))].sort(),
    categories: ["Fulltime", "Outsourced"],
    statuses: [...LIST_STATUSES] as string[],
  }), [engine.dataset]);
  const employees = useMemo(() => [...engine.dataset.employees].sort((a, b) => a.name.localeCompare(b.name)).map(({ id, name, staffId, department }) => ({ id, name, staffId, department })), [engine.dataset]);
  const lists = FILTER_META.filter(item => keys.includes(item.key));
  const showEmployees = keys.includes("employeeIds");
  const showPeriod = keys.includes("period");
  const showMonth = keys.includes("month"), showYear = keys.includes("year");
  const { active, periodChanged } = useFilterState(keys);
  const set = (key: ListKey, values: string[]) => setFilters({ [key]: values } as Partial<Filters>);
  // Reset all clears only the filters this page uses, so a filter the page cannot show is never cleared out of sight.
  const reset = () => setFilters({ ...Object.fromEntries(lists.map(item => [item.key, []])), ...(showEmployees ? { employeeIds: [] } : {}), ...(showPeriod ? { preset: DEFAULT_FILTERS.preset } : {}), ...(showMonth ? { month: DEFAULT_FILTERS.month } : {}), ...(showYear ? { year: DEFAULT_FILTERS.year } : {}) } as Partial<Filters>);
  const nameOf = (id: number) => engine.employeeById.get(id)?.name ?? "Unknown employee";
  const chip = (key: string, value: string, label: string, remove: () => void) => (
    <Button key={key} type="button" variant="soft" size="sm" className="h-6 max-w-40 px-2 text-[11px]" onClick={remove} aria-label={`Remove ${label} filter ${value}`}>
      <span className="truncate">{value}</span> ×
    </Button>
  );
  return (
    <section aria-label="Attendance filters">
      <SectionHeader title="Global attendance filters" description={mobile ? undefined : showPeriod ? "Combine organisational scope, employee and reporting period filters." : showMonth || showYear ? "Combine organisational scope, employee, month and year filters." : "Combine organisational scope and employee filters."}
        info="Pick filters to see only some people. Everything on this page changes to match, and the filters stay set on this device."
        action={<Button type="button" variant="ghost" size="sm" disabled={!active && !periodChanged} onClick={reset}><RefreshCcw /> Reset all</Button>} />
      <div className="flex flex-wrap gap-2">
        {lists.map(item => <MultiFilter key={item.key} label={item.label} options={options[item.key]} selected={filters[item.key] as string[]} onChange={values => set(item.key, values)} onOpenChange={onPopoverOpenChange} />)}
        {showEmployees && <EmployeeFilter options={employees} selected={filters.employeeIds} onChange={values => setFilters({ employeeIds: values })} onOpenChange={onPopoverOpenChange} />}
        {showPeriod && <PeriodFilter onOpenChange={onPopoverOpenChange} />}
        {showMonth && <SingleFilter label="Month" value={filters.month} options={MONTH_OPTIONS} onChange={month => setFilters({ month })} onOpenChange={onPopoverOpenChange} />}
        {showYear && <SingleFilter label="Year" value={filters.year} options={YEAR_OPTIONS} onChange={year => setFilters({ year })} onOpenChange={onPopoverOpenChange} />}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
        <Filter className="size-3" style={{ color: C.tertiary400 }} />
        <span className="text-[12px]" style={{ color: C.tertiary400 }}>{active ? `${active} active selection${active === 1 ? "" : "s"}` : "Organisation-wide view"}</span>
        {lists.flatMap(item => (filters[item.key] as string[]).map(value => chip(`${item.key}-${value}`, value, item.label, () => set(item.key, (filters[item.key] as string[]).filter(selected => selected !== value)))))}
        {showEmployees && filters.employeeIds.map(id => chip(`employee-${id}`, nameOf(id), "Employee", () => setFilters({ employeeIds: filters.employeeIds.filter(selected => selected !== id) })))}
        <span className="text-[11px]" style={{ color: C.tertiary400 }}>{context}{showPeriod ? ` · ${formatShortDate(filters.from)} – ${formatShortDate(filters.to)}` : ""}{showMonth || showYear ? ` · ${[showMonth ? MONTHS_LONG[filters.month] : "", showYear ? filters.year : ""].filter(Boolean).join(" ")}` : ""}</span>
      </div>
    </section>
  );
}
