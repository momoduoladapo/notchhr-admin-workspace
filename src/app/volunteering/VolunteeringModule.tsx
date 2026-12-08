// NotchHR Volunteering module at /volunteering: the existing Volunteering experience, rebuilt from the
// Test captures. Four pages, as in the Test menu: Dashboard, Categories, Volunteering Event and Event
// Requests. Follows the Attendance module structure (Employee navigation shell, Attendance helpers).
import { useMemo, useState } from "react";
import { BarChart3, CalendarCheck, CalendarDays, ChevronDown, CircleCheck, Clock, Download, Eye, FolderOpen, FolderCheck, FolderX, LayoutDashboard, ListChecks, Pencil, Power, Star, Tags, Trash2, Activity } from "lucide-react";
import { Button } from "../components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { useEmployees } from "../employeeStore";
import { DonutChart } from "../lib/charts";
import { toast } from "../lib/toast";
import { C, type ViewMode } from "../tokens";
import { fullName } from "../workforce";
import { EmptyState, SearchBox, StatCard, StatusPill, Surface, TabBar, TablePagination, cardGrid, cellText, usePagination } from "../attendance/attendanceUi";
import { RowActions } from "../attendance/AttendanceListPage";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { EventsFrame } from "../events/eventsUi";
import { ConfirmDelete } from "../events/eventDialogs";
import {
  MONTHS, categoryUsage, downloadXlsx, eligibilityLabel, eventStatus, formatDate, formatMinutes, formatTime, inMonth, todayParts, useVolunteering, volunteeringActions, yearOptions,
  type Category, type EventRequest, type VolunteeringEvent,
} from "./volunteeringData";
import { CategoryDialog, EventDialog, ViewDialog, type ViewTarget } from "./volunteeringDialogs";

export type VolunteeringPage = "dashboard" | "categories" | "volunteering-event" | "event-requests";
export const VOLUNTEERING_NAV: Array<NavigationItem & { id: VolunteeringPage }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "volunteering-event", label: "Volunteering Event", icon: CalendarDays },
  { id: "event-requests", label: "Event Requests", icon: ListChecks },
];
export const volunteeringPageFromPath = (path: string): VolunteeringPage => {
  const slug = path.split("/").filter(Boolean)[1];
  return VOLUNTEERING_NAV.find(item => item.id === slug)?.id ?? "dashboard";
};

const TEXT = C.tertiary400;
const ANY = "any";
type DialogState = null | { kind: "category"; editing?: Category } | { kind: "open"; editing?: VolunteeringEvent } | { kind: "assigned"; group?: EventRequest[] };
type PageProps = { viewMode: ViewMode; openDialog: (dialog: DialogState) => void; onView: (target: ViewTarget) => void };

// ─── Shared table pieces ──────────────────────────────────────────────────────
function RecordsTable({ headers, rowCount, emptyMessage, emptyDetail, minWidth = 1000, children }: { headers: string[]; rowCount: number; emptyMessage: string; emptyDetail?: string; minWidth?: number; children?: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <Table style={{ minWidth }}>
        <TableHeader><TableRow>{headers.map(header => <TableHead key={header} className={`text-[10px] ${header === "#" ? "w-10 px-3" : ""} ${header === "Actions" ? "px-4 text-right" : ""}`}>{header}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {children}
          {rowCount === 0 && <TableRow><TableCell colSpan={headers.length} className="p-0"><EmptyState message={emptyMessage} detail={emptyDetail} /></TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );
}

/** The Test "Action" menu: Export as xlsx. */
function ExportAction({ onExport, disabled }: { onExport: () => void; disabled?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button type="button" size="sm" className="h-8 gap-1 text-xs text-white hover:opacity-90" style={{ background: C.magenta }}>Action <ChevronDown /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="font-['Poppins']"><DropdownMenuItem className="text-xs" disabled={disabled} onSelect={onExport}><Download /> Export as xlsx</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Test toolbar: rows per page, text searches and selects; Filter applies them and X clears them. */
function Toolbar<T extends Record<string, string>>({ viewMode, pageSize, onPageSize, draft, setDraft, applied, onApply, empty, searches, selects }: {
  viewMode: ViewMode; pageSize: number; onPageSize: (size: number) => void; draft: T; setDraft: (value: T) => void; applied: T; onApply: (value: T) => void; empty: T;
  searches: Array<{ key: keyof T & string; label: string }>; selects: Array<{ key: keyof T & string; label: string; all: string; options: Array<{ value: string; label: string }> }>;
}) {
  const changed = JSON.stringify(applied) !== JSON.stringify(empty) || JSON.stringify(draft) !== JSON.stringify(empty);
  return (
    <div className={`flex flex-wrap items-center gap-2 ${viewMode === "mobile" ? "w-full flex-col items-stretch" : ""}`}>
      <Select value={String(pageSize)} onValueChange={value => onPageSize(Number(value))}>
        <SelectTrigger size="sm" className="w-20 text-xs" aria-label="Rows per page"><SelectValue /></SelectTrigger>
        <SelectContent>{[10, 25, 50].map(size => <SelectItem key={size} value={String(size)} className="text-xs">{size}</SelectItem>)}</SelectContent>
      </Select>
      {searches.map(search => <SearchBox key={search.key} value={draft[search.key]} onChange={value => setDraft({ ...draft, [search.key]: value })} placeholder={search.label} viewMode={viewMode} />)}
      {selects.map(select => (
        <Select key={select.key} value={draft[select.key]} onValueChange={value => setDraft({ ...draft, [select.key]: value })}>
          <SelectTrigger size="sm" className="w-44 text-xs" aria-label={select.label}><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-72"><SelectItem value={ANY} className="text-xs">{select.all}</SelectItem>{select.options.map(option => <SelectItem key={option.value} value={option.value} className="text-xs">{option.label}</SelectItem>)}</SelectContent>
        </Select>
      ))}
      <Button type="button" size="sm" variant="soft" className="h-8 text-xs" onClick={() => onApply(draft)}>Filter</Button>
      <Button type="button" size="sm" className="h-8 px-3 text-xs text-white hover:opacity-90" style={{ background: C.magenta }} aria-label="Clear filters" disabled={!changed} onClick={() => { setDraft(empty); onApply(empty); }}>X</Button>
    </div>
  );
}

function useFilters<T extends Record<string, string>>(empty: T) {
  const [draft, setDraft] = useState<T>(empty);
  const [applied, setApplied] = useState<T>(empty);
  const [pageSize, setPageSize] = useState(10);
  return { draft, setDraft, applied, onApply: setApplied, empty, pageSize, onPageSize: setPageSize };
}
const has = (value: string, query: string) => !query.trim() || value.toLowerCase().includes(query.trim().toLowerCase());

function MonthYear({ month, year, onMonth, onYear, allowAllMonths = true }: { month: number | null; year: number; onMonth: (m: number | null) => void; onYear: (y: number) => void; allowAllMonths?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Select value={month === null ? ANY : String(month)} onValueChange={value => onMonth(value === ANY ? null : Number(value))}>
        <SelectTrigger size="sm" className="w-32 text-xs" aria-label="Month"><SelectValue placeholder="month" /></SelectTrigger>
        <SelectContent>{allowAllMonths && <SelectItem value={ANY} className="text-xs">All months</SelectItem>}{MONTHS.map((name, index) => <SelectItem key={name} value={String(index)} className="text-xs">{name.slice(0, 3)}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={String(year)} onValueChange={value => onYear(Number(value))}>
        <SelectTrigger size="sm" className="w-24 text-xs" aria-label="Year"><SelectValue /></SelectTrigger>
        <SelectContent>{yearOptions().map(option => <SelectItem key={option} value={String(option)} className="text-xs">{option}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
const PIE = [C.purple, C.magenta, "var(--s-info)", "var(--s-success)", "var(--s-warning)", C.tertiary200];

function Dashboard({ viewMode }: PageProps) {
  const state = useVolunteering();
  const employees = useEmployees();
  const today = todayParts();
  const [month, setMonth] = useState<number | null>(null);
  const [year, setYear] = useState(today.year);
  const [distScope, setDistScope] = useState(ANY);
  const [distMonth, setDistMonth] = useState<number | null>(today.monthIndex);
  const [distYear, setDistYear] = useState(today.year);
  const [topMonth, setTopMonth] = useState<number | null>(today.monthIndex);
  const [topYear, setTopYear] = useState(today.year);
  const departmentOf = useMemo(() => new Map(employees.map(employee => [employee.id, employee.department])), [employees]);

  // Every published event: open volunteering events, and "Create Event" submissions (one per submission).
  const groups = useMemo(() => [...new Map(state.requests.filter(item => item.status !== "Draft").map(item => [item.groupId, item])).values()], [state.requests]);
  const published = useMemo(() => [
    ...state.events.filter(item => !item.draft).map(item => ({ categoryId: item.categoryId, startDate: item.startDate, endDate: item.endDate, departments: null as Set<string> | null })),
    ...groups.map(group => ({ categoryId: group.categoryId, startDate: group.startDate, endDate: group.endDate, departments: new Set(state.requests.filter(item => item.groupId === group.groupId).map(item => departmentOf.get(item.employeeId) ?? "")) })),
  ], [state.events, groups, state.requests, departmentOf]);
  const inPeriod = published.filter(item => inMonth(item.startDate, year, month));
  const stats = {
    total: inPeriod.length,
    inProgress: inPeriod.filter(item => eventStatus(item) === "In Progress").length,
    approved: groups.filter(item => inMonth(item.startDate, year, month)).length,
  };
  const byCategory = (rows: typeof published) => {
    const counts = new Map<string, number>();
    rows.forEach(item => counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1));
    return [...counts.entries()].map(([id, value]) => ({ name: state.categories.find(item => item.id === id)?.name ?? "Uncategorised", value })).sort((a, b) => b.value - a.value);
  };
  const distribution = byCategory(published.filter(item => inMonth(item.startDate, distYear, distMonth) && (distScope === ANY || !item.departments || item.departments.has(distScope))));
  const top = byCategory(published.filter(item => inMonth(item.startDate, topYear, topMonth))).slice(0, 5);
  const active = useMemo(() => {
    const counts = new Map<number, number>();
    state.requests.filter(item => item.status === "Approved").forEach(item => counts.set(item.employeeId, (counts.get(item.employeeId) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, events]) => ({ employee: employees.find(e => e.id === id), events }));
  }, [state.requests, employees]);
  const departments = useMemo(() => [...new Set(employees.map(employee => employee.department))].sort(), [employees]);

  return (
    <>
      <Surface variant="overview">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Volunteering Analytics</h2>
          <MonthYear month={month} year={year} onMonth={setMonth} onYear={setYear} />
        </div>
        <div className="grid gap-4" style={cardGrid(viewMode, 5)}>
          <StatCard surface="overview" label="Total Events" value={stats.total} icon={CalendarDays} viewMode={viewMode} />
          <StatCard surface="overview" label="Events in Progress" value={stats.inProgress} icon={Activity} viewMode={viewMode} />
          <StatCard surface="overview" label="Approved Events" value={stats.approved} icon={CircleCheck} viewMode={viewMode} />
          <StatCard surface="overview" label="Average Volunteering Hours" value={formatMinutes(0)} icon={Clock} viewMode={viewMode} />
          <StatCard surface="overview" label="Average Rating" value="0.0" icon={Star} viewMode={viewMode} />
        </div>
        <p className="mt-2 text-[10px]" style={{ color: TEXT }}>Volunteering hours and ratings come from employees after an event. None have been recorded.</p>
      </Surface>
      <Surface variant="overview">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Event Distribution By Category</h2>
          <div className="flex flex-wrap gap-2">
            <Select value={distScope} onValueChange={setDistScope}>
              <SelectTrigger size="sm" className="w-48 text-xs" aria-label="Distribution scope"><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-72"><SelectItem value={ANY} className="text-xs">Overall Organization</SelectItem>{departments.map(name => <SelectItem key={name} value={name} className="text-xs">{name}</SelectItem>)}</SelectContent>
            </Select>
            <MonthYear month={distMonth} year={distYear} onMonth={setDistMonth} onYear={setDistYear} />
          </div>
        </div>
        {distribution.length === 0 ? <div className="flex h-56 flex-col items-center justify-center gap-1 text-center"><BarChart3 className="size-8" style={{ color: TEXT }} aria-hidden="true" /><p className="text-[10px]" style={{ color: TEXT }}>No Data Available</p><p className="text-xs" style={{ color: TEXT }}>No events found for the selected filters</p></div> : (
          <div className="flex flex-wrap items-center justify-center gap-6 py-2">
            <DonutChart data={distribution.map((item, index) => ({ ...item, color: PIE[index % PIE.length] }))} size={200} gap={distribution.length === 1 ? 0.1 : 0} valueLabel="events" textColor={TEXT} />
            <ul className="grid gap-1.5 text-[11px]" style={{ color: TEXT }}>{distribution.map((item, index) => <li key={item.name} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: PIE[index % PIE.length] }} />{item.name}: <strong>{item.value}</strong></li>)}</ul>
          </div>
        )}
      </Surface>
      <div className="grid gap-4" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(2, minmax(0, 1fr))" : "1fr" }}>
        <Surface variant="overview">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div><h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Top Performing Categories</h2><p className="text-[10px]" style={{ color: TEXT }}>Top 5 categories by Events count</p></div>
            <MonthYear month={topMonth} year={topYear} onMonth={setTopMonth} onYear={setTopYear} />
          </div>
          {top.length === 0 ? <EmptyState message="No Data Available" detail="No categories found for the selected filters" height="h-44" /> : (
            <ol className="grid gap-2">{top.map((item, index) => (
              <li key={item.name} className="grid gap-1"><span className="flex justify-between text-[11px]" style={{ color: TEXT }}><span>{index + 1}. {item.name}</span><strong>{item.value}</strong></span>
                <span className="h-2 rounded-full bg-muted"><span className="block h-2 rounded-full" style={{ width: `${(item.value / top[0].value) * 100}%`, background: C.purple }} /></span></li>
            ))}</ol>
          )}
        </Surface>
        <Surface variant="overview">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2"><h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Most Active Employees</h2><p className="text-[10px]" style={{ color: TEXT }}>Top 5 Volunteers by events participated</p></div>
          <RecordsTable headers={["#", "Employee Name", "Department", "Events", "Hours", "Rating"]} rowCount={active.length} minWidth={480} emptyMessage="No volunteers yet" emptyDetail="Employees appear here once they take part in approved events.">
            {active.map((row, index) => (
              <TableRow key={row.employee?.id ?? index}><TableCell className="px-3 text-[10px]">{index + 1}</TableCell><TableCell {...cellText(true)}>{row.employee ? fullName(row.employee) : "Unknown employee"}</TableCell><TableCell {...cellText()}>{row.employee?.department}</TableCell><TableCell {...cellText()}>{row.events}</TableCell><TableCell {...cellText()}>—</TableCell><TableCell {...cellText()}>—</TableCell></TableRow>
            ))}
          </RecordsTable>
        </Surface>
      </div>
    </>
  );
}

// ─── Categories ───────────────────────────────────────────────────────────────
function Categories({ viewMode, openDialog, onView }: PageProps) {
  const state = useVolunteering();
  const [reportYear, setReportYear] = useState<number | null>(todayParts().year);
  const filters = useFilters({ search: "", status: ANY });
  const [deleting, setDeleting] = useState<Category | null>(null);
  const reported = state.categories.filter(item => reportYear === null || item.createdAt.startsWith(String(reportYear)));
  const rows = state.categories.filter(item => has(item.name, filters.applied.search) && (filters.applied.status === ANY || (filters.applied.status === "Active") === item.active)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pagination = usePagination(rows, filters.pageSize);
  const filtered = rows.length !== state.categories.length;
  const remove = (category: Category) => {
    const uses = categoryUsage(state, category.id);
    if (uses) { toast.error(`${category.name} is used by ${uses} event${uses > 1 ? "s" : ""}. Deactivate it instead.`); return; }
    setDeleting(category);
  };
  return (
    <>
      <Surface variant="overview">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Report</h2>
          <div className="flex items-center gap-1">
            <Select value={reportYear === null ? ANY : String(reportYear)} onValueChange={value => setReportYear(value === ANY ? null : Number(value))}>
              <SelectTrigger size="sm" className="w-28 text-xs" aria-label="Report year"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value={ANY} className="text-xs">All years</SelectItem>{yearOptions().map(option => <SelectItem key={option} value={String(option)} className="text-xs">{option}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid gap-4" style={cardGrid(viewMode, 3)}>
          <StatCard label="Total Categories" value={reported.length} icon={FolderOpen} viewMode={viewMode} />
          <StatCard label="Active Categories" value={reported.filter(item => item.active).length} icon={FolderCheck} viewMode={viewMode} />
          <StatCard label="Inactive Categories" value={reported.filter(item => !item.active).length} icon={FolderX} viewMode={viewMode} />
        </div>
      </Surface>
      <Surface>
        <h2 className="mb-3 text-[13px] font-bold" style={{ color: TEXT }}>Available Categories</h2>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Toolbar viewMode={viewMode} {...filters} searches={[{ key: "search", label: "Search by category name" }]} selects={[{ key: "status", label: "Category status", all: "All Status", options: [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }] }]} />
          <ExportAction disabled={rows.length === 0} onExport={() => downloadXlsx("volunteering-categories.xlsx", "Categories", [["#", "Category Name", "Category Description", "Date Created", "Status"], ...rows.map((item, index) => [index + 1, item.name, item.description, formatDate(item.createdAt), item.active ? "Active" : "Inactive"])])} />
        </div>
        <RecordsTable headers={["#", "Category Name", "Date Created", "Status", "Actions"]} rowCount={rows.length} minWidth={640} emptyMessage={filtered ? "No categories match your filters" : "No categories found"} emptyDetail={filtered ? undefined : "Set up a category to group volunteering events."}>
          {pagination.pageRows.map((item, index) => (
            <TableRow key={item.id}>
              <TableCell className="px-3 text-[10px]">{pagination.offset + index + 1}</TableCell>
              <TableCell {...cellText(true)}>{item.name}</TableCell>
              <TableCell {...cellText()}>{formatDate(item.createdAt)}</TableCell>
              <TableCell><StatusPill tone={item.active ? "success" : "neutral"}>{item.active ? "Active" : "Inactive"}</StatusPill></TableCell>
              <TableCell className="px-4 text-right"><RowActions label={`Actions for ${item.name}`} items={[
                { label: "View", icon: Eye, onSelect: () => onView({ kind: "category", record: item }) },
                { label: "Edit", icon: Pencil, onSelect: () => openDialog({ kind: "category", editing: item }) },
                { label: item.active ? "Deactivate" : "Activate", icon: Power, onSelect: () => { volunteeringActions.saveCategory({ name: item.name, description: item.description, active: !item.active }, item.id); toast.success(item.active ? "Category deactivated" : "Category activated"); } },
                { label: "Delete", icon: Trash2, destructive: true, onSelect: () => remove(item) },
              ]} /></TableCell>
            </TableRow>
          ))}
        </RecordsTable>
        <TablePagination pagination={pagination} viewMode={viewMode} />
      </Surface>
      <ConfirmDelete open={Boolean(deleting)} title="Delete category?" description={`${deleting?.name ?? ""} will be removed.`} onClose={() => setDeleting(null)} onConfirm={() => { if (deleting) { volunteeringActions.deleteCategory(deleting.id); toast.success("Category deleted"); } setDeleting(null); }} />
    </>
  );
}

// ─── Volunteering Event ───────────────────────────────────────────────────────
const EVENT_STATUSES = ["Draft", "Upcoming", "In Progress", "Completed"];
function VolunteeringEvents({ viewMode, openDialog, onView }: PageProps) {
  const state = useVolunteering();
  const filters = useFilters({ search: "", category: ANY, status: ANY });
  const [deleting, setDeleting] = useState<VolunteeringEvent | null>(null);
  const categoryName = (id: string) => state.categories.find(item => item.id === id)?.name ?? "—";
  const rows = state.events.filter(item => has(item.name, filters.applied.search) && (filters.applied.category === ANY || item.categoryId === filters.applied.category) && (filters.applied.status === ANY || eventStatus(item) === filters.applied.status))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pagination = usePagination(rows, filters.pageSize);
  const filtered = rows.length !== state.events.length;
  const headers = ["#", "Events Name", "Category", "Created By", "Start Date", "End Date", "Time", "Budgeted Hours", "Volunteers", "Total Hours", "Status", "Av. Rating", "Actions"];
  return (
    <Surface>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Toolbar viewMode={viewMode} {...filters} searches={[{ key: "search", label: "Search By Event name" }]} selects={[
          { key: "category", label: "Category", all: "All Categories", options: state.categories.map(item => ({ value: item.id, label: item.name })) },
          { key: "status", label: "Event status", all: "All Status", options: EVENT_STATUSES.map(value => ({ value, label: value })) },
        ]} />
        <ExportAction disabled={rows.length === 0} onExport={() => downloadXlsx("volunteering-events.xlsx", "Volunteering Events", [headers.slice(0, -1), ...rows.map((item, index) => [index + 1, item.name, categoryName(item.categoryId), item.createdBy, formatDate(item.startDate), formatDate(item.endDate), `${formatTime(item.startTime)} – ${formatTime(item.endTime)}`, formatMinutes(item.budgetedMinutes), 0, formatMinutes(0), eventStatus(item), "—"])])} />
      </div>
      <RecordsTable headers={headers} rowCount={rows.length} minWidth={1240} emptyMessage={filtered ? "No volunteering events match your filters" : "No volunteering events found"} emptyDetail={filtered ? undefined : "Volunteering events you create appear here."}>
        {pagination.pageRows.map((item, index) => (
          <TableRow key={item.id}>
            <TableCell className="px-3 text-[10px]">{pagination.offset + index + 1}</TableCell>
            <TableCell {...cellText(true)}>{item.name || "Untitled"}</TableCell>
            <TableCell {...cellText()}>{categoryName(item.categoryId)}</TableCell>
            <TableCell {...cellText()}>{item.createdBy}</TableCell>
            <TableCell {...cellText()}>{formatDate(item.startDate)}</TableCell>
            <TableCell {...cellText()}>{formatDate(item.endDate)}</TableCell>
            <TableCell {...cellText()}>{item.startTime ? `${formatTime(item.startTime)} – ${formatTime(item.endTime)}` : "—"}</TableCell>
            <TableCell {...cellText()}>{formatMinutes(item.budgetedMinutes)}</TableCell>
            <TableCell {...cellText()}>0</TableCell>
            <TableCell {...cellText()}>{formatMinutes(0)}</TableCell>
            <TableCell><StatusPill tone={eventStatus(item) === "In Progress" ? "success" : eventStatus(item) === "Draft" ? "warning" : "neutral"}>{eventStatus(item)}</StatusPill></TableCell>
            <TableCell {...cellText()}>—</TableCell>
            <TableCell className="px-4 text-right"><RowActions label={`Actions for ${item.name}`} items={[
              { label: "View", icon: Eye, onSelect: () => onView({ kind: "event", record: item }) },
              { label: "Edit", icon: Pencil, onSelect: () => openDialog({ kind: "open", editing: item }) },
              { label: "Delete", icon: Trash2, destructive: true, onSelect: () => setDeleting(item) },
            ]} /></TableCell>
          </TableRow>
        ))}
      </RecordsTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
      <ConfirmDelete open={Boolean(deleting)} title="Delete volunteering event?" description={`${deleting?.name ?? ""} will be removed.`} onClose={() => setDeleting(null)} onConfirm={() => { if (deleting) { volunteeringActions.deleteEvent(deleting.id); toast.success("Volunteering event deleted"); } setDeleting(null); }} />
    </Surface>
  );
}

// ─── Event Requests ───────────────────────────────────────────────────────────
type RequestTab = "requests" | "approved";
function EventRequests({ viewMode, openDialog, onView }: PageProps) {
  const state = useVolunteering();
  const employees = useEmployees();
  const [tab, setTab] = useState<RequestTab>("requests");
  const requestFilters = useFilters({ employee: "", event: "", status: ANY });
  const approvedFilters = useFilters({ employee: "", event: "", attendance: ANY });
  const [deleting, setDeleting] = useState<EventRequest | null>(null);
  const person = (id: number) => employees.find(employee => employee.id === id);
  const nameOf = (id: number) => { const e = person(id); return e ? fullName(e) : "Unknown employee"; };
  const groupOf = (row: EventRequest) => state.requests.filter(item => item.groupId === row.groupId);

  const requestRows = state.requests.filter(item => has(nameOf(item.employeeId), requestFilters.applied.employee) && has(item.name, requestFilters.applied.event) && (requestFilters.applied.status === ANY || item.status === requestFilters.applied.status)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const approved = state.requests.filter(item => item.status === "Approved");
  const approvedRows = approved.filter(item => has(nameOf(item.employeeId), approvedFilters.applied.employee) && has(item.name, approvedFilters.applied.event) && (approvedFilters.applied.attendance === ANY || approvedFilters.applied.attendance === "Not recorded")).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const requestPages = usePagination(requestRows, requestFilters.pageSize);
  const approvedPages = usePagination(approvedRows, approvedFilters.pageSize);
  const requestHeaders = ["#", "Employee Name", "Event Name", "Department", "Start Date", "Created At", "Time", "Location", "Budgeted Hours", "Status", "Source", "Actions"];
  const approvedHeaders = ["#", "Employee Name", "Event Name", "Created By", "Start Date", "Budgeted Hours", "Volunteering Hours", "Registration", "Event Status", "Hours Approval", "Attendance", "Rating", "Source", "Actions"];

  return (
    <Surface>
      <div className="-mx-4 -mt-4 mb-4"><TabBar<RequestTab> label="Event Requests" active={tab} onChange={setTab} tabs={[{ id: "requests", label: "Employee Event Requests" }, { id: "approved", label: "Approved Events" }]} /></div>
      {tab === "requests" ? (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <Toolbar viewMode={viewMode} {...requestFilters} searches={[{ key: "employee", label: "By Employee Name" }, { key: "event", label: "By Event Name" }]} selects={[{ key: "status", label: "Request status", all: "All Status", options: [{ value: "Draft", label: "Draft" }, { value: "Approved", label: "Approved" }] }]} />
            <ExportAction disabled={requestRows.length === 0} onExport={() => downloadXlsx("volunteering-event-requests.xlsx", "Employee Event Requests", [requestHeaders.slice(0, -1), ...requestRows.map((item, index) => [index + 1, nameOf(item.employeeId), item.name, person(item.employeeId)?.department ?? "", formatDate(item.startDate), formatDate(item.createdAt), item.startTime ? `${formatTime(item.startTime)} – ${formatTime(item.endTime)}` : "", item.location, formatMinutes(item.budgetedMinutes), item.status, item.source])])} />
          </div>
          <RecordsTable headers={requestHeaders} rowCount={requestRows.length} minWidth={1200} emptyMessage={requestRows.length !== state.requests.length ? "No requests match your filters" : "No event requests found"} emptyDetail={state.requests.length ? undefined : "Events created for specific employees appear here, one row per employee. Requests that employees send from their own workspace are not available in this application."}>
            {requestPages.pageRows.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell className="px-3 text-[10px]">{requestPages.offset + index + 1}</TableCell>
                <TableCell {...cellText(true)}>{nameOf(item.employeeId)}</TableCell>
                <TableCell {...cellText()}>{item.name}</TableCell>
                <TableCell {...cellText()}>{person(item.employeeId)?.department}</TableCell>
                <TableCell {...cellText()}>{formatDate(item.startDate)}</TableCell>
                <TableCell {...cellText()}>{formatDate(item.createdAt)}</TableCell>
                <TableCell {...cellText()}>{item.startTime ? `${formatTime(item.startTime)} – ${formatTime(item.endTime)}` : "—"}</TableCell>
                <TableCell {...cellText()}>{item.location || "—"}</TableCell>
                <TableCell {...cellText()}>{formatMinutes(item.budgetedMinutes)}</TableCell>
                <TableCell><StatusPill tone={item.status === "Approved" ? "success" : "warning"}>{item.status}</StatusPill></TableCell>
                <TableCell {...cellText()}>{item.source}</TableCell>
                <TableCell className="px-4 text-right"><RowActions label={`Actions for ${nameOf(item.employeeId)} ${item.name}`} items={[
                  { label: "View", icon: Eye, onSelect: () => onView({ kind: "request", record: item }) },
                  { label: "Edit", icon: Pencil, onSelect: () => openDialog({ kind: "assigned", group: groupOf(item) }) },
                  { label: "Delete", icon: Trash2, destructive: true, onSelect: () => setDeleting(item) },
                ]} /></TableCell>
              </TableRow>
            ))}
          </RecordsTable>
          <TablePagination pagination={requestPages} viewMode={viewMode} />
        </>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <Toolbar viewMode={viewMode} {...approvedFilters} searches={[{ key: "employee", label: "By Employee Name" }, { key: "event", label: "By Event Name" }]} selects={[{ key: "attendance", label: "Attendance status", all: "All Attendance Status", options: [{ value: "Not recorded", label: "Not recorded" }] }]} />
            <ExportAction disabled={approvedRows.length === 0} onExport={() => downloadXlsx("volunteering-approved-events.xlsx", "Approved Events", [approvedHeaders.slice(0, -1), ...approvedRows.map((item, index) => [index + 1, nameOf(item.employeeId), item.name, item.createdBy, formatDate(item.startDate), formatMinutes(item.budgetedMinutes), "—", "—", eventStatus(item), "Not submitted", "Not recorded", "—", item.source])])} />
          </div>
          <RecordsTable headers={approvedHeaders} rowCount={approvedRows.length} minWidth={1320} emptyMessage={approvedRows.length !== approved.length ? "No approved events match your filters" : "No approved events found"}>
            {approvedPages.pageRows.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell className="px-3 text-[10px]">{approvedPages.offset + index + 1}</TableCell>
                <TableCell {...cellText(true)}>{nameOf(item.employeeId)}</TableCell>
                <TableCell {...cellText()}>{item.name}</TableCell>
                <TableCell {...cellText()}>{item.createdBy}</TableCell>
                <TableCell {...cellText()}>{formatDate(item.startDate)}</TableCell>
                <TableCell {...cellText()}>{formatMinutes(item.budgetedMinutes)}</TableCell>
                <TableCell {...cellText()}>—</TableCell>
                <TableCell {...cellText()}>—</TableCell>
                <TableCell {...cellText()}>{eventStatus(item)}</TableCell>
                <TableCell {...cellText()}>Not submitted</TableCell>
                <TableCell {...cellText()}>Not recorded</TableCell>
                <TableCell {...cellText()}>—</TableCell>
                <TableCell {...cellText()}>{item.source}</TableCell>
                <TableCell className="px-4 text-right"><RowActions label={`Actions for ${nameOf(item.employeeId)} ${item.name}`} items={[{ label: "View", icon: Eye, onSelect: () => onView({ kind: "request", record: item }) }]} /></TableCell>
              </TableRow>
            ))}
          </RecordsTable>
          <TablePagination pagination={approvedPages} viewMode={viewMode} />
        </>
      )}
      <ConfirmDelete open={Boolean(deleting)} title="Delete event?" description={`${deleting?.name ?? ""} will be removed for all ${deleting ? groupOf(deleting).length : 0} selected employee(s).`} onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { volunteeringActions.deleteRequestGroup(deleting.groupId); toast.success("Event deleted"); } setDeleting(null); }} />
    </Surface>
  );
}

// ─── Module ───────────────────────────────────────────────────────────────────
const PAGE_META: Record<VolunteeringPage, { title: string; description: string }> = {
  dashboard: { title: "Volunteering Dashboard", description: "Volunteering events, categories and participation across the organisation." },
  categories: { title: "Categories", description: "Categories group volunteering events." },
  "volunteering-event": { title: "Available Volunteering Events", description: "Volunteering events open to eligible employees." },
  "event-requests": { title: "Event Requests", description: "Events for specific employees, and approved events." },
};

export function VolunteeringModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: VolunteeringPage; onPageChange: (page: VolunteeringPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [viewing, setViewing] = useState<ViewTarget | null>(null);
  const navigate = (id: string) => onPageChange(id as VolunteeringPage);
  const meta = PAGE_META[page];
  const label = VOLUNTEERING_NAV.find(item => item.id === page)!.label;
  const actions = page === "dashboard" ? (
    <>
      <Button type="button" size="sm" className="h-8 text-xs text-white hover:opacity-90" style={{ background: C.magenta }} onClick={() => setDialog({ kind: "category" })}><Tags /> Category Setup</Button>
      <Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ kind: "assigned" })}><CalendarCheck /> Create Event</Button>
      <Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ kind: "open" })}><CalendarDays /> Create Volunteering Event</Button>
    </>
  ) : page === "categories" ? <Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ kind: "category" })}><Tags /> Create Category</Button>
    : page === "volunteering-event" ? <Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ kind: "open" })}><CalendarDays /> Create Volunteering Event</Button>
      : <Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ kind: "assigned" })}><CalendarCheck /> Create Event</Button>;
  const props: PageProps = { viewMode, openDialog: setDialog, onView: setViewing };
  const Page = { dashboard: Dashboard, categories: Categories, "volunteering-event": VolunteeringEvents, "event-requests": EventRequests }[page];
  return (
    <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={VOLUNTEERING_NAV} menuLabel="Volunteering">
      <EventsFrame
        crumbs={[{ label: "Volunteering", onClick: page === "dashboard" ? undefined : () => onPageChange("dashboard") }, ...(page === "dashboard" ? [] : [{ label }])]}
        title={meta.title} description={meta.description} actions={actions} viewMode={viewMode} navigationControl={navigationControl}
        horizontalNavigation={navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={VOLUNTEERING_NAV} /> : null}>
        <Page {...props} />
      </EventsFrame>
      <CategoryDialog open={dialog?.kind === "category"} editing={dialog?.kind === "category" ? dialog.editing : null} onClose={() => setDialog(null)} />
      <EventDialog open={dialog?.kind === "open"} mode="open" editing={dialog?.kind === "open" ? dialog.editing : null} onClose={() => setDialog(null)} />
      <EventDialog open={dialog?.kind === "assigned"} mode="assigned" editingGroup={dialog?.kind === "assigned" ? dialog.group : null} onClose={() => setDialog(null)} />
      <ViewDialog target={viewing} onClose={() => setViewing(null)} />
    </EmployeeNavigationShell>
  );
}
