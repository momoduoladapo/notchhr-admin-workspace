import { useMemo, useRef, useState } from "react";
import { BackButton } from "./components/BackButton";
import { DARK_TOOLTIP, LIGHT_HOVER_SCOPE, OVERLAY_HOVER_SCOPE } from "./components/interactionTheme";
import {
  AlertCircle,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  EyeOff,
  Filter,
  RefreshCcw,
  SlidersHorizontal,
  ShieldCheck,
  TrendingDown,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { HoverTip, InfoTip } from "./components/InfoTip";
import { percentages } from "./dashboardMetrics";
import { EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from "./employmentType";
import {
  EMPLOYEES,
  TODAY,
  TRANSFERS,
  WORKFORCE_EVENTS,
  addDays,
  cadreShortName,
  earlier,
  employeesOnLeave,
  formatDate,
  fullName,
  headcountOn,
  joinedBetween,
  leftBetween,
  monthEnd,
  monthStart,
  onRecord,
  onboardingPending,
  leaveOn,
  type Employee,
  type WorkforceEvent,
} from "./workforce";
import { statusWithChanges, useAllEmployeeRecords } from "./employeeStore";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import { DonutChart, MultiAreaChart, SimpleAreaChart } from "./lib/charts";
import { C, KPI_CARD_RADIUS, S, type ViewMode } from "./tokens";

// Tooltips on this page use the dark informational surface with white text (placement unchanged).
const TIP_TEXT = DARK_TOOLTIP;
// Light theme follows the Admin Dashboard: purple-led primary actions and lead chart series, pink as the supporting accent.
// Dark theme keeps its existing magenta-led treatment unchanged.
export const THEME_SCOPE = `[--ov-lead:var(--c-purple)] [--ov-second:var(--c-magenta)] dark:[--ov-lead:var(--c-magenta)] dark:[--ov-second:var(--c-tertiary400)] dark:[--primary:var(--c-magenta)] dark:[--primary-foreground:var(--c-magenta900)] dark:[--ring:var(--c-magenta)] ${LIGHT_HOVER_SCOPE}`;
const LEAD = "var(--ov-lead)";
const SECOND = "var(--ov-second)";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";

export type EmployeeQuickAction =
  | "add-employee"
  | "bulk-employees-upload"
  | "add-department"
  | "add-branch"
  | "add-business-unit"
  | "upload-bonuses"
  | "upload-deductions"
  | "upload-tax-relief"
  | "upload-benefits";

export type Period = { month: number; year: number };
export type DateRange = { start: Period; end: Period };
type FilterKey = "country" | "branch" | "department" | "division" | "employmentType" | "workArrangement" | "employmentStatus";
const CURRENT_PERIOD: Period = { month: 10, year: 2026 };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = MONTHS.map(month => month.slice(0, 3));
const DEFAULT_RANGE: DateRange = { start: { month: 11, year: 2025 }, end: CURRENT_PERIOD };

const serialFor = (period: Period) => period.year * 12 + period.month;
const periodFor = (serial: number): Period => ({ month: ((serial % 12) + 12) % 12, year: Math.floor(serial / 12) });
const offsetPeriod = (period: Period, offset: number) => periodFor(serialFor(period) + offset);
const periodLabel = (period: Period) => `${MONTHS[period.month]} ${period.year}`;
const shortPeriodLabel = (period: Period) => `${MONTHS_SHORT[period.month]} ${String(period.year).slice(-2)}`;
const rangeLength = (range: DateRange) => serialFor(range.end) - serialFor(range.start) + 1;

const lastDayOf = (period: Period) => earlier(monthEnd(period.year, period.month), TODAY);
const firstDayOf = (period: Period) => monthStart(period.year, period.month);

const FILTER_META: Array<{ key: FilterKey; label: string }> = [
  { key: "country", label: "Country" },
  { key: "branch", label: "Branch / Location" },
  { key: "department", label: "Department" },
  { key: "division", label: "Division" },
  { key: "employmentType", label: "Employment Type" },
  { key: "workArrangement", label: "Work Arrangement" },
  { key: "employmentStatus", label: "Employment Status" },
];

const EMPTY_FILTERS: Record<FilterKey, string[]> = {
  country: [], branch: [], department: [], division: [],
  employmentType: [], workArrangement: [], employmentStatus: [],
};

const FILTER_FIELD: Record<Exclude<FilterKey, "employmentStatus">, (employee: Employee) => string> = {
  country: employee => employee.country,
  branch: employee => employee.branch,
  department: employee => employee.department,
  division: employee => employee.division,
  employmentType: employee => employee.category,
  workArrangement: employee => employee.workArrangement,
};

// Active and Inactive are exclusive; On Leave and Pending Onboarding describe active employees on the date.
function employmentStatusMatches(employee: Employee, status: string, date: string) {
  if (status === "On Leave") return statusWithChanges(employee, date) === "Active" && Boolean(leaveOn(employee, date));
  if (status === "Pending Onboarding") return onboardingPending(employee, date);
  return statusWithChanges(employee, date) === status;
}

function matchesScope(employee: Employee, filters: Record<FilterKey, string[]>, date: string) {
  return FILTER_META.every(({ key }) => {
    if (filters[key].length === 0) return true;
    if (key === "employmentStatus") return filters[key].some(status => employmentStatusMatches(employee, status, date));
    return filters[key].includes(FILTER_FIELD[key](employee));
  });
}

const distinct = (people: readonly Employee[], field: "country" | "branch" | "department" | "division" | "team") => new Set(people.map(employee => employee[field])).size;
const optionList = (people: readonly Employee[], field: "country" | "branch" | "department" | "division") => [...new Set(people.map(employee => employee[field]))].sort();

const percentOf = (value: number, total: number) => (total ? Math.round((value / total) * 100) : 0);
const employeeCount = (value: number) => `${value.toLocaleString()} employee${value === 1 ? "" : "s"}`;

function countBy(people: readonly Employee[], valueOf: (employee: Employee) => string) {
  const counts = new Map<string, number>();
  people.forEach(employee => counts.set(valueOf(employee), (counts.get(valueOf(employee)) ?? 0) + 1));
  return [...counts.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export function Surface({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-xl border border-border bg-white p-4 ${className}`}>{children}</section>;
}

function SectionHeader({ title, description, info, action }: { title: string; description?: string; info?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <span className="flex items-center gap-1 text-[14px] font-semibold" style={{ color: C.tertiary400 }}>{title}{info && <InfoTip className={TIP_TEXT} label={title}>{info}</InfoTip>}</span>
        {description && <span className="mt-0.5 block text-[12px]" style={{ color: C.tertiary400 }}>{description}</span>}
      </div>
      {action}
    </div>
  );
}

// Workforce Summary card layout: "1x8" is the original single row; "2x4" is two rows of four in the All Employees card style.
export type SummaryLayout = "1x8" | "2x4";
export const SUMMARY_LAYOUT_KEY = "notchhr-workforce-summary-layout";
export const readSummaryLayout = (): SummaryLayout => { try { return localStorage.getItem(SUMMARY_LAYOUT_KEY) === "2x4" ? "2x4" : "1x8"; } catch { return "1x8"; } };

export function SummaryLayoutToggle({ value, onChange, label = "Workforce Summary" }: { value: SummaryLayout; onChange: (value: SummaryLayout) => void; label?: string }) {
  return (
    <div className="flex items-center rounded-full border border-border p-0.5" style={{ background: C.white }} role="group" aria-label={`${label} card layout`}>
      {([{ id: "1x8", label: "1 × 8", title: "One row of eight cards" }, { id: "2x4", label: "2 × 4", title: "Two rows of four cards" }] as const).map(option => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "" : "hover:bg-muted"}`}
            style={{ background: active ? C.selectedBg : undefined, color: active ? C.selectedText : C.tertiary400, boxShadow: active ? `inset 0 0 0 1px ${C.selectedBorder}` : undefined }}
            aria-pressed={active}
            title={option.title}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="py-4 text-[12px] leading-relaxed" style={{ color: C.tertiary400 }}>{children}</p>;
}

/**
 * The tick box drawn in each filter option. It is only a picture: the option button itself is the control
 * (aria-pressed). A real Checkbox here rendered a <button> inside the option <button>, which is invalid HTML and
 * gave screen readers two controls per option. Same markup as the Attendance Concept filter (GlobalFilters CheckMark).
 */
function FilterCheckMark({ checked }: { checked: boolean }) {
  return (
    <span aria-hidden="true" data-state={checked ? "checked" : "unchecked"}
      className="flex size-4 shrink-0 items-center justify-center rounded-[4px] border bg-input-background shadow-xs dark:bg-input/30 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary">
      {checked && <Check className="size-3.5" />}
    </span>
  );
}

export function MultiFilter({ label, options, selected, onChange, onOpenChange, emptyText }: { label: string; options: string[]; selected: string[]; onChange: (values: string[]) => void; onOpenChange?: (open: boolean) => void; emptyText?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={nextOpen => {
      setOpen(nextOpen);
      onOpenChange?.(nextOpen);
    }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 max-w-44 justify-between gap-2 rounded-lg px-2.5 text-[11px]">
          <span className="truncate">{label}{selected.length ? ` · ${selected.length}` : ""}</span><ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className={`w-64 rounded-xl bg-white p-2 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        <Button type="button" variant={selected.length === 0 ? "soft" : "ghost"} size="sm" className="mb-1 w-full justify-start text-[11px]" onClick={() => onChange([])}>All {label}</Button>
        <div className="max-h-56 overflow-y-auto">
          {options.length === 0 && <p className="px-3 py-2 text-[11px] leading-relaxed" style={{ color: C.tertiary400 }}>{emptyText ?? `No ${label.toLowerCase()} is recorded on employee records.`}</p>}
          {options.map(option => {
            const checked = selected.includes(option);
            return (
              <Button key={option} type="button" variant="ghost" size="sm" className="w-full justify-start text-[11px]" aria-pressed={checked} aria-label={`Filter ${label} by ${option}`} onClick={() => onChange(checked ? selected.filter(value => value !== option) : [...selected, option])}>
                <FilterCheckMark checked={checked} /> <span className="truncate">{option}</span>
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DateRangeFilter({ value, onChange, onOpenChange, resetTo = DEFAULT_RANGE }: { value: DateRange; onChange: (range: DateRange) => void; onOpenChange?: (open: boolean) => void; resetTo?: DateRange }) {
  const [open, setOpen] = useState(false);
  const duration = rangeLength(value);
  const isFuture = (period: Period) => serialFor(period) > serialFor(CURRENT_PERIOD);
  const selectEnd = (period: Period) => {
    const end = isFuture(period) ? CURRENT_PERIOD : period;
    onChange({ start: offsetPeriod(end, -(duration - 1)), end });
  };
  return (
    <Popover open={open} onOpenChange={nextOpen => {
      setOpen(nextOpen);
      onOpenChange?.(nextOpen);
    }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 min-w-44 justify-between rounded-lg text-[11px]">
          <CalendarDays className="size-3" /> {shortPeriodLabel(value.start)} – {shortPeriodLabel(value.end)} <ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className={`w-72 rounded-xl bg-white p-3 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        <span className="mb-2 block text-[11px] font-semibold" style={{ color: C.tertiary400 }}>Reporting period</span>
        <div className="mb-3 grid grid-cols-4 gap-1">
          {[1, 3, 6, 12].map(months => <Button key={months} type="button" variant={duration === months ? "soft" : "ghost"} size="sm" className="h-7 text-[11px]" onClick={() => onChange({ start: offsetPeriod(value.end, -(months - 1)), end: value.end })}>{months}M</Button>)}
        </div>
        <div className="mb-2 flex items-center justify-between">
          <Button type="button" variant="ghost" size="icon" className="size-7" onClick={() => selectEnd({ ...value.end, year: value.end.year - 1 })} aria-label="Previous year"><ChevronLeft /></Button>
          <span className="text-[12px] font-bold">{value.end.year}</span>
          <Button type="button" variant="ghost" size="icon" className="size-7" disabled={value.end.year >= CURRENT_PERIOD.year} onClick={() => selectEnd({ ...value.end, year: value.end.year + 1 })} aria-label="Next year"><ChevronRight /></Button>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {MONTHS.map((month, index) => <Button key={month} type="button" variant={value.end.month === index ? "soft" : "ghost"} size="sm" className="h-7 text-[11px]" disabled={isFuture({ month: index, year: value.end.year })} onClick={() => {
            selectEnd({ month: index, year: value.end.year });
            setOpen(false);
          }}>{MONTHS_SHORT[index]}</Button>)}
        </div>
        <Button type="button" variant="soft" size="sm" className="mt-3 w-full text-[11px]" onClick={() => { onChange(resetTo); setOpen(false); }}>Reset to current reporting period</Button>
      </PopoverContent>
    </Popover>
  );
}

export function DistributionBars({ data, total, onSelect, countLabel = employeeCount, formatValue = (value: number) => value.toLocaleString(), emptyText = "No employees match the selected filters." }: { data: Array<{ name: string; value: number }>; total: number; onSelect?: (name: string) => void; countLabel?: (value: number) => string; formatValue?: (value: number) => string; emptyText?: string }) {
  // Six rows at most; anything beyond is grouped so the rows still add up to the total.
  const rows = data.length > 6 ? data.slice(0, 5) : data;
  const rest = data.slice(rows.length);
  const restTotal = rest.reduce((sum, item) => sum + item.value, 0);
  const bar = (name: string, value: number) => (
    <span className="block w-full">
      <span className="mb-1 flex items-center justify-between gap-3 text-[12px]"><span className="truncate font-medium">{name}</span><strong>{formatValue(value)}</strong></span>
      <span className="block h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${percentOf(value, total)}%` }} /></span>
    </span>
  );
  if (data.length === 0) return <EmptyNote>{emptyText}</EmptyNote>;
  return (
    <div className="grid gap-2">
      {rows.map(item => (
        <HoverTip className={TIP_TEXT} side="right" key={item.name} content={<><strong className="block">{item.name}</strong>{countLabel(item.value)} · {percentOf(item.value, total)}% of {formatValue(total)}</>}>
          <Button type="button" variant="ghost" className="h-auto w-full justify-start rounded-md p-0 text-left hover:bg-muted/50 hover:text-current dark:hover:bg-muted/50" onClick={() => onSelect?.(item.name)}>{bar(item.name, item.value)}</Button>
        </HoverTip>
      ))}
      {rest.length > 0 && (
        <HoverTip className={TIP_TEXT} side="right" content={<><strong className="block">{rest.length} others · {countLabel(restTotal)}</strong>{rest.map(item => <span key={item.name} className="block">{item.name}: {formatValue(item.value)}</span>)}</>}>
          <div tabIndex={0} className="w-full rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{bar(`${rest.length} others`, restTotal)}</div>
        </HoverTip>
      )}
    </div>
  );
}

const FILTER_PANEL_KEY = "notchhr-employee-overview-filters-panel";

export function CompactChartLegend({ data, onSelect, countLabel = employeeCount }: { data: Array<{ name: string; value: number; color: string }>; onSelect?: (name: string) => void; countLabel?: (value: number) => string }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const shares = percentages(data.map(item => item.value));
  return (
    <div className="grid min-w-0 flex-1 gap-1">
      {data.map((item, index) => (
        <HoverTip className={TIP_TEXT} side="right" key={item.name} content={<><strong className="block">{item.name}</strong>{countLabel(item.value)} · {shares[index]}% of {total.toLocaleString()}</>}>
          <Button type="button" variant="ghost" size="sm" className="h-8 min-w-0 justify-start gap-1.5 px-1 text-[12px]" onClick={() => onSelect?.(item.name)}>
            <span className="size-2 flex-shrink-0 rounded-full" style={{ background: item.color }} />
            <span className="min-w-0 text-left leading-tight"><span className="block truncate">{item.name}</span><strong>{item.value.toLocaleString()} · {shares[index]}%</strong></span>
          </Button>
        </HoverTip>
      ))}
    </div>
  );
}

export function EmployeeModulePage({
  onBack,
  onQuickAction,
  onViewEmployee,
  onNavigate,
  viewMode: previewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  onBack: () => void;
  onQuickAction: (action: EmployeeQuickAction) => void;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  onNavigate?: (itemId: string) => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const [filters, setFilters] = useState<Record<FilterKey, string[]>>(EMPTY_FILTERS);
  const [dateRange, setDateRange] = useState<DateRange>(DEFAULT_RANGE);
  const [recentPage, setRecentPage] = useState(1);
  // Follows the real screen width (phones and tablets) unless a preview size is chosen.
  const viewMode = useScreenViewMode(previewMode);
  const [filtersVisible, setFiltersVisible] = useState(true);
  // Remembered in this browser; first visit shows the original 1 × 8 row.
  const [summaryLayout, setSummaryLayout] = useState<SummaryLayout>(readSummaryLayout);
  const changeSummaryLayout = (next: SummaryLayout) => { setSummaryLayout(next); try { localStorage.setItem(SUMMARY_LAYOUT_KEY, next); } catch { /* storage unavailable: lasts for this visit */ } };
  // "Hide filters panel": keeps the panel closed until the user shows it again. Filters still apply.
  const [panelHidden, setPanelHidden] = useState(() => { try { return sessionStorage.getItem(FILTER_PANEL_KEY) === "hidden"; } catch { return false; } });
  const togglePanelHidden = () => setPanelHidden(current => {
    const next = !current;
    try { sessionStorage.setItem(FILTER_PANEL_KEY, next ? "hidden" : "shown"); } catch { /* storage unavailable: lasts for this visit */ }
    if (!next) setFiltersVisible(true);
    return next;
  });
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const filterRegionRef = useRef<HTMLDivElement>(null);
  const keyboardFilterFocusRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const scrollDistanceRef = useRef(0);
  const scrollDirectionRef = useRef<"up" | "down">("up");
  const from = firstDayOf(dateRange.start);
  const to = lastDayOf(dateRange.end);

  const options = useMemo<Record<FilterKey, string[]>>(() => {
    const countryScoped = filters.country.length ? EMPLOYEES.filter(employee => filters.country.includes(employee.country)) : EMPLOYEES;
    return {
      country: optionList(EMPLOYEES, "country"),
      branch: optionList(countryScoped, "branch"),
      department: optionList(EMPLOYEES, "department"),
      division: optionList(EMPLOYEES, "division"),
      employmentType: [...EMPLOYMENT_TYPES],
      workArrangement: [...WORK_ARRANGEMENTS],
      employmentStatus: ["Active", "Inactive", "On Leave", "Pending Onboarding"],
    };
  }, [filters.country]);

  // Every figure below comes from `scoped`: all employees matching the filters,
  // including people who have since left, so past periods stay accurate.
  // Records with this session's changes, so status and structure edits show here straight away.
  const employeeRecords = useAllEmployeeRecords();
  const analytics = useMemo(() => {
    const scoped = employeeRecords.filter(employee => matchesScope(employee, filters, to));
    const scopedIds = new Set(scoped.map(employee => employee.id));
    const present = headcountOn(to, scoped);
    const ofType = (type: string) => present.filter(employee => employee.category === type);
    const months = Array.from({ length: rangeLength(dateRange) }, (_, index) => offsetPeriod(dateRange.start, index));
    const previousTo = addDays(from, -1);
    const previousFrom = firstDayOf(offsetPeriod(dateRange.start, -months.length));
    const events = WORKFORCE_EVENTS.filter(event => scopedIds.has(event.employeeId) && event.date >= from && event.date <= to);
    const countEvents = (type: WorkforceEvent["type"], start = from, end = to) => events.filter(event => event.type === type && event.date >= start && event.date <= end).length;
    const active = present.filter(employee => statusWithChanges(employee, to) === "Active");
    return {
      present, active,
      inactive: present.length - active.length,
      fulltime: ofType("Fulltime").length, outsourced: ofType("Outsourced").length,
      onLeave: employeesOnLeave(to, scoped).length,
      joins: scoped.filter(employee => joinedBetween(employee, from, to)),
      left: scoped.filter(employee => leftBetween(employee, from, to)).length,
      previousJoins: scoped.filter(employee => joinedBetween(employee, previousFrom, previousTo)).length,
      previousLeft: scoped.filter(employee => leftBetween(employee, previousFrom, previousTo)).length,
      pending: present.filter(employee => onboardingPending(employee, to)).length,
      atStart: headcountOn(previousTo, scoped).length,
      transfers: countEvents("Transfer"), promotions: countEvents("Promotion"), confirmations: countEvents("Confirmation"),
      becameInactive: present.filter(employee => employee.inactiveSince && employee.inactiveSince >= from && employee.inactiveSince <= to).length,
      pendingTransfers: TRANSFERS.filter(transfer => transfer.status === "Pending Approval" && scopedIds.has(transfer.employeeId)).length,
      growth: months.map(period => ({ month: shortPeriodLabel(period), employees: headcountOn(lastDayOf(period), scoped).length })),
      movement: months.map(period => {
        const [start, end] = [firstDayOf(period), lastDayOf(period)];
        return {
          month: shortPeriodLabel(period),
          joined: scoped.filter(employee => joinedBetween(employee, start, end)).length,
          left: scoped.filter(employee => leftBetween(employee, start, end)).length,
          transfers: countEvents("Transfer", start, end),
        };
      }),
      country: countBy(present, employee => employee.country), branch: countBy(present, employee => employee.branch),
      department: countBy(present, employee => employee.department), gender: countBy(present, employee => employee.gender),
      cadre: countBy(present, employee => cadreShortName(employee.cadre)),
    };
  }, [employeeRecords, filters, from, to, dateRange]);

  const setFilter = (key: FilterKey, values: string[]) => {
    setFilters(current => {
      const next = { ...current, [key]: values };
      if (key === "country") return { ...next, branch: [] };
      return next;
    });
  };
  const handleDashboardScroll = (event: React.UIEvent<HTMLElement>) => {
    const currentScrollTop = event.currentTarget.scrollTop;
    const delta = currentScrollTop - lastScrollTopRef.current;
    if (Math.abs(delta) < 1) return;

    const direction = delta > 0 ? "down" : "up";
    if (direction !== scrollDirectionRef.current) {
      scrollDirectionRef.current = direction;
      scrollDistanceRef.current = 0;
    }
    scrollDistanceRef.current += Math.abs(delta);
    lastScrollTopRef.current = currentScrollTop;

    if (currentScrollTop <= 8) {
      setFiltersVisible(true);
      scrollDistanceRef.current = 0;
      return;
    }
    if (scrollDistanceRef.current < 20) return;

    if (direction === "up") {
      setFiltersVisible(true);
    } else {
      const focusInsideFilters = keyboardFilterFocusRef.current && (filterRegionRef.current?.contains(document.activeElement) ?? false);
      if (!filterPopoverOpen && !focusInsideFilters) setFiltersVisible(false);
    }
    scrollDistanceRef.current = 0;
  };
  const activeFilterCount = FILTER_META.reduce((count, item) => count + filters[item.key].length, 0);
  const panelOpen = filtersVisible && !panelHidden;
  const defaultRangeSelected = serialFor(dateRange.start) === serialFor(DEFAULT_RANGE.start) && serialFor(dateRange.end) === serialFor(DEFAULT_RANGE.end);
  const total = analytics.present.length;
  const periodText = rangeLength(dateRange) === 1 ? periodLabel(dateRange.end) : `${periodLabel(dateRange.start)} to ${periodLabel(dateRange.end)}`;
  const employmentTypeChart = [
    { name: "Fulltime", value: analytics.fulltime, color: LEAD },
    { name: "Outsourced", value: analytics.outsourced, color: SECOND },
  ];
  const genderChart = analytics.gender.map((item, index) => ({ ...item, color: [LEAD, SECOND][index % 2] }));
  const asOf = formatDate(to);
  const turnover = (analytics.left / Math.max(1, (analytics.atStart + total) / 2)) * 100;
  const net = analytics.joins.length - analytics.left;
  const kpis = [
    {
      label: "Total Employees", value: total, compare: `${analytics.active.length} active · ${analytics.inactive} inactive`, icon: UsersRound,
      info: `Everyone who worked here on ${asOf}. Each person counts once. People who have left are not counted.`,
    },
    {
      label: "Fulltime Employees", value: analytics.fulltime, compare: `${percentOf(analytics.fulltime, total)}% of total`, icon: Users,
      info: "People the company hires and pays itself. They are part of Total Employees.",
    },
    {
      label: "Outsourced Employees", value: analytics.outsourced, compare: `${percentOf(analytics.outsourced, total)}% of total`, icon: BriefcaseBusiness,
      info: "People sent and paid by another company. They are part of Total Employees.",
    },
    {
      label: "Active Employees", value: analytics.active.length, compare: `${percentOf(analytics.active.length, total)}% of total`, icon: UserCheck,
      info: `People who were active at work on ${asOf}. Everyone else still works here but is away for now.`,
    },
    {
      label: "Employees on Leave", value: analytics.onLeave, compare: `${percentOf(analytics.onLeave, analytics.active.length)}% of active`, icon: UserMinus,
      info: `Active people who were on approved leave on ${asOf}.`,
    },
    {
      label: "New Hires", value: analytics.joins.length, compare: `${analytics.previousJoins} in prior period`, icon: UserPlus,
      info: `People who started working here in ${periodText}.`,
    },
    {
      label: "Employee Exits", value: analytics.left, compare: `${analytics.previousLeft} in prior period`, icon: TrendingDown,
      info: `People whose last day at work was in ${periodText}.`,
    },
    {
      label: "Pending Onboarding", value: analytics.pending, compare: "Requires HR follow-up", icon: CircleAlert,
      info: `New people who had not finished their starting steps by ${asOf}.`,
    },
  ];
  const movementTiles = [
    { label: "On record at start", value: analytics.atStart.toLocaleString(), info: `How many people worked here just before ${formatDate(from)}.` },
    { label: "Joined", value: `+${analytics.joins.length.toLocaleString()}`, info: "People who started in this time. Same as New Hires." },
    { label: "Left", value: `−${analytics.left.toLocaleString()}`, info: "People who left in this time. Same as Employee Exits." },
    { label: "On record at end", value: total.toLocaleString(), info: "Start number, plus people who joined, minus people who left." },
    { label: "Transfers", value: analytics.transfers.toLocaleString(), info: "People who moved to another team or office. The total stays the same." },
    { label: "Promotions", value: analytics.promotions.toLocaleString(), info: "People who moved up to a higher level. The total stays the same." },
    { label: "Confirmations", value: analytics.confirmations.toLocaleString(), info: "People who passed their first six months and became permanent." },
    { label: "Moved to inactive", value: analytics.becameInactive.toLocaleString(), info: "People who went away for now, like on long leave. They still count as staff." },
  ];
  const structure: Array<[string, number, string]> = [
    ["Countries", distinct(analytics.present, "country"), "all-employees"],
    ["Branches", distinct(analytics.present, "branch"), "branch"],
    ["Departments", distinct(analytics.present, "department"), "department"],
    ["Divisions", distinct(analytics.present, "division"), "division"],
    ["Teams", distinct(analytics.present, "team"), "setup-teams"],
  ];
  const recent = [...analytics.joins].sort((a, b) => b.joinDate.localeCompare(a.joinDate));
  const recentPageSize = 4;
  const recentPages = Math.max(1, Math.ceil(recent.length / recentPageSize));
  const safeRecentPage = Math.min(recentPage, recentPages);
  const visibleRecent = recent.slice((safeRecentPage - 1) * recentPageSize, safeRecentPage * recentPageSize);
  const countWhere = (matches: (employee: Employee) => boolean) => analytics.present.filter(matches).length;
  const dueWithin = (date: string | null, days: number) => Boolean(date && date > to && date <= addDays(to, days));
  const alerts = [
    { title: "Incomplete Employee Profiles", count: countWhere(employee => employee.profile < 100), description: "Core biodata or employment details are incomplete.", level: "Pending", target: "all-employees" },
    { title: "Pending Onboarding", count: analytics.pending, description: "New starters have outstanding onboarding steps.", level: "Pending", target: "all-employees" },
    { title: "Probation Completion", count: countWhere(employee => dueWithin(employee.probationEnd, 30)), description: "Probation reviews are due within the next 30 days.", level: "Info", target: "all-employees" },
    { title: "Employees Serving Notice", count: countWhere(employee => dueWithin(employee.lastWorkingDay, 60)), description: "Handover and exit clearance are due before their last working day.", level: "Urgent", target: "all-employees" },
    { title: "Missing Employee Documents", count: countWhere(employee => employee.documentStatus === "Missing"), description: "Required identity or employment files are missing.", level: "Pending", target: "all-employees" },
    { title: "Without Assigned Departments", count: countWhere(employee => !employee.department), description: "Every employee has a department assigned.", level: "Info", target: "department" },
    { title: "Without Reporting Managers", count: countWhere(employee => !employee.managerId && employee.jobRole !== "Managing Director" && !employee.exitDate), description: "Reporting relationships have not been assigned.", level: "Pending", target: "all-employees" },
    { title: "Pending Employee Transfers", count: analytics.pendingTransfers, description: "Transfer requests are awaiting HR action.", level: "Info", target: "transfer" },
  ];
  return (
    <div
      className={`flex h-full flex-col overflow-hidden ${THEME_SCOPE}`}
      style={{ background: C.bg, color: C.tertiary400 }}
    >
      <div className={`${viewMode === "mobile" ? "px-3" : "px-6"} flex-shrink-0 border-b border-border bg-white py-2`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5"><BackButton showLabel className="mr-1" /><Button type="button" variant="ghost" size="sm" onClick={onBack}>Dashboard</Button><ChevronRight className="size-3" /><strong className="text-[13px]">Employee</strong></div>
          <div className="flex flex-wrap items-center gap-2">
            {panelHidden && (activeFilterCount > 0 || !defaultRangeSelected) && (
              <span className="text-[11px]" style={{ color: C.tertiary400 }} aria-live="polite">Your filters still apply</span>
            )}
            <Button type="button" variant={panelHidden ? "soft" : "outline"} size="sm" className="h-8 text-[11px]" aria-pressed={panelHidden} aria-controls="employee-filters-panel" onClick={togglePanelHidden}
              title={panelHidden ? "Show the filters panel again." : "Keep the filters panel out of the way. Your filters still apply."}>
              {panelHidden ? <SlidersHorizontal /> : <EyeOff />} {panelHidden ? "Show filters panel" : "Hide filters panel"}
            </Button>
            {navigationControl}
          </div>
        </div>
        {horizontalNavigation}
      </div>

      <div
        ref={filterRegionRef}
        id="employee-filters-panel"
        className="grid flex-shrink-0 transition-[grid-template-rows,opacity] duration-300 ease-out"
        style={{ gridTemplateRows: panelOpen ? "1fr" : "0fr", opacity: panelOpen ? 1 : 0 }}
        aria-hidden={panelHidden || undefined}
        {...(panelHidden ? { inert: "" } as Record<string, string> : {})}
        onFocusCapture={() => { if (!panelHidden) setFiltersVisible(true); }}
        onPointerDownCapture={() => { keyboardFilterFocusRef.current = false; }}
        onKeyDownCapture={() => { keyboardFilterFocusRef.current = true; }}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) keyboardFilterFocusRef.current = false;
        }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={`${viewMode === "mobile" ? "px-3" : "px-6"} border-b border-border bg-white py-3`}>
            <div className="mx-auto w-full max-w-[1440px]">
              <SectionHeader title="Global workforce filters" description="Combine organisational scope and reporting period filters." info="Pick filters to see only some people. Everything on this page changes to match." action={<Button type="button" variant="ghost" size="sm" disabled={activeFilterCount === 0 && defaultRangeSelected} onClick={() => { setFilters(EMPTY_FILTERS); setDateRange(DEFAULT_RANGE); }}><RefreshCcw /> Reset all</Button>} />
              <div className="flex flex-wrap gap-2">
                {FILTER_META.map(item => <MultiFilter key={item.key} label={item.label} options={options[item.key]} selected={filters[item.key]} onChange={values => setFilter(item.key, values)} onOpenChange={setFilterPopoverOpen} />)}
                <DateRangeFilter value={dateRange} onChange={setDateRange} onOpenChange={setFilterPopoverOpen} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
                <Filter className="size-3" style={{ color: C.tertiary400 }} />
                <span className="text-[12px]" style={{ color: C.tertiary400 }}>{activeFilterCount ? `${activeFilterCount} active selections` : "Organisation-wide view"}</span>
                {FILTER_META.flatMap(item => filters[item.key].map(value => (
                  <Button key={`${item.key}-${value}`} type="button" variant="soft" size="sm" className="h-6 max-w-40 px-2 text-[11px]" onClick={() => setFilter(item.key, filters[item.key].filter(selected => selected !== value))} aria-label={`Remove ${item.label} filter ${value}`}>
                    <span className="truncate">{value}</span> ×
                  </Button>
                )))}
                <span className="text-[11px]" style={{ color: C.tertiary400 }}>Employee directory · {periodText}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className={`${viewMode === "mobile" ? "p-3" : "p-5"} flex-1 overflow-y-auto`} onScroll={handleDashboardScroll}>
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[20px] font-bold" style={{ color: C.tertiary400 }}>Employee Overview</h1>
              <p className="mt-1 max-w-4xl text-[12px]" style={{ color: C.tertiary400 }}>Workforce intelligence across organisational structure, composition, movement, onboarding, and HR activities requiring attention.</p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => onQuickAction("bulk-employees-upload")}><Users /> Bulk Upload</Button>
              <Button type="button" size="sm" onClick={() => onQuickAction("add-employee")}><UserPlus /> Add Employee</Button>
            </div>
          </div>

          <section>
            <SectionHeader title="Workforce Summary" description="Population, employment relationship, and reporting-period movement." action={<SummaryLayoutToggle value={summaryLayout} onChange={changeSummaryLayout} />} />
            {summaryLayout === "2x4" ? (
              // Same eight Employee Overview figures, in the All Employees KPI card style (AllEmployeesPage "Overall" cards):
              // four per row on desktop, two per row on tablets and phones, as on All Employees.
              <div className="grid gap-1.5" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(4, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))" }}>
                {kpis.map(kpi => (
                  <div key={kpi.label} className={`relative min-w-0 ${KPI_CARD_RADIUS.inner} border bg-white px-3 py-2.5 transition-colors hover:border-primary/30`} style={{ borderColor: "var(--c-border-solid)" }}>
                    <button type="button" className={`absolute inset-0 cursor-pointer ${KPI_CARD_RADIUS.inner} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`} onClick={() => onNavigate?.("all-employees")} aria-label={`${kpi.label}: ${kpi.value.toLocaleString()}. View employees`} />
                    <span className="pointer-events-none flex h-full flex-col justify-between gap-1">
                      <span className="flex items-center gap-1 text-[11px] font-semibold leading-tight" style={{ color: C.tertiary400 }}>
                        {kpi.label}<span className="pointer-events-auto relative z-10 inline-flex"><InfoTip className={TIP_TEXT} label={kpi.label}>{kpi.info}</InfoTip></span>
                      </span>
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-baseline gap-1.5">
                          <strong className="text-[20px] leading-none" style={{ color: C.tertiary400 }}>{kpi.value.toLocaleString()}</strong>
                          {/* Phones: the comparison wraps instead of being cut off. */}
                          <span className={`${viewMode === "mobile" ? "" : "truncate "}text-[10px] font-medium leading-tight`} style={{ color: C.tertiary400 }}>{kpi.compare}</span>
                        </span>
                        <span className="flex size-6 flex-shrink-0 items-center justify-center rounded-md bg-muted"><kpi.icon className="size-3.5" style={{ color: C.tertiary400 }} /></span>
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            ) : (
            <div
              className={`grid pb-1 ${viewMode === "desktop" ? "gap-1.5 overflow-x-hidden" : "gap-3 overflow-x-auto"}`}
              style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(8, minmax(0, 1fr))" : "repeat(8, minmax(180px, 1fr))" }}
            >
              {kpis.map(kpi => (
                <div key={kpi.label} className={`relative h-full min-h-28 min-w-0 rounded-[4px] border border-border bg-white transition-colors hover:border-primary/30 ${viewMode === "desktop" ? "p-2" : "p-3"}`}>
                  <button type="button" className="absolute inset-0 cursor-pointer rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => onNavigate?.("all-employees")} aria-label={`${kpi.label}: ${kpi.value.toLocaleString()}. View employees`} />
                  <span className="pointer-events-none flex h-full w-full min-w-0 flex-col justify-between gap-1">
                    <span className="block min-h-7 text-[11px] font-semibold leading-tight" style={{ color: C.tertiary400 }}>
                      {kpi.label.split(" ").slice(0, -1).join(" ")}{" "}
                      <span className="whitespace-nowrap">{kpi.label.split(" ").pop()} <span className="pointer-events-auto inline-flex align-[-2px]"><InfoTip className={TIP_TEXT} label={kpi.label}>{kpi.info}</InfoTip></span></span>
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <strong className="text-[24px] leading-none" style={{ color: C.tertiary400 }}>{kpi.value.toLocaleString()}</strong>
                      <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-md bg-muted"><kpi.icon className="size-4" style={{ color: C.tertiary400 }} /></span>
                    </span>
                    <span className="block text-[10px] font-medium leading-tight" style={{ color: C.tertiary400 }}>{kpi.compare}</span>
                  </span>
                </div>
              ))}
            </div>
            )}
          </section>

          <section>
            <SectionHeader title="Workforce Analytics" description="Composition and distribution across the selected organisational scope." />
            <div className="grid gap-4">
              <div>
                <div
                  className="grid gap-4"
                  style={{ gridTemplateColumns: viewMode === "desktop" ? "minmax(0, 2fr) repeat(2, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "1fr" }}
                >
                  <div className={`${viewMode === "tablet" ? "col-span-2 " : ""}min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white`}>
                    <SectionHeader title="Workforce Growth Trend" description="Workforce population at each reporting month." info="How many people worked here at the end of each month." />
                    <SimpleAreaChart data={analytics.growth} dataKey="employees" xKey="month" height={220} stroke={LEAD} fill={LEAD} fillOpacity={0.06} strokeWidth={1} showGrid showXAxis interactive valueLabel="employees on record" tickColor={C.tertiary400} textColor={C.tertiary400} tooltipTone="dark" gridColor="var(--c-border-solid)" />
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="By Country" />
                    <DistributionBars data={analytics.country} total={total} onSelect={country => setFilter("country", [country])} />
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="By Branch / Location" info="How many people work at each office. Click a bar to see only that office." />
                    <DistributionBars data={analytics.branch} total={total} onSelect={branch => setFilter("branch", [branch])} />
                  </div>
                </div>
              </div>

              <div>
                <div
                  className="grid gap-4"
                  style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(4, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "1fr", rowGap: 24 }}
                >
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="By Department" />
                    <DistributionBars data={analytics.department} total={total} onSelect={department => setFilter("department", [department])} />
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="Employment Type" info="Each person is either Fulltime or Outsourced. Together they make the total." />
                    <div className="flex items-center"><div className="-ml-2 flex-shrink-0"><DonutChart textColor={C.tertiary400} tooltipTone="dark" data={employmentTypeChart} size={viewMode === "tablet" ? 146 : 170} innerRadius={viewMode === "tablet" ? 43 : 50} outerRadius={viewMode === "tablet" ? 65 : 76} startAngle={90} gap={2} valueLabel="employees" /></div>
                    <CompactChartLegend data={employmentTypeChart} onSelect={employmentType => setFilter("employmentType", [employmentType])} /></div>
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="Gender Distribution" />
                    <div className="flex items-center"><div className="-ml-2 flex-shrink-0"><DonutChart textColor={C.tertiary400} tooltipTone="dark" data={genderChart} size={viewMode === "tablet" ? 146 : 170} innerRadius={viewMode === "tablet" ? 43 : 50} outerRadius={viewMode === "tablet" ? 65 : 76} startAngle={90} gap={2} valueLabel="employees" /></div>
                    <CompactChartLegend data={genderChart} onSelect={() => onNavigate?.("all-employees")} /></div>
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="Cadre / Grade" info="How many people are at each job level." />
                    <DistributionBars data={analytics.cadre} total={total} onSelect={() => onNavigate?.("cadre")} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div>
            <div className={`flex gap-4 ${viewMode === "desktop" ? "items-stretch" : "flex-col"}`}>
            <div className={`${viewMode === "desktop" ? "flex-[2]" : ""} min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30`}>
              <SectionHeader
                title="Workforce Movement"
                description={`${periodText} · Net ${net >= 0 ? "+" : "−"}${Math.abs(net)} · Turnover ${turnover.toFixed(1)}%`}
                info="How the number of people changed. Start number, plus joiners, minus leavers, gives the end number. Moves and promotions do not change it."
                action={
                  <div className="flex flex-wrap justify-end gap-3 text-[12px]" style={{ color: C.tertiary400 }}>
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: LEAD }} /> Joined</span>
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: C.tertiary600 }} /> Left</span>
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: C.tertiary300 }} /> Transfers</span>
                  </div>
                }
              />
            <div className={`mb-4 grid gap-2 ${viewMode === "desktop" ? "grid-cols-4" : "grid-cols-2"}`}>
              {movementTiles.map(tile => (
                <div key={tile.label} className="border-l-2 border-primary/30 pl-3">
                  <span className="block text-[11px] font-semibold leading-tight" style={{ color: C.tertiary400 }}>{tile.label} <InfoTip className={TIP_TEXT} label={tile.label}>{tile.info}</InfoTip></span>
                  <strong className="mt-1 block text-[16px]">{tile.value}</strong>
                </div>
              ))}
            </div>
            <MultiAreaChart data={analytics.movement} xKey="month" series={[
              { key: "joined", label: "Joined", stroke: LEAD, fill: LEAD, fillOpacity: 0.06, strokeWidth: 1 },
              { key: "left", label: "Left", stroke: C.tertiary600, fill: C.tertiary600, fillOpacity: 0.04, strokeWidth: 1 },
              { key: "transfers", label: "Transfers", stroke: C.tertiary300, fill: C.tertiary300, fillOpacity: 0.03, strokeWidth: 1 },
            ]} height={viewMode === "desktop" ? 296 : 240} showGrid showXAxis showDots={false} tickColor={C.tertiary400} textColor={C.tertiary400} tooltipTone="dark" gridColor="var(--c-border-solid)" />
            </div>

            <div className={`${viewMode === "desktop" ? "flex-1" : ""} min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30`}>
              <SectionHeader title="Organisation Structure" description="Current organisational footprint within the selected scope." info="How many countries, offices, departments, divisions and teams our people are in." />
            <div className={`grid gap-2 ${viewMode === "tablet" ? "grid-cols-4" : "grid-cols-2"}`}>
              {structure.map(([label, value, target]) => <Button key={label} type="button" variant="ghost" className="h-auto justify-start rounded-lg border border-border p-3 text-left" onClick={() => onNavigate?.(target)}><span><strong className="block text-[18px]">{value}</strong><span className="mt-1 block whitespace-normal text-[11px]" style={{ color: C.tertiary400 }}>{label}</span></span></Button>)}
            </div>
            </div>

            <div className={`${viewMode === "desktop" ? "flex-1" : ""} min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30`}>
              <SectionHeader
                title="Recently Onboarded Employees"
                info="The newest people first. The badge shows how far they are with their starting steps."
                description="Employees who joined during the selected reporting period."
                action={
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="link" size="sm" onClick={() => onNavigate?.("all-employees")}>View All Employees <ChevronRight /></Button>
                    {recentPages > 1 && <>
                      <Button type="button" variant="ghost" size="icon" className="size-7" disabled={safeRecentPage <= 1} onClick={() => setRecentPage(page => Math.max(1, page - 1))} aria-label="Previous recently onboarded page"><ChevronLeft /></Button>
                      <span className="min-w-8 text-center text-[12px]">{safeRecentPage}/{recentPages}</span>
                      <Button type="button" variant="ghost" size="icon" className="size-7" disabled={safeRecentPage >= recentPages} onClick={() => setRecentPage(page => Math.min(recentPages, page + 1))} aria-label="Next recently onboarded page"><ChevronRight /></Button>
                    </>}
                  </div>
                }
              />
            <div className={`grid gap-2 ${viewMode === "tablet" ? "grid-cols-2" : "grid-cols-1"}`}>
              {visibleRecent.length === 0 && <EmptyNote>No employees joined in this period.</EmptyNote>}
              {visibleRecent.map(record => (
                <Button key={record.id} type="button" variant="ghost" className="h-auto justify-start rounded-lg border border-border p-3 text-left" onClick={() => onViewEmployee?.({ name: fullName(record), email: record.email, jobRole: record.jobRole, department: record.department, staffId: record.staffId })}>
                  <EmployeeAvatar name={fullName(record)} src={record.avatar} className="size-10" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <strong className="truncate text-[12px] font-semibold" title={fullName(record)}>{fullName(record)}</strong>
                      <span className="flex-shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">{!onRecord(record, to) ? "Left" : onboardingPending(record, to) ? "In progress" : "Complete"}</span>
                    </span>
                    <span className="mt-1 block truncate text-[11px]" style={{ color: C.tertiary400 }} title={`${record.staffId} · ${record.department} · ${record.category}`}>{record.staffId} · {record.department} · {record.category}</span>
                    <span className="mt-1 block truncate text-[11px]" style={{ color: C.tertiary400 }}>{record.branch} · {formatDate(record.joinDate)}</span>
                  </span>
                </Button>
              ))}
            </div>
            </div>
            </div>
          </div>

          <Surface>
            <SectionHeader title="HR Alerts & Attention Required" description="Employee records and workflows requiring administrative review." info="Things that need a look, counted at the end of the period." />
            <div className={`grid gap-3 ${viewMode === "desktop" ? "grid-cols-4" : viewMode === "tablet" ? "grid-cols-2" : "grid-cols-1"}`}>
              {alerts.map(alert => {
                const icon = alert.level === "Urgent" ? AlertCircle : alert.level === "Pending" ? CircleAlert : ShieldCheck;
                const Icon = icon;
                const priorityColor = alert.level === "Urgent" ? S.error : alert.level === "Pending" ? S.warning : S.info;
                const priorityBackground = alert.level === "Urgent" ? S.error50 : alert.level === "Pending" ? S.warning50 : S.info50;
                return (
                  <Button key={alert.title} type="button" variant="ghost" className="h-auto min-h-28 items-start justify-start rounded-lg border border-border p-3 text-left hover:border-primary/30" onClick={() => onNavigate?.(alert.target)} aria-label={`${alert.title}: ${alert.count} records, ${alert.level} priority`}>
                    <Icon className="mt-0.5 size-4" style={{ color: priorityColor }} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2"><strong className="whitespace-normal text-[12px]" style={{ color: C.tertiary400 }}>{alert.title}</strong><b className="text-[16px]" style={{ color: C.tertiary400 }}>{alert.count}</b></span>
                      <span className="mt-2 block whitespace-normal text-[11px] font-normal leading-relaxed" style={{ color: C.tertiary400 }}>{alert.description}</span>
                      <span className="mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: priorityBackground, color: priorityColor }}>{alert.level}</span>
                    </span>
                  </Button>
                );
              })}
            </div>
          </Surface>
        </div>
      </main>
    </div>
  );
}
