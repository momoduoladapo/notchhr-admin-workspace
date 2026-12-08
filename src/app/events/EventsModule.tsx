// NotchHR Events module at /events: the existing Events page, recreated from the Test captures.
// Analytics, calendar and the four tabs (Company Events, Public Holidays, Employee Anniversary,
// Event Templates). Records are kept in this browser session only; nothing is seeded.
import { useMemo, useState } from "react";
import { Cake, CalendarDays, CalendarHeart, CalendarPlus, Eye, FileText, Filter, Flag, Pencil, RefreshCw, SlidersHorizontal, Trash2, X } from "lucide-react";
import { InfoTip } from "../components/InfoTip";
import { DARK_TOOLTIP } from "../components/interactionTheme";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useEmployees } from "../employeeStore";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { toast } from "../lib/toast";
import { C, type ViewMode } from "../tokens";
import { fullName } from "../workforce";
import { EmptyState, SearchBox, StatCard, StatusPill, Surface, TabBar, TablePagination, cardGrid, cellText, usePagination } from "../attendance/attendanceUi";
import { RowActions } from "../attendance/AttendanceListPage";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import {
  ALL_EMPLOYEES_SCOPE, HOLIDAY_CATEGORIES, anniversariesInMonth, birthdaysInMonth, coversDay, eventsActions, formatDate, formatTime, holidayStatus, lastPromotionDate, overlapsMonth, reloadEvents,
  scopeLabel, scopeOptions, templateUsage, todayParts, useEvents,
  type CompanyEvent, type EventTemplate, type HolidayCategory, type PublicHoliday,
} from "./eventsData";
import { EventsFrame, EventsMonthSelect, EventsYearSelect, MonthCalendar, TEXT, type CalendarItem } from "./eventsUi";
import { AnniversaryDialog, CompanyEventDialog, ConfirmDelete, PublicHolidayDialog, TemplateDialog, ViewRecordDialog, type ViewTarget } from "./eventDialogs";

export type EventsTab = "company-events" | "public-holidays" | "anniversary" | "templates";
const TABS: Array<{ id: EventsTab; label: string }> = [
  { id: "company-events", label: "Company Events" },
  { id: "public-holidays", label: "Public Holidays" },
  { id: "anniversary", label: "Employee Anniversary" },
  { id: "templates", label: "Event Templates" },
];

export const EVENT_COLOURS = {
  event: { colour: C.purple, background: C.purple100 },
  holiday: { colour: "var(--s-error)", background: "var(--s-error50)" },
};

// ─── Table helpers ────────────────────────────────────────────────────────────
function RecordsTable({ headers, rowCount, emptyMessage, emptyDetail, minWidth = 900, children }: { headers: string[]; rowCount: number; emptyMessage: string; emptyDetail?: string; minWidth?: number; children?: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <Table style={{ minWidth }}>
        <TableHeader><TableRow>{headers.map(header => <TableHead key={header} className={`text-[10px] ${header === "Actions" ? "px-4 text-right" : ""}`}>{header}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {children}
          {rowCount === 0 && <TableRow><TableCell colSpan={headers.length} className="p-0"><EmptyState message={emptyMessage} detail={emptyDetail} /></TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );
}

type Filters = { search: string; scope: string; date: string };
const NO_FILTERS: Filters = { search: "", scope: "any", date: "" };

/** Table toolbar from the captures: rows per page, scope, search, Choose Date, Filter and clear. Filter applies the choices. */
function Toolbar({ viewMode, pageSize, onPageSize, filters, onApply, withScope = true, withDate = true, searchLabel, action }: {
  viewMode: ViewMode; pageSize: number; onPageSize: (size: number) => void; filters: Filters; onApply: (filters: Filters) => void;
  withScope?: boolean; withDate?: boolean; searchLabel: string; action?: React.ReactNode;
}) {
  const employees = useEmployees();
  const scopes = useMemo(() => scopeOptions(employees), [employees]);
  const [draft, setDraft] = useState<Filters>(filters);
  const active = filters.search || filters.scope !== "any" || filters.date;
  const isMobile = viewMode === "mobile";
  return (
    <div className={`mb-3 flex flex-wrap ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-2`}>
      <div className="flex flex-wrap items-center gap-2">
        <Select value={String(pageSize)} onValueChange={value => onPageSize(Number(value))}>
          <SelectTrigger size="sm" className="w-20 text-xs" aria-label="Rows per page"><SelectValue /></SelectTrigger>
          <SelectContent>{[10, 25, 50].map(size => <SelectItem key={size} value={String(size)} className="text-xs">{size}</SelectItem>)}</SelectContent>
        </Select>
        {withScope && (
          <Select value={draft.scope} onValueChange={scope => setDraft(current => ({ ...current, scope }))}>
            <SelectTrigger size="sm" className="w-44 text-xs" aria-label="Assignment scope"><SelectValue /></SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value="any" className="text-xs">All</SelectItem>
              {scopes.map(scope => <SelectItem key={scope.value} value={scope.value} className="text-xs">{scope.label}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <SearchBox value={draft.search} onChange={search => setDraft(current => ({ ...current, search }))} placeholder={searchLabel} viewMode={viewMode} />
        {withDate && <Input type="date" value={draft.date} onChange={event => setDraft(current => ({ ...current, date: event.target.value }))} className="h-8 w-40 text-xs" aria-label="Choose Date" />}
        <Button type="button" size="sm" variant="outline" className="h-8 text-xs" onClick={() => onApply(draft)}><Filter /> Filter</Button>
        <Button type="button" size="icon" variant="ghost" className="size-8" aria-label="Clear filters" disabled={!active && !draft.search && draft.scope === "any" && !draft.date} onClick={() => { setDraft(NO_FILTERS); onApply(NO_FILTERS); }}><X /></Button>
      </div>
      {action}
    </div>
  );
}

const matches = (record: { name: string; description?: string; location?: string; scope?: string; startDate?: string; endDate?: string }, filters: Filters) => {
  const text = filters.search.trim().toLowerCase();
  if (text && ![record.name, record.description ?? "", record.location ?? "", scopeLabel(record.scope ?? "")].some(value => value.toLowerCase().includes(text))) return false;
  if (filters.scope !== "any" && (record.scope || ALL_EMPLOYEES_SCOPE) !== filters.scope) return false;
  if (filters.date && record.startDate && !coversDay(record.startDate, record.endDate ?? record.startDate, filters.date)) return false;
  return true;
};

// ─── Tabs ─────────────────────────────────────────────────────────────────────
function CompanyEventsTab({ viewMode, onView }: { viewMode: ViewMode; onView: (target: ViewTarget) => void }) {
  const { events } = useEvents();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  const [dialog, setDialog] = useState<{ editing: CompanyEvent | null } | null>(null);
  const [deleting, setDeleting] = useState<CompanyEvent | null>(null);
  const rows = useMemo(() => events.filter(item => matches(item, filters)).sort((a, b) => a.startDate.localeCompare(b.startDate)), [events, filters]);
  const pagination = usePagination(rows, pageSize);
  const filtered = rows.length !== events.length;
  return (
    <>
      <Toolbar viewMode={viewMode} pageSize={pageSize} onPageSize={setPageSize} filters={filters} onApply={setFilters} searchLabel="Search company events"
        action={<Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ editing: null })}><CalendarPlus /> Create Company Event</Button>} />
      <RecordsTable headers={["Event Name", "Assignment Scope", "Start Date", "End Date", "Start Time", "End Time", "Location", "Actions"]} rowCount={rows.length}
        emptyMessage={filtered ? "No company events match your filters" : "No company events found"} emptyDetail={filtered ? undefined : "Company events you create appear here and on the calendar."}>
        {pagination.pageRows.map(item => (
          <TableRow key={item.id}>
            <TableCell {...cellText(true)}>{item.name}</TableCell>
            <TableCell {...cellText()}>{scopeLabel(item.scope)}</TableCell>
            <TableCell {...cellText()}>{formatDate(item.startDate)}</TableCell>
            <TableCell {...cellText()}>{formatDate(item.endDate)}</TableCell>
            <TableCell {...cellText()}>{formatTime(item.startTime)}</TableCell>
            <TableCell {...cellText()}>{formatTime(item.endTime)}</TableCell>
            <TableCell {...cellText()}>{item.location}</TableCell>
            <TableCell className="px-4 text-right"><RowActions label={`Actions for ${item.name}`} items={[
              { label: "View", icon: Eye, onSelect: () => onView({ kind: "event", record: item }) },
              { label: "Edit", icon: Pencil, onSelect: () => setDialog({ editing: item }) },
              { label: "Delete", icon: Trash2, destructive: true, onSelect: () => setDeleting(item) },
            ]} /></TableCell>
          </TableRow>
        ))}
      </RecordsTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
      <CompanyEventDialog open={Boolean(dialog)} editing={dialog?.editing} onClose={() => setDialog(null)} />
      <ConfirmDelete open={Boolean(deleting)} title="Delete company event?" description={`${deleting?.name ?? ""} will be removed from the list and the calendar.`} onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { eventsActions.deleteEvent(deleting.id); toast.success("Company event deleted"); } setDeleting(null); }} />
    </>
  );
}

function HolidaysTab({ viewMode, onView }: { viewMode: ViewMode; onView: (target: ViewTarget) => void }) {
  const { holidays } = useEvents();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  const [dialog, setDialog] = useState<{ editing: PublicHoliday | null } | null>(null);
  const [deleting, setDeleting] = useState<PublicHoliday | null>(null);
  const rows = useMemo(() => holidays.filter(item => matches(item, filters)).sort((a, b) => a.startDate.localeCompare(b.startDate)), [holidays, filters]);
  const pagination = usePagination(rows, pageSize);
  const filtered = rows.length !== holidays.length;
  return (
    <>
      <Toolbar viewMode={viewMode} pageSize={pageSize} onPageSize={setPageSize} filters={filters} onApply={setFilters} searchLabel="Search public holidays"
        action={<Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ editing: null })}><Flag /> Create Public Holiday</Button>} />
      <RecordsTable headers={["Holiday Name", "Assignment Scope", "Start Date", "End Date", "Status", "Actions"]} rowCount={rows.length} minWidth={760}
        emptyMessage={filtered ? "No public holidays match your filters" : "No public holidays found"} emptyDetail={filtered ? undefined : "Public holidays you create appear here and on the calendar."}>
        {pagination.pageRows.map(item => {
          const status = holidayStatus(item);
          return (
            <TableRow key={item.id}>
              <TableCell {...cellText(true)}>{item.name}</TableCell>
              <TableCell {...cellText()}>{scopeLabel(item.scope)}</TableCell>
              <TableCell {...cellText()}>{formatDate(item.startDate)}</TableCell>
              <TableCell {...cellText()}>{formatDate(item.endDate)}</TableCell>
              <TableCell><StatusPill tone={status === "Ongoing" ? "success" : status === "Upcoming" ? "neutral" : "warning"}>{status}</StatusPill></TableCell>
              <TableCell className="px-4 text-right"><RowActions label={`Actions for ${item.name}`} items={[
                { label: "View", icon: Eye, onSelect: () => onView({ kind: "holiday", record: item }) },
                { label: "Edit", icon: Pencil, onSelect: () => setDialog({ editing: item }) },
                { label: "Delete", icon: Trash2, destructive: true, onSelect: () => setDeleting(item) },
              ]} /></TableCell>
            </TableRow>
          );
        })}
      </RecordsTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
      <PublicHolidayDialog open={Boolean(dialog)} editing={dialog?.editing} onClose={() => setDialog(null)} />
      <ConfirmDelete open={Boolean(deleting)} title="Delete public holiday?" description={`${deleting?.name ?? ""} will be removed from the list and the calendar.`} onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { eventsActions.deleteHoliday(deleting.id); toast.success("Public holiday deleted"); } setDeleting(null); }} />
    </>
  );
}

function AnniversaryTab({ viewMode }: { viewMode: ViewMode }) {
  const { anniversary } = useEvents();
  const employees = useEmployees();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  const [setupOpen, setSetupOpen] = useState(false);
  const rows = useMemo(() => {
    const text = filters.search.trim().toLowerCase();
    return employees.filter(employee => !text || fullName(employee).toLowerCase().includes(text) || employee.email.toLowerCase().includes(text))
      .sort((a, b) => fullName(a).localeCompare(fullName(b)));
  }, [employees, filters]);
  const pagination = usePagination(rows, pageSize);
  const setupDone = Boolean(anniversary?.dobTemplateId && anniversary?.employmentTemplateId);
  return (
    <>
      {!setupDone && <p className="mb-3 text-[11px] font-medium" style={{ color: "var(--s-error)" }} role="status">Setup Required for Anniversary notifications</p>}
      <Toolbar viewMode={viewMode} pageSize={pageSize} onPageSize={setPageSize} filters={filters} onApply={setFilters} withScope={false} withDate={false} searchLabel="Search employees"
        action={<Button type="button" size="sm" className="h-8 text-xs" onClick={() => setSetupOpen(true)}><SlidersHorizontal /> Setup Templates</Button>} />
      <RecordsTable headers={["Name", "Email", "Employment Date", "Birthday", "Wedding Anniversary Date", "Last Promotion Date"]} rowCount={rows.length}
        emptyMessage={employees.length ? "No employees match your search" : "No employees found"}>
        {pagination.pageRows.map(employee => (
          <TableRow key={employee.id}>
            <TableCell {...cellText(true)}>{fullName(employee)}</TableCell>
            <TableCell {...cellText()}>{employee.email}</TableCell>
            <TableCell {...cellText()}>{formatDate(employee.joinDate)}</TableCell>
            <TableCell {...cellText()}>{formatDate(employee.dateOfBirth)}</TableCell>
            <TableCell {...cellText()}>—</TableCell>
            <TableCell {...cellText()}>{formatDate(lastPromotionDate(employee.id))}</TableCell>
          </TableRow>
        ))}
      </RecordsTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
      <AnniversaryDialog open={setupOpen} onClose={() => setSetupOpen(false)} />
    </>
  );
}

function TemplatesTab({ viewMode, onView }: { viewMode: ViewMode; onView: (target: ViewTarget) => void }) {
  const state = useEvents();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  const [dialog, setDialog] = useState<{ editing: EventTemplate | null } | null>(null);
  const [deleting, setDeleting] = useState<EventTemplate | null>(null);
  const rows = useMemo(() => state.templates.filter(item => matches(item, filters)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [state.templates, filters]);
  const pagination = usePagination(rows, pageSize);
  const filtered = rows.length !== state.templates.length;
  const remove = (template: EventTemplate) => {
    const uses = templateUsage(state, template.id);
    if (uses) { toast.error(`${template.name} is used by ${uses} record${uses > 1 ? "s" : ""}. Choose another template there first.`); return; }
    setDeleting(template);
  };
  return (
    <>
      <Toolbar viewMode={viewMode} pageSize={pageSize} onPageSize={setPageSize} filters={filters} onApply={setFilters} withScope={false} withDate={false} searchLabel="Search event templates"
        action={<Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ editing: null })}><FileText /> Create Event Templates</Button>} />
      <RecordsTable headers={["Template Name", "Creation Date", "Actions"]} rowCount={rows.length} minWidth={560}
        emptyMessage={filtered ? "No event templates match your search" : "No event templates found"} emptyDetail={filtered ? undefined : "Templates are used for event, holiday and anniversary notifications."}>
        {pagination.pageRows.map(item => (
          <TableRow key={item.id}>
            <TableCell {...cellText(true)}>{item.name}</TableCell>
            <TableCell {...cellText()}>{formatDate(item.createdAt)}</TableCell>
            <TableCell className="px-4 text-right"><RowActions label={`Actions for ${item.name}`} items={[
              { label: "View", icon: Eye, onSelect: () => onView({ kind: "template", record: item }) },
              { label: "Edit", icon: Pencil, onSelect: () => setDialog({ editing: item }) },
              { label: "Delete", icon: Trash2, destructive: true, onSelect: () => remove(item) },
            ]} /></TableCell>
          </TableRow>
        ))}
      </RecordsTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
      <TemplateDialog open={Boolean(dialog)} editing={dialog?.editing} onClose={() => setDialog(null)} />
      <ConfirmDelete open={Boolean(deleting)} title="Delete event template?" description={`${deleting?.name ?? ""} will be removed.`} onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { eventsActions.deleteTemplate(deleting.id); toast.success("Event template deleted"); } setDeleting(null); }} />
    </>
  );
}

// ─── Calendar items ───────────────────────────────────────────────────────────
export function calendarItems(events: CompanyEvent[], holidays: PublicHoliday[], visible: HolidayCategory[]): CalendarItem[] {
  return [
    ...events.map(item => ({ id: item.id, label: item.name, start: item.startDate, end: item.endDate, kind: "Company Event", ...EVENT_COLOURS.event })),
    // A holiday without a category (the existing form has none) is always shown.
    ...holidays.filter(item => !item.category || visible.includes(item.category)).map(item => ({ id: item.id, label: item.name, start: item.startDate, end: item.endDate, kind: "Public Holiday", ...EVENT_COLOURS.holiday })),
  ];
}

// ─── Page ─────────────────────────────────────────────────────────────────────
// The Test design has a single Events page (no submodules), so the module navigation has one item. It uses the
// shared navigation shell so Events has the same sidebar, collapse, Sidebar / Horizontal Bar switch and mobile
// menu as every other module.
const EVENTS_NAV: NavigationItem[] = [{ id: "events", label: "Events", icon: CalendarDays }];

export function EventsModule({ viewMode: previewViewMode, navigationPreference = "sidebar", navigationControl }: { viewMode: ViewMode; navigationPreference?: EmployeeNavigationPreference; navigationControl?: React.ReactNode }) {
  const viewMode = useScreenViewMode(previewViewMode);
  const state = useEvents();
  const employees = useEmployees();
  const today = todayParts();
  const [year, setYear] = useState(today.year);
  const [monthIndex, setMonthIndex] = useState(today.monthIndex);
  const [calendarMonth, setCalendarMonth] = useState(today.monthIndex);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [tab, setTab] = useState<EventsTab>("company-events");
  const [viewing, setViewing] = useState<ViewTarget | null>(null);
  const isMobile = viewMode === "mobile";

  const counts = {
    events: state.events.filter(item => overlapsMonth(item.startDate, item.endDate, year, monthIndex)).length,
    holidays: state.holidays.filter(item => overlapsMonth(item.startDate, item.endDate, year, monthIndex)).length,
    anniversaries: anniversariesInMonth(employees, year, monthIndex).length,
    birthdays: birthdaysInMonth(employees, monthIndex).length,
    templates: state.templates.length,
  };
  const items = useMemo(() => calendarItems(state.events, state.holidays, state.visibleCategories), [state.events, state.holidays, state.visibleCategories]);
  const toggleCategory = (category: HolidayCategory, checked: boolean) =>
    eventsActions.setVisibleCategories(checked ? [...new Set([...state.visibleCategories, category])] : state.visibleCategories.filter(item => item !== category));

  return (
    <EmployeeNavigationShell preference={navigationPreference} activeItem="events" onNavigate={() => {}} viewMode={viewMode} items={EVENTS_NAV} menuLabel="Events">
    <EventsFrame crumbs={[{ label: "Events" }]} title="Events" description="Company events, public holidays, employee anniversaries and event templates." viewMode={viewMode}
      navigationControl={navigationControl}
      horizontalNavigation={navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem="events" onNavigate={() => {}} items={EVENTS_NAV} /> : null}>
      <section>
        <div className={`mb-3 flex ${isMobile ? "flex-col items-start" : "items-center justify-between"} gap-2`}>
          <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Analytics</h2>
          <div className="flex flex-wrap items-center gap-2">
            <EventsMonthSelect value={monthIndex} onChange={setMonthIndex} label="Analytics month" />
            <EventsYearSelect value={year} onChange={setYear} label="Analytics year" />
          </div>
        </div>
        <div className="grid gap-4" style={cardGrid(viewMode, 5)}>
          <StatCard surface="overview" label="Company Events" value={counts.events} icon={CalendarDays} viewMode={viewMode} />
          <StatCard surface="overview" label="Public Holidays" value={counts.holidays} icon={Flag} viewMode={viewMode} />
          <StatCard surface="overview" label="Work Anniversary" value={counts.anniversaries} icon={CalendarHeart} viewMode={viewMode} />
          <StatCard surface="overview" label="Birthdays" value={counts.birthdays} icon={Cake} viewMode={viewMode} />
          <StatCard surface="overview" label="Templates" value={counts.templates} icon={FileText} viewMode={viewMode} />
        </div>
      </section>

      <Surface>
        <div className={`mb-3 flex flex-wrap ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-2`}>
          <div className="flex items-center gap-2">
            <EventsMonthSelect value={calendarMonth} onChange={setCalendarMonth} label="Calendar month" />
            <span className="text-xs font-semibold" style={{ color: TEXT }}>{year}</span>
            <InfoTip className={DARK_TOOLTIP} label="About the calendar">Company events and public holidays for the month you picked. Today has a circle.</InfoTip>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" className="h-8 text-xs" onClick={() => { reloadEvents(); toast.success("Calendar refreshed"); }}><RefreshCw /> Refresh Calendar</Button>
            <Button type="button" size="sm" className="h-8 text-xs text-white hover:opacity-90" style={{ background: C.magenta }} aria-expanded={filtersOpen} aria-controls="events-calendar-filters" onClick={() => setFiltersOpen(open => !open)}><Filter /> Filters</Button>
          </div>
        </div>
        {filtersOpen && (
          <div id="events-calendar-filters" className="mb-3 rounded-lg border border-border p-3">
            <p className="mb-2 text-[11px] font-semibold" style={{ color: TEXT }}>Select the holidays you want to make visible</p>
            <div className="flex flex-wrap gap-4">
              {HOLIDAY_CATEGORIES.map(category => (
                <div key={category} className="flex items-center gap-2">
                  <Checkbox id={`holiday-filter-${category}`} checked={state.visibleCategories.includes(category)} onCheckedChange={checked => toggleCategory(category, checked === true)} />
                  <Label htmlFor={`holiday-filter-${category}`} className="text-xs font-normal" style={{ color: TEXT }}>{category} Holidays</Label>
                </div>
              ))}
            </div>
          </div>
        )}
        <MonthCalendar year={year} monthIndex={calendarMonth} items={items} viewMode={viewMode} />
        <div className="mt-2 flex flex-wrap gap-3 text-[10px]" style={{ color: TEXT }}>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: EVENT_COLOURS.event.colour }} />Company Events</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: EVENT_COLOURS.holiday.colour }} />Public Holidays</span>
        </div>
      </Surface>

      <Surface>
        <div className="-mx-4 -mt-4 mb-4"><TabBar<EventsTab> label="Events" active={tab} onChange={setTab} tabs={TABS} /></div>
        {tab === "company-events" && <CompanyEventsTab viewMode={viewMode} onView={setViewing} />}
        {tab === "public-holidays" && <HolidaysTab viewMode={viewMode} onView={setViewing} />}
        {tab === "anniversary" && <AnniversaryTab viewMode={viewMode} />}
        {tab === "templates" && <TemplatesTab viewMode={viewMode} onView={setViewing} />}
      </Surface>
      <ViewRecordDialog target={viewing} onClose={() => setViewing(null)} />
    </EventsFrame>
    </EmployeeNavigationShell>
  );
}
