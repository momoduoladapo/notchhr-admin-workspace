import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Filter,
  RefreshCcw,
  ShieldCheck,
  TrendingDown,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { DonutChart, MultiAreaChart, SimpleAreaChart } from "./lib/charts";
import { C, S, type ViewMode } from "./tokens";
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

type Period = { month: number; year: number };
type DateRange = { start: Period; end: Period };
type FilterKey = "country" | "entity" | "branch" | "businessUnit" | "department" | "division" | "employmentType" | "category" | "employmentStatus";
type WorkforceRecord = {
  id: number;
  name: string;
  employeeId: string;
  country: string;
  entity: string;
  branch: string;
  businessUnit: string;
  department: string;
  division: string;
  team: string;
  employmentType: string;
  category: string;
  gender: string;
  cadre: string;
  joinSerial: number;
  exitSerial: number | null;
  profileComplete: boolean;
  documentsComplete: boolean;
  managerAssigned: boolean;
  onboardingComplete: boolean;
};

const CURRENT_PERIOD: Period = { month: 10, year: 2026 };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = MONTHS.map(month => month.slice(0, 3));
const DEFAULT_RANGE: DateRange = { start: { month: 11, year: 2025 }, end: CURRENT_PERIOD };

const COUNTRY_STRUCTURE = [
  { country: "Nigeria", entities: ["NotchHR Nigeria Ltd", "NotchHR Services NG"], branches: ["Lagos HQ", "Abuja", "Port Harcourt"] },
  { country: "Ghana", entities: ["NotchHR Ghana Ltd"], branches: ["Accra", "Kumasi"] },
  { country: "Kenya", entities: ["NotchHR East Africa Ltd"], branches: ["Nairobi", "Mombasa"] },
  { country: "South Africa", entities: ["NotchHR Southern Africa Ltd"], branches: ["Johannesburg", "Cape Town"] },
] as const;
const DEPARTMENTS = ["Engineering", "Operations", "Sales", "Finance", "People & Culture", "Design", "Compliance", "Customer Success"];
const BUSINESS_UNITS = ["Technology", "Corporate Services", "Commercial", "Customer Operations"];
const DIVISIONS = ["Product & Technology", "Growth", "Operations", "Governance"];
const TEAMS = ["Platform", "Product Experience", "Enterprise Sales", "Payroll Operations", "People Operations", "Risk", "Customer Delivery"];
const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Temporary", "Contract"];
const CATEGORIES = ["Direct", "Outsourced", "Contractor", "Consultant"];
const CADRES = ["Executive", "Management", "Senior Professional", "Professional", "Associate", "Entry Level"];
const GENDERS = ["Female", "Male", "Unspecified"];
const KNOWN_PEOPLE = [
  "Hannah Ferdi", "Gemini Gem", "Grace Shark", "Joy Chuks", "Joy Joe", "Dafe Ogu",
  "Amara Musa", "Tolu Kalu", "Ngozi Eze", "Bright Mensah", "Fatima Bello", "Kemi Adeyemi",
];
const FIRST_NAMES = ["Ada", "Amina", "Chinedu", "Daniel", "David", "Emeka", "Funke", "Grace", "Ibrahim", "Kelvin", "Mariam", "Samuel", "Tolu", "Zainab"];
const LAST_NAMES = ["Adebayo", "Bello", "Eze", "Ibrahim", "Lawal", "Mensah", "Musa", "Nwosu", "Okafor", "Okeke", "Udo"];

const serialFor = (period: Period) => period.year * 12 + period.month;
const periodFor = (serial: number): Period => ({ month: ((serial % 12) + 12) % 12, year: Math.floor(serial / 12) });
const offsetPeriod = (period: Period, offset: number) => periodFor(serialFor(period) + offset);
const periodLabel = (period: Period) => `${MONTHS[period.month]} ${period.year}`;
const shortPeriodLabel = (period: Period) => `${MONTHS_SHORT[period.month]} ${String(period.year).slice(-2)}`;
const rangeLength = (range: DateRange) => serialFor(range.end) - serialFor(range.start) + 1;

function createWorkforce(): WorkforceRecord[] {
  const current = serialFor(CURRENT_PERIOD);
  return Array.from({ length: 1500 }, (_, index) => {
    const id = index + 1;
    const location = COUNTRY_STRUCTURE[index % COUNTRY_STRUCTURE.length];
    const categoryRoll = index % 100;
    const category = categoryRoll < 80 ? "Direct" : categoryRoll < 93 ? "Outsourced" : categoryRoll < 98 ? "Contractor" : "Consultant";
    const joinSerial = current - ((index * 7 + index % 11) % 60);
    const exitSerial = index % 11 === 0 ? joinSerial + 12 + ((index * 5) % 34) : null;
    const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(index * 3) % LAST_NAMES.length];
    return {
      id,
      name: KNOWN_PEOPLE[index] ?? `${firstName} ${lastName}`,
      employeeId: `NHR-${String(id).padStart(5, "0")}`,
      country: location.country,
      entity: location.entities[index % location.entities.length],
      branch: location.branches[(index * 2) % location.branches.length],
      businessUnit: BUSINESS_UNITS[(index * 3) % BUSINESS_UNITS.length],
      department: DEPARTMENTS[(index * 5) % DEPARTMENTS.length],
      division: DIVISIONS[(index * 7) % DIVISIONS.length],
      team: TEAMS[(index * 11) % TEAMS.length],
      employmentType: category === "Direct" ? EMPLOYMENT_TYPES[index % 3] : "Contract",
      category,
      gender: GENDERS[index % 17 === 0 ? 2 : index % 2],
      cadre: CADRES[(index * 5) % CADRES.length],
      joinSerial,
      exitSerial,
      profileComplete: index % 13 !== 0,
      documentsComplete: index % 17 !== 0,
      managerAssigned: index % 19 !== 0,
      onboardingComplete: index % 23 !== 0,
    };
  });
}

const WORKFORCE = createWorkforce();

const FILTER_META: Array<{ key: FilterKey; label: string }> = [
  { key: "country", label: "Country" },
  { key: "entity", label: "Legal Entity" },
  { key: "branch", label: "Branch / Location" },
  { key: "businessUnit", label: "Business Unit" },
  { key: "department", label: "Department" },
  { key: "division", label: "Division" },
  { key: "employmentType", label: "Employment Type" },
  { key: "category", label: "Workforce Category" },
  { key: "employmentStatus", label: "Employment Status" },
];

const EMPTY_FILTERS: Record<FilterKey, string[]> = {
  country: [], entity: [], branch: [], businessUnit: [], department: [], division: [],
  employmentType: [], category: [], employmentStatus: [],
};

function statusAt(record: WorkforceRecord, endSerial: number) {
  if (record.joinSerial > endSerial) return "Not Started";
  if (record.exitSerial !== null && record.exitSerial <= endSerial) return "Exited";
  if (!record.onboardingComplete && record.joinSerial >= endSerial - 2) return "Pending Onboarding";
  if ((record.id + endSerial) % 47 === 0) return "On Leave";
  return "Active";
}

function matchesScope(record: WorkforceRecord, filters: Record<FilterKey, string[]>, endSerial: number) {
  return FILTER_META.every(({ key }) => {
    const selected = filters[key];
    if (selected.length === 0) return true;
    const value = key === "employmentStatus" ? statusAt(record, endSerial) : record[key];
    return selected.includes(String(value));
  });
}

function countBy(records: WorkforceRecord[], field: keyof WorkforceRecord) {
  const counts = new Map<string, number>();
  records.forEach(record => counts.set(String(record[field]), (counts.get(String(record[field])) ?? 0) + 1));
  return [...counts.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

function formatTrend(current: number, previous: number) {
  if (previous === 0) return current === 0 ? "—" : "+100%";
  const change = ((current - previous) / previous) * 100;
  if (Math.abs(change) < 0.05) return "—";
  return `${change > 0 ? "+" : ""}${change.toFixed(1)}%`;
}

function Surface({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-xl border border-border bg-white p-4 ${className}`}>{children}</section>;
}

function SectionHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <span className="block text-[12px] font-bold" style={{ color: C.tertiary400 }}>{title}</span>
        {description && <span className="mt-0.5 block text-[9px]" style={{ color: C.tertiary400 }}>{description}</span>}
      </div>
      {action}
    </div>
  );
}

function MultiFilter({ label, options, selected, onChange, onOpenChange }: { label: string; options: string[]; selected: string[]; onChange: (values: string[]) => void; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={nextOpen => {
      setOpen(nextOpen);
      onOpenChange?.(nextOpen);
    }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 max-w-44 justify-between gap-2 rounded-lg px-2.5 text-[9px]">
          <span className="truncate">{label}{selected.length ? ` · ${selected.length}` : ""}</span><ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 rounded-xl p-2 font-['Poppins']">
        <Button type="button" variant={selected.length === 0 ? "soft" : "ghost"} size="sm" className="mb-1 w-full justify-start text-[10px]" onClick={() => onChange([])}>All {label}</Button>
        <div className="max-h-56 overflow-y-auto">
          {options.map(option => {
            const checked = selected.includes(option);
            return (
              <Button key={option} type="button" variant="ghost" size="sm" className="w-full justify-start text-[10px]" onClick={() => onChange(checked ? selected.filter(value => value !== option) : [...selected, option])}>
                <Checkbox checked={checked} aria-label={`Filter ${label} by ${option}`} tabIndex={-1} /> <span className="truncate">{option}</span>
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function DateRangeFilter({ value, onChange, onOpenChange }: { value: DateRange; onChange: (range: DateRange) => void; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const duration = rangeLength(value);
  return (
    <Popover open={open} onOpenChange={nextOpen => {
      setOpen(nextOpen);
      onOpenChange?.(nextOpen);
    }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 min-w-44 justify-between rounded-lg text-[9px]">
          <CalendarDays className="size-3" /> {shortPeriodLabel(value.start)} – {shortPeriodLabel(value.end)} <ChevronDown className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 rounded-xl p-3 font-['Poppins']">
        <span className="mb-2 block text-[9px] font-semibold" style={{ color: C.tertiary400 }}>Reporting period</span>
        <div className="mb-3 grid grid-cols-4 gap-1">
          {[1, 3, 6, 12].map(months => <Button key={months} type="button" variant={duration === months ? "soft" : "ghost"} size="sm" className="h-7 text-[9px]" onClick={() => onChange({ start: offsetPeriod(value.end, -(months - 1)), end: value.end })}>{months}M</Button>)}
        </div>
        <div className="mb-2 flex items-center justify-between">
          <Button type="button" variant="ghost" size="icon" className="size-7" onClick={() => {
            const end = { ...value.end, year: value.end.year - 1 };
            onChange({ start: offsetPeriod(end, -(duration - 1)), end });
          }} aria-label="Previous year"><ChevronLeft /></Button>
          <span className="text-[11px] font-bold">{value.end.year}</span>
          <Button type="button" variant="ghost" size="icon" className="size-7" onClick={() => {
            const end = { ...value.end, year: value.end.year + 1 };
            onChange({ start: offsetPeriod(end, -(duration - 1)), end });
          }} aria-label="Next year"><ChevronRight /></Button>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {MONTHS.map((month, index) => <Button key={month} type="button" variant={value.end.month === index ? "soft" : "ghost"} size="sm" className="h-7 text-[9px]" onClick={() => {
            const end = { month: index, year: value.end.year };
            onChange({ start: offsetPeriod(end, -(duration - 1)), end });
            setOpen(false);
          }}>{MONTHS_SHORT[index]}</Button>)}
        </div>
        <Button type="button" variant="soft" size="sm" className="mt-3 w-full text-[9px]" onClick={() => { onChange(DEFAULT_RANGE); setOpen(false); }}>Reset to current reporting period</Button>
      </PopoverContent>
    </Popover>
  );
}

function DistributionBars({ data, total, onSelect }: { data: Array<{ name: string; value: number }>; total: number; onSelect?: (name: string) => void }) {
  return (
    <div className="grid gap-3">
      {data.slice(0, 6).map(item => {
        const percentage = total ? Math.round((item.value / total) * 100) : 0;
        return (
          <Button key={item.name} type="button" variant="ghost" className="h-auto w-full justify-start p-0 text-left" onClick={() => onSelect?.(item.name)}>
            <span className="block w-full">
              <span className="mb-1 flex items-center justify-between gap-3 text-[9px]"><span className="truncate font-medium">{item.name}</span><strong>{item.value.toLocaleString()}</strong></span>
              <span className="block h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} /></span>
            </span>
          </Button>
        );
      })}
    </div>
  );
}

function CompactChartLegend({ data, onSelect }: { data: Array<{ name: string; value: number; color: string }>; onSelect?: (name: string) => void }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="grid min-w-0 flex-1 gap-1">
      {data.map(item => (
        <Button key={item.name} type="button" variant="ghost" size="sm" className="h-8 min-w-0 justify-start gap-2 px-1 text-[9px]" onClick={() => onSelect?.(item.name)}>
          <span className="size-2 flex-shrink-0 rounded-full" style={{ background: item.color }} />
          <span className="truncate">{item.name}</span>
          <strong>{total ? Math.round((item.value / total) * 100) : 0}%</strong>
        </Button>
      ))}
    </div>
  );
}

export function EmployeeModulePage({
  onBack,
  onQuickAction,
  onViewEmployee,
  onNavigate,
  viewMode = "desktop",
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
  const [filtersVisible, setFiltersVisible] = useState(true);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const filterRegionRef = useRef<HTMLDivElement>(null);
  const keyboardFilterFocusRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const scrollDistanceRef = useRef(0);
  const scrollDirectionRef = useRef<"up" | "down">("up");
  const endSerial = serialFor(dateRange.end);
  const startSerial = serialFor(dateRange.start);

  const options = useMemo(() => {
    const countryScoped = filters.country.length ? WORKFORCE.filter(record => filters.country.includes(record.country)) : WORKFORCE;
    return {
      country: [...new Set(WORKFORCE.map(record => record.country))].sort(),
      entity: [...new Set(countryScoped.map(record => record.entity))].sort(),
      branch: [...new Set(countryScoped.map(record => record.branch))].sort(),
      businessUnit: BUSINESS_UNITS.slice(),
      department: DEPARTMENTS.slice(),
      division: DIVISIONS.slice(),
      employmentType: EMPLOYMENT_TYPES.slice(),
      category: CATEGORIES.slice(),
      employmentStatus: ["Active", "On Leave", "Pending Onboarding", "Exited"],
    };
  }, [filters.country]);

  const analytics = useMemo(() => {
    const scoped = WORKFORCE.filter(record => matchesScope(record, filters, endSerial));
    const present = scoped.filter(record => record.joinSerial <= endSerial && (record.exitSerial === null || record.exitSerial > endSerial));
    const direct = present.filter(record => record.category === "Direct");
    const outsourced = present.filter(record => record.category === "Outsourced");
    const contractors = present.filter(record => record.category === "Contractor" || record.category === "Consultant");
    const hires = scoped.filter(record => record.joinSerial >= startSerial && record.joinSerial <= endSerial);
    const exits = scoped.filter(record => record.exitSerial !== null && record.exitSerial >= startSerial && record.exitSerial <= endSerial);
    const onLeave = direct.filter(record => statusAt(record, endSerial) === "On Leave");
    const active = direct.filter(record => statusAt(record, endSerial) === "Active");
    const pending = present.filter(record => statusAt(record, endSerial) === "Pending Onboarding");
    const months = Array.from({ length: rangeLength(dateRange) }, (_, index) => offsetPeriod(dateRange.start, index));
    const previousEnd = startSerial - 1;
    const previousStart = previousEnd - months.length + 1;
    const previousPresent = scoped.filter(record => record.joinSerial <= previousEnd && (record.exitSerial === null || record.exitSerial > previousEnd));
    const previousHires = scoped.filter(record => record.joinSerial >= previousStart && record.joinSerial <= previousEnd);
    const previousExits = scoped.filter(record => record.exitSerial !== null && record.exitSerial >= previousStart && record.exitSerial <= previousEnd);
    const growth = months.map(period => {
      const serial = serialFor(period);
      return { month: shortPeriodLabel(period), employees: scoped.filter(record => record.joinSerial <= serial && (record.exitSerial === null || record.exitSerial > serial)).length };
    });
    const movement = months.map(period => {
      const serial = serialFor(period);
      const monthHires = scoped.filter(record => record.joinSerial === serial).length;
      const monthExits = scoped.filter(record => record.exitSerial === serial).length;
      return { month: shortPeriodLabel(period), hires: monthHires, exits: monthExits, transfers: Math.max(0, Math.round((monthHires + monthExits) * 0.35)) };
    });
    return {
      scoped, present, direct, outsourced, contractors, hires, exits, onLeave, active, pending, growth, movement,
      previousPresent: previousPresent.length, previousHires: previousHires.length, previousExits: previousExits.length,
      country: countBy(present, "country"), branch: countBy(present, "branch"), department: countBy(present, "department"),
      employmentType: countBy(present, "employmentType"), gender: countBy(present, "gender"), cadre: countBy(present, "cadre"),
    };
  }, [filters, startSerial, endSerial, dateRange]);

  const setFilter = (key: FilterKey, values: string[]) => {
    setFilters(current => {
      const next = { ...current, [key]: values };
      if (key === "country") return { ...next, entity: [], branch: [] };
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
  const defaultRangeSelected = serialFor(dateRange.start) === serialFor(DEFAULT_RANGE.start) && serialFor(dateRange.end) === serialFor(DEFAULT_RANGE.end);
  const nonDirect = analytics.outsourced.length + analytics.contractors.length;
  const employmentTypeChart = analytics.employmentType.map((item, index) => ({ ...item, color: [C.magenta, C.tertiary400, C.tertiary300, C.tertiary200][index % 4] }));
  const genderChart = analytics.gender.map((item, index) => ({ ...item, color: [C.magenta, C.tertiary400, C.tertiary300][index % 3] }));
  const kpis = [
    { label: "Total Workforce", value: analytics.present.length, compare: formatTrend(analytics.present.length, analytics.previousPresent), icon: UsersRound, target: "all-employees" },
    { label: "Direct Employees", value: analytics.direct.length, compare: `${Math.round((analytics.direct.length / Math.max(1, analytics.present.length)) * 100)}% of workforce`, icon: Users, target: "all-employees" },
    { label: "Outsourced Employees", value: analytics.outsourced.length, compare: `${nonDirect.toLocaleString()} non-direct workers`, icon: BriefcaseBusiness, target: "all-employees" },
    { label: "Active Employees", value: analytics.active.length, compare: `${analytics.onLeave.length} currently on leave`, icon: UserCheck, target: "all-employees" },
    { label: "Employees on Leave", value: analytics.onLeave.length, compare: `${Math.round((analytics.onLeave.length / Math.max(1, analytics.direct.length)) * 100)}% of direct employees`, icon: UserMinus, target: "all-employees" },
    { label: "New Hires", value: analytics.hires.length, compare: formatTrend(analytics.hires.length, analytics.previousHires), icon: UserPlus, target: "all-employees" },
    { label: "Employee Exits", value: analytics.exits.length, compare: formatTrend(analytics.exits.length, analytics.previousExits), icon: TrendingDown, target: "all-employees" },
    { label: "Pending Onboarding", value: analytics.pending.length, compare: "Requires HR follow-up", icon: CircleAlert, target: "all-employees" },
  ];
  const movementTotals = analytics.movement.reduce((totals, item) => ({ hires: totals.hires + item.hires, exits: totals.exits + item.exits, transfers: totals.transfers + item.transfers }), { hires: 0, exits: 0, transfers: 0 });
  const netGrowth = movementTotals.hires - movementTotals.exits;
  const turnoverRate = analytics.direct.length ? (movementTotals.exits / analytics.direct.length) * 100 : 0;
  const structure = [
    ["Legal Entities", new Set(analytics.present.map(record => record.entity)).size, "all-employees"],
    ["Countries", new Set(analytics.present.map(record => record.country)).size, "all-employees"],
    ["Branches", new Set(analytics.present.map(record => record.branch)).size, "branch"],
    ["Departments", new Set(analytics.present.map(record => record.department)).size, "department"],
    ["Business Units", new Set(analytics.present.map(record => record.businessUnit)).size, "business-unit"],
    ["Divisions", new Set(analytics.present.map(record => record.division)).size, "division"],
    ["Teams", new Set(analytics.present.map(record => record.team)).size, "setup-teams"],
  ] as const;
  const recent = [...analytics.hires].sort((a, b) => b.joinSerial - a.joinSerial);
  const recentPageSize = 4;
  const recentPages = Math.max(1, Math.ceil(recent.length / recentPageSize));
  const safeRecentPage = Math.min(recentPage, recentPages);
  const visibleRecent = recent.slice((safeRecentPage - 1) * recentPageSize, safeRecentPage * recentPageSize);
  const alerts = [
    { title: "Incomplete Employee Profiles", count: analytics.present.filter(record => !record.profileComplete).length, description: "Core biodata or employment details are incomplete.", level: "Pending", target: "all-employees" },
    { title: "Pending Onboarding", count: analytics.pending.length, description: "New starters have outstanding onboarding steps.", level: "Pending", target: "all-employees" },
    { title: "Probation Completion", count: analytics.direct.filter(record => endSerial - record.joinSerial >= 4 && endSerial - record.joinSerial <= 6).length, description: "Probation reviews are due within the next 30 days.", level: "Info", target: "all-employees" },
    { title: "Contracts Approaching Expiry", count: analytics.present.filter(record => record.employmentType === "Contract" && record.id % 9 === 0).length, description: "Contract decisions are required within 60 days.", level: "Urgent", target: "all-employees" },
    { title: "Missing Employee Documents", count: analytics.present.filter(record => !record.documentsComplete).length, description: "Required identity or employment files are missing.", level: "Pending", target: "all-employees" },
    { title: "Without Assigned Departments", count: analytics.present.filter(record => record.id % 97 === 0).length, description: "Employees need an organisational assignment.", level: "Urgent", target: "department" },
    { title: "Without Reporting Managers", count: analytics.present.filter(record => !record.managerAssigned).length, description: "Reporting relationships have not been assigned.", level: "Pending", target: "all-employees" },
    { title: "Pending Employee Transfers", count: Math.round(analytics.present.length * 0.012), description: "Transfer requests are awaiting HR action.", level: "Info", target: "transfer" },
  ];
  return (
    <div
      className="flex h-full flex-col overflow-hidden"
      style={{ background: C.bg, color: C.tertiary400, "--primary": C.magenta, "--ring": C.magenta } as React.CSSProperties}
    >
      <div className={`${viewMode === "mobile" ? "px-3" : "px-6"} flex-shrink-0 border-b border-border bg-white py-2`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5"><Button type="button" variant="ghost" size="sm" onClick={onBack}>Dashboard</Button><ChevronRight className="size-3" /><strong className="text-[13px]">Employee</strong></div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div
        ref={filterRegionRef}
        className="grid flex-shrink-0 transition-[grid-template-rows,opacity] duration-300 ease-out"
        style={{ gridTemplateRows: filtersVisible ? "1fr" : "0fr", opacity: filtersVisible ? 1 : 0 }}
        onFocusCapture={() => setFiltersVisible(true)}
        onPointerDownCapture={() => { keyboardFilterFocusRef.current = false; }}
        onKeyDownCapture={() => { keyboardFilterFocusRef.current = true; }}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) keyboardFilterFocusRef.current = false;
        }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={`${viewMode === "mobile" ? "px-3" : "px-6"} border-b border-border bg-white py-3`}>
            <div className="mx-auto w-full max-w-[1440px]">
              <SectionHeader title="Global workforce filters" description="Combine organisational scope and reporting period filters." action={<Button type="button" variant="ghost" size="sm" disabled={activeFilterCount === 0 && defaultRangeSelected} onClick={() => { setFilters(EMPTY_FILTERS); setDateRange(DEFAULT_RANGE); }}><RefreshCcw /> Reset all</Button>} />
              <div className="flex flex-wrap gap-2">
                {FILTER_META.map(item => <MultiFilter key={item.key} label={item.label} options={options[item.key]} selected={filters[item.key]} onChange={values => setFilter(item.key, values)} onOpenChange={setFilterPopoverOpen} />)}
                <DateRangeFilter value={dateRange} onChange={setDateRange} onOpenChange={setFilterPopoverOpen} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
                <Filter className="size-3" style={{ color: C.tertiary400 }} />
                <span className="text-[9px]" style={{ color: C.tertiary400 }}>{activeFilterCount ? `${activeFilterCount} active selections` : "Organisation-wide view"}</span>
                {FILTER_META.flatMap(item => filters[item.key].map(value => (
                  <Button key={`${item.key}-${value}`} type="button" variant="soft" size="sm" className="h-6 max-w-40 px-2 text-[8px]" onClick={() => setFilter(item.key, filters[item.key].filter(selected => selected !== value))} aria-label={`Remove ${item.label} filter ${value}`}>
                    <span className="truncate">{value}</span> ×
                  </Button>
                )))}
                <span className="text-[8px]" style={{ color: C.tertiary300 }}>Illustrative workforce records · {periodLabel(dateRange.start)} to {periodLabel(dateRange.end)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className={`${viewMode === "mobile" ? "p-3" : "p-5"} flex-1 overflow-y-auto`} onScroll={handleDashboardScroll}>
        <div className="mx-auto grid w-full max-w-[1440px] gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[20px] font-bold" style={{ color: C.tertiary400 }}>Employee Overview</h1>
              <p className="mt-1 max-w-3xl text-[10px]" style={{ color: C.tertiary400 }}>Workforce intelligence across organisational structure, composition, movement, onboarding, and HR activities requiring attention.</p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => onQuickAction("bulk-employees-upload")}><Users /> Bulk Upload</Button>
              <Button type="button" size="sm" onClick={() => onQuickAction("add-employee")}><UserPlus /> Add Employee</Button>
            </div>
          </div>

          <section>
            <SectionHeader title="Workforce Summary" description="Population, employment relationship, and reporting-period movement." />
            <div
              className={`grid pb-1 ${viewMode === "desktop" ? "gap-1.5 overflow-x-hidden" : "gap-3 overflow-x-auto"}`}
              style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(8, minmax(0, 1fr))" : "repeat(8, minmax(180px, 1fr))" }}
            >
              {kpis.map(kpi => (
                <Button key={kpi.label} type="button" variant="ghost" className={`h-full min-h-28 min-w-0 justify-start whitespace-normal rounded-[4px] border border-border bg-white text-left hover:border-primary/30 hover:bg-white ${viewMode === "desktop" ? "p-2" : "p-3"}`} onClick={() => onNavigate?.(kpi.target)}>
                  <span className="flex h-full min-w-0 w-full flex-col">
                    <span className="min-w-0">
                      <span className="block whitespace-nowrap text-[10px] font-semibold leading-tight" style={{ color: C.tertiary400 }}>{kpi.label}</span>
                      <strong className="mt-3 block text-[22px] leading-none" style={{ color: C.tertiary400 }}>{kpi.value.toLocaleString()}</strong>
                    </span>
                    <span className="mt-auto flex min-w-0 items-end justify-between gap-2 pt-3">
                      <span className="block min-w-0 whitespace-normal text-left text-[9px] font-medium leading-tight" style={{ color: kpi.compare.startsWith("-") ? S.error : C.tertiary400 }}>{kpi.compare}</span>
                      <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-md bg-muted"><kpi.icon className="size-4" style={{ color: C.tertiary400 }} /></span>
                    </span>
                  </span>
                </Button>
              ))}
            </div>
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
                    <SectionHeader title="Workforce Growth Trend" description="Workforce population at each reporting month." />
                    <SimpleAreaChart data={analytics.growth} dataKey="employees" xKey="month" height={220} stroke={C.magenta} fill={C.magenta} fillOpacity={0.06} strokeWidth={1} showGrid showXAxis interactive tickColor={C.tertiary300} gridColor="var(--c-border-solid)" />
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="By Country" />
                    <DistributionBars data={analytics.country} total={analytics.present.length} onSelect={country => setFilter("country", [country])} />
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="By Branch / Location" />
                    <DistributionBars data={analytics.branch} total={analytics.present.length} onSelect={branch => setFilter("branch", [branch])} />
                  </div>
                </div>
              </div>

              <div>
                <div
                  className="grid gap-4"
                  style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(4, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "1fr" }}
                >
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="By Department" />
                    <DistributionBars data={analytics.department} total={analytics.present.length} onSelect={department => setFilter("department", [department])} />
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="Employment Type" />
                    <div className="flex items-center gap-2"><div className="flex-shrink-0"><DonutChart data={employmentTypeChart} size={170} innerRadius={50} outerRadius={76} startAngle={90} gap={2} /></div>
                    <CompactChartLegend data={employmentTypeChart} onSelect={employmentType => setFilter("employmentType", [employmentType])} /></div>
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="Gender Distribution" />
                    <div className="flex items-center gap-2"><div className="flex-shrink-0"><DonutChart data={genderChart} size={170} innerRadius={50} outerRadius={76} startAngle={90} gap={2} /></div>
                    <CompactChartLegend data={genderChart} onSelect={() => onNavigate?.("all-employees")} /></div>
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 hover:bg-white">
                    <SectionHeader title="Cadre / Grade" />
                    <DistributionBars data={analytics.cadre} total={analytics.present.length} onSelect={() => onNavigate?.("cadre")} />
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
                description="Hires, exits, transfers, and key employee lifecycle activity."
                action={
                  <div className="flex flex-wrap justify-end gap-3 text-[9px]" style={{ color: C.tertiary400 }}>
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: C.magenta }} /> Hires</span>
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: C.tertiary600 }} /> Exits</span>
                    <span className="flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: C.tertiary300 }} /> Transfers</span>
                  </div>
                }
              />
            <div className={`mb-4 grid gap-2 ${viewMode === "desktop" ? "grid-cols-4" : "grid-cols-2"}`}>
              {[
                ["New Hires", movementTotals.hires], ["Employee Exits", movementTotals.exits], ["Transfers", movementTotals.transfers],
                ["Promotions", Math.round(movementTotals.hires * 0.42)], ["Confirmations", Math.round(movementTotals.hires * 0.58)],
                ["Contract Renewals", Math.round(analytics.contractors.length * 0.18)], ["Net Workforce Growth", netGrowth],
                ["Turnover Rate", `${turnoverRate.toFixed(1)}%`],
              ].map(([label, value]) => <div key={label} className="border-l-2 border-primary/30 pl-3"><span className="block text-[8px] font-semibold" style={{ color: C.tertiary400 }}>{label}</span><strong className="mt-1 block text-[16px]">{typeof value === "number" ? value.toLocaleString() : value}</strong></div>)}
            </div>
            <MultiAreaChart data={analytics.movement} xKey="month" series={[
              { key: "hires", stroke: C.magenta, fill: C.magenta, fillOpacity: 0.06, strokeWidth: 1 },
              { key: "exits", stroke: C.tertiary600, fill: C.tertiary600, fillOpacity: 0.04, strokeWidth: 1 },
              { key: "transfers", stroke: C.tertiary300, fill: C.tertiary300, fillOpacity: 0.03, strokeWidth: 1 },
            ]} height={240} showGrid showXAxis showDots={false} tickColor={C.tertiary300} gridColor="var(--c-border-solid)" />
            </div>

            <div className={`${viewMode === "desktop" ? "flex-1" : ""} min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30`}>
              <SectionHeader title="Organisation Structure" description="Current organisational footprint within the selected scope." />
            <div className={`grid gap-2 ${viewMode === "tablet" ? "grid-cols-4" : "grid-cols-2"}`}>
              {structure.map(([label, value, target]) => <Button key={label} type="button" variant="ghost" className="h-auto justify-start rounded-lg border border-border p-3 text-left" onClick={() => onNavigate?.(target)}><span><strong className="block text-[18px]">{value}</strong><span className="mt-1 block whitespace-normal text-[8px]" style={{ color: C.tertiary400 }}>{label}</span></span></Button>)}
            </div>
            </div>

            <div className={`${viewMode === "desktop" ? "flex-1" : ""} min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30`}>
              <SectionHeader
                title="Recently Onboarded Employees"
                description="Employees who joined during the selected reporting period."
                action={
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="link" size="sm" onClick={() => onNavigate?.("all-employees")}>View All Employees <ChevronRight /></Button>
                    {recentPages > 1 && <>
                      <Button type="button" variant="ghost" size="icon" className="size-7" disabled={safeRecentPage <= 1} onClick={() => setRecentPage(page => Math.max(1, page - 1))} aria-label="Previous recently onboarded page"><ChevronLeft /></Button>
                      <span className="min-w-8 text-center text-[9px]">{safeRecentPage}/{recentPages}</span>
                      <Button type="button" variant="ghost" size="icon" className="size-7" disabled={safeRecentPage >= recentPages} onClick={() => setRecentPage(page => Math.min(recentPages, page + 1))} aria-label="Next recently onboarded page"><ChevronRight /></Button>
                    </>}
                  </div>
                }
              />
            <div className={`grid gap-2 ${viewMode === "tablet" ? "grid-cols-2" : "grid-cols-1"}`}>
              {visibleRecent.map(record => (
                <Button key={record.id} type="button" variant="ghost" className="h-auto justify-start rounded-lg border border-border p-3 text-left" onClick={() => onViewEmployee?.({ name: record.name, jobRole: record.department, department: record.department, staffId: record.employeeId })}>
                  <EmployeeAvatar name={record.name} className="size-10" />
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-[10px]">{record.name}</strong>
                    <span className="mt-0.5 block truncate text-[8px]" style={{ color: C.tertiary400 }}>{record.employeeId} · {record.department}</span>
                    <span className="mt-1 block truncate text-[8px]" style={{ color: C.tertiary400 }}>{record.branch} · {record.employmentType} · {periodLabel(periodFor(record.joinSerial))}</span>
                  </span>
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-[8px] font-semibold text-primary">{record.onboardingComplete ? "Complete" : "Pending"}</span>
                </Button>
              ))}
            </div>
            </div>
            </div>
          </div>

          <Surface>
            <SectionHeader title="HR Alerts & Attention Required" description="Employee records and workflows requiring administrative review." />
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
                      <span className="flex items-start justify-between gap-2"><strong className="whitespace-normal text-[9px]" style={{ color: C.tertiary400 }}>{alert.title}</strong><b className="text-[16px]" style={{ color: C.tertiary400 }}>{alert.count}</b></span>
                      <span className="mt-2 block whitespace-normal text-[8px] font-normal leading-relaxed" style={{ color: C.tertiary400 }}>{alert.description}</span>
                      <span className="mt-2 inline-flex rounded-full px-2 py-0.5 text-[8px] font-semibold" style={{ background: priorityBackground, color: priorityColor }}>{alert.level}</span>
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
