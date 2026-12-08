// Events Concept pages. Cards, KPIs, tables and pagers come from the Attendance Concept kit
// (the Employee Overview foundation); dialogs come from the existing Events module.
import { useMemo, useState } from "react";
import {
  AlertTriangle, Bell, Cake, CalendarDays, CalendarHeart, CheckCircle2, ChevronLeft, ChevronRight, Eye, FileText, Flag, Pencil, Search, Settings2, Trash2,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useEmployees } from "../employeeStore";
import { toast } from "../lib/toast";
import { C, type ViewMode } from "../tokens";
import { fullName } from "../workforce";
import { RowActions } from "../attendance/AttendanceListPage";
import { Card, EmptyNote, Kpi, KpiGrid, Pager, SectionHeader, Segmented, SortHeader, Td, Th, grid, usePaged, type SortState } from "../attendance-concept/ui/kit";
import {
  HOLIDAY_CATEGORIES, MONTHS, anniversariesInMonth, birthdaysInMonth, eventsActions, formatDate, formatDateTime, formatTime, holidayStatus, overlapsMonth, parseReminderPeriods, sanitizeHtml,
  scopeCount, scopeLabel, templateUsage, todayIso, todayParts, useEvents, yearsOfService, type CompanyEvent, type EventTemplate, type HolidayCategory, type PublicHoliday,
} from "../events/eventsData";
import { EventsMonthSelect, EventsYearSelect, MonthCalendar } from "../events/eventsUi";
import { AnniversaryDialog, CompanyEventDialog, ConfirmDelete, PublicHolidayDialog, TemplateDialog, ViewRecordDialog, type ViewTarget } from "../events/eventDialogs";
import { KIND_META, agenda, attentionChecks, itemsOnDay, monthCalendarItems, nextDays, type AgendaItem, type Layers } from "./conceptData";
import type { CreateKind, EventsConceptPage } from "./EventsConceptModule";
import { useFacets, type FacetDef } from "../volunteering-concept/facets";

type PageProps = { viewMode: ViewMode; onNavigate: (page: EventsConceptPage) => void; onCreate: (kind: CreateKind) => void };
const TEXT = C.tertiary400;

function KindChip({ kind }: { kind: AgendaItem["kind"] }) {
  const meta = KIND_META[kind];
  return <span className="inline-flex whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-medium" style={{ background: meta.background, color: meta.colour }}>{meta.label}</span>;
}

function AgendaList({ items, empty }: { items: AgendaItem[]; empty: string }) {
  if (!items.length) return <EmptyNote>{empty}</EmptyNote>;
  const byDate = new Map<string, AgendaItem[]>();
  items.forEach(item => byDate.set(item.date, [...(byDate.get(item.date) ?? []), item]));
  return (
    <ol className="grid gap-3">
      {[...byDate.entries()].map(([date, dayItems]) => (
        <li key={date}>
          <p className="mb-1 text-[12px] font-semibold" style={{ color: TEXT }}>{date === todayIso() ? "Today · " : ""}{formatDate(date)}</p>
          <ul className="grid gap-1">
            {dayItems.map(item => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                <span className="min-w-0"><span className="block truncate text-[12px] font-semibold" style={{ color: TEXT }}>{item.title}</span><span className="block truncate text-[11px]" style={{ color: TEXT }}>{item.detail}</span></span>
                <KindChip kind={item.kind} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

// ─── Overview ─────────────────────────────────────────────────────────────────
export function Overview({ viewMode, onNavigate, onCreate }: PageProps) {
  const state = useEvents();
  const employees = useEmployees();
  const today = todayIso();
  const parts = todayParts();
  const [year, setYear] = useState(parts.year);
  const [monthIndex, setMonthIndex] = useState(parts.monthIndex);
  const window30 = nextDays(today, 30);
  const coming = useMemo(() => agenda(state, employees, window30.from, window30.to), [state, employees, window30.from, window30.to]);
  const checks = attentionChecks(state, today);
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  const kpis = {
    events: state.events.filter(item => overlapsMonth(item.startDate, item.endDate, year, monthIndex)).length,
    holidays: state.holidays.filter(item => overlapsMonth(item.startDate, item.endDate, year, monthIndex)).length,
    birthdays: birthdaysInMonth(employees, monthIndex).length,
    anniversaries: anniversariesInMonth(employees, year, monthIndex).length,
    notifications: [...state.events, ...state.holidays].filter(item => item.notifyAt.startsWith(prefix)).length,
    templates: state.templates.length,
  };
  const people = coming.filter(item => item.kind === "birthday" || item.kind === "anniversary");
  const dated = coming.filter(item => item.kind === "event" || item.kind === "holiday");
  const attention: Array<{ id: string; done: boolean; title: string; detail: string; action: string; onAction: () => void }> = [
    { id: "templates", done: !checks.noTemplates, title: "Event templates", detail: checks.noTemplates ? "No templates yet. Events, holidays and anniversary notifications each need a template." : `${state.templates.length} template${state.templates.length > 1 ? "s" : ""} available.`, action: checks.noTemplates ? "Create template" : "View templates", onAction: () => checks.noTemplates ? onCreate("template") : onNavigate("templates") },
    { id: "anniversary", done: !checks.anniversaryNotSetUp, title: "Anniversary notifications", detail: checks.anniversaryNotSetUp ? "Setup required: choose the Date of Birth and Employment Date templates." : "Birthday and work anniversary templates are set.", action: checks.anniversaryNotSetUp ? "Set up" : "Review", onAction: () => onNavigate("templates") },
    { id: "late", done: checks.notifyAfterStart.length === 0, title: "Notifications after the start", detail: checks.notifyAfterStart.length ? `${checks.notifyAfterStart.length} upcoming record${checks.notifyAfterStart.length > 1 ? "s are" : " is"} set to notify after it starts: ${checks.notifyAfterStart.slice(0, 3).map(item => item.name).join(", ")}.` : "No upcoming record notifies after it starts.", action: "Open list", onAction: () => onNavigate("register") },
    { id: "category", done: checks.uncategorised.length === 0, title: "Holiday categories", detail: checks.uncategorised.length ? `${checks.uncategorised.length} holiday${checks.uncategorised.length > 1 ? "s have" : " has"} no category, so the calendar's holiday filters cannot hide ${checks.uncategorised.length > 1 ? "them" : "it"}.` : "Every holiday has a category.", action: "Open list", onAction: () => onNavigate("register") },
  ];

  return (
    <>
      <Card>
        <SectionHeader title="This month" description={`${MONTHS[monthIndex]} ${year}`} action={<div className="flex flex-wrap gap-2"><EventsMonthSelect value={monthIndex} onChange={setMonthIndex} /><EventsYearSelect value={year} onChange={setYear} /></div>} />
        <KpiGrid count={6}>
          <Kpi surface="overview" label="Company Events" value={kpis.events} icon={CalendarDays} onClick={() => onNavigate("register")} info="Company events happening this month." />
          <Kpi surface="overview" label="Public Holidays" value={kpis.holidays} icon={Flag} onClick={() => onNavigate("register")} info="Public holidays this month." />
          <Kpi surface="overview" label="Birthdays" value={kpis.birthdays} icon={Cake} onClick={() => onNavigate("celebrations")} info="Staff with a birthday this month." />
          <Kpi surface="overview" label="Work Anniversaries" value={kpis.anniversaries} icon={CalendarHeart} onClick={() => onNavigate("celebrations")} info="Staff who reach another full year at work this month." />
          <Kpi surface="overview" label="Notifications Scheduled" value={kpis.notifications} icon={Bell} info="Messages about events and holidays this month." />
          <Kpi surface="overview" label="Templates" value={kpis.templates} icon={FileText} onClick={() => onNavigate("templates")} info="All saved event templates." />
        </KpiGrid>
      </Card>
      <div className="grid gap-5" style={grid(viewMode, 2, 1)}>
        <Card>
          <SectionHeader title="Coming up" description="Company events and public holidays in the next 30 days" action={<Button type="button" variant="outline" size="sm" onClick={() => onNavigate("calendar")}><CalendarDays /> Open calendar</Button>} />
          <AgendaList items={dated.slice(0, 10)} empty="No company events or public holidays in the next 30 days. Create one with the buttons above." />
        </Card>
        <Card>
          <SectionHeader title="Needs attention" description="Set-up and notification checks" />
          <ul className="grid gap-2">
            {attention.map(item => (
              <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border p-3">
                <span className="flex min-w-0 flex-1 gap-2">
                  {item.done ? <CheckCircle2 className="mt-0.5 size-4 flex-shrink-0" style={{ color: "var(--s-success)" }} aria-label="Done" /> : <AlertTriangle className="mt-0.5 size-4 flex-shrink-0" style={{ color: "var(--s-warning)" }} aria-label="Needs attention" />}
                  <span className="min-w-0"><span className="block text-[12px] font-semibold" style={{ color: TEXT }}>{item.title}</span><span className="block text-[12px]" style={{ color: TEXT }}>{item.detail}</span></span>
                </span>
                <Button type="button" variant="soft" size="sm" className="h-7 text-[12px]" onClick={item.onAction}>{item.action}</Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card>
        <SectionHeader title="Birthdays and work anniversaries" description={`Next 30 days · ${people.length} employee${people.length === 1 ? "" : "s"}`} action={<Button type="button" variant="outline" size="sm" onClick={() => onNavigate("celebrations")}>View all</Button>} />
        <div className="grid gap-x-5" style={grid(viewMode, 2, 1)}>
          <AgendaList items={people.slice(0, 6)} empty="No birthdays or work anniversaries in the next 30 days." />
          {people.length > 6 && <AgendaList items={people.slice(6, 12)} empty="" />}
        </div>
      </Card>
    </>
  );
}

// ─── Calendar ─────────────────────────────────────────────────────────────────
export function CalendarPage({ viewMode }: PageProps) {
  const state = useEvents();
  const employees = useEmployees();
  const parts = todayParts();
  const [month, setMonth] = useState(parts);
  const [selectedDay, setSelectedDay] = useState(todayIso());
  const [layers, setLayers] = useState<Layers>({ event: true, birthday: true, anniversary: true, holidayCategories: state.visibleCategories, uncategorised: true });
  const items = useMemo(() => monthCalendarItems(state, employees, month.year, month.monthIndex, layers), [state, employees, month, layers]);
  const dayItems = useMemo(() => itemsOnDay(state, employees, selectedDay, layers), [state, employees, selectedDay, layers]);
  const shift = (delta: number) => setMonth(current => { const index = current.monthIndex + delta; return { year: current.year + Math.floor(index / 12), monthIndex: ((index % 12) + 12) % 12 }; });
  const toggleCategory = (category: HolidayCategory, checked: boolean) => {
    const next = checked ? [...new Set([...layers.holidayCategories, category])] : layers.holidayCategories.filter(item => item !== category);
    setLayers(current => ({ ...current, holidayCategories: next }));
    eventsActions.setVisibleCategories(next);
  };
  const layer = (id: string, label: string, colour: string, checked: boolean, onChange: (checked: boolean) => void) => (
    <div key={id} className="flex items-center gap-2">
      <Checkbox id={`layer-${id}`} checked={checked} onCheckedChange={value => onChange(value === true)} />
      <Label htmlFor={`layer-${id}`} className="flex items-center gap-1.5 text-[12px] font-normal" style={{ color: TEXT }}><span className="size-2 rounded-full" style={{ background: colour }} />{label}</Label>
    </div>
  );
  return (
    <div className="grid gap-5" style={{ gridTemplateColumns: viewMode === "desktop" ? "minmax(0, 1fr) 320px" : "minmax(0, 1fr)" }}>
      <Card>
        <SectionHeader title={`${MONTHS[month.monthIndex]} ${month.year}`} action={
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="icon" className="size-8" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft /></Button>
            <EventsMonthSelect value={month.monthIndex} onChange={monthIndex => setMonth(current => ({ ...current, monthIndex }))} label="Calendar month" />
            <EventsYearSelect value={month.year} onChange={year => setMonth(current => ({ ...current, year }))} label="Calendar year" />
            <Button type="button" variant="outline" size="icon" className="size-8" aria-label="Next month" onClick={() => shift(1)}><ChevronRight /></Button>
            <Button type="button" variant="soft" size="sm" className="h-8" onClick={() => { setMonth(todayParts()); setSelectedDay(todayIso()); }}>Today</Button>
          </div>
        } />
        <div className="mb-3 flex flex-wrap gap-x-5 gap-y-2" role="group" aria-label="Show on calendar">
          {layer("event", "Company events", KIND_META.event.colour, layers.event, checked => setLayers(current => ({ ...current, event: checked })))}
          {HOLIDAY_CATEGORIES.map(category => layer(category, `${category} holidays`, KIND_META.holiday.colour, layers.holidayCategories.includes(category), checked => toggleCategory(category, checked)))}
          {layer("uncategorised", "Holidays without a category", KIND_META.holiday.colour, layers.uncategorised, checked => setLayers(current => ({ ...current, uncategorised: checked })))}
          {layer("birthday", "Birthdays", KIND_META.birthday.colour, layers.birthday, checked => setLayers(current => ({ ...current, birthday: checked })))}
          {layer("anniversary", "Work anniversaries", KIND_META.anniversary.colour, layers.anniversary, checked => setLayers(current => ({ ...current, anniversary: checked })))}
        </div>
        <MonthCalendar year={month.year} monthIndex={month.monthIndex} items={items} viewMode={viewMode} selectedDay={selectedDay} onSelectDay={setSelectedDay} />
      </Card>
      <Card>
        <SectionHeader title={formatDate(selectedDay)} description={`${dayItems.length} item${dayItems.length === 1 ? "" : "s"}`} />
        <AgendaList items={dayItems} empty="Nothing on this day for the layers shown." />
      </Card>
    </div>
  );
}

// ─── Events & Holidays register ───────────────────────────────────────────────
type Row = { id: string; type: "event" | "holiday"; name: string; scope: string; start: string; end: string; time: string; location: string; status: string; notifyAt: string; record: CompanyEvent | PublicHoliday };
type SortKey = "name" | "start" | "notifyAt";
// Faceted filters for the register (Attendance Concept / Volunteering Concept approach). Defined once so the
// facet counts are only recalculated when the records or the selection change.
const REGISTER_FACETS: FacetDef[] = [
  { key: "type", label: "Type", values: ["event", "holiday"], labelOf: value => (value === "event" ? "Company events" : "Public holidays") },
  { key: "when", label: "When", values: ["Upcoming", "Past"] },
  { key: "status", label: "Status" },
  { key: "scope", label: "Assigned to", labelOf: value => scopeLabel(value) },
  { key: "category", label: "Holiday category" },
  { key: "start", label: "Dates", kind: "date" },
];
const pickRegister = (row: Row & { when: string; category: string[] }, key: string): string | string[] =>
  key === "type" ? row.type : key === "when" ? row.when : key === "status" ? row.status : key === "scope" ? row.scope : key === "category" ? row.category : row.start;

export function Register({ viewMode }: PageProps) {
  const state = useEvents();
  const employees = useEmployees();
  const today = todayIso();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "start", direction: "asc" });
  const [viewing, setViewing] = useState<ViewTarget | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const all = useMemo(() => {
    const records: Row[] = [
      ...state.events.map(item => ({ id: item.id, type: "event" as const, name: item.name, scope: item.scope, start: item.startDate, end: item.endDate, time: `${formatTime(item.startTime)} – ${formatTime(item.endTime)}`, location: item.location, status: holidayStatus(item, today), notifyAt: item.notifyAt, record: item })),
      ...state.holidays.map(item => ({ id: item.id, type: "holiday" as const, name: item.name, scope: item.scope, start: item.startDate, end: item.endDate, time: "All day", location: item.category ? `${item.category} holiday` : "—", status: holidayStatus(item, today), notifyAt: item.notifyAt, record: item })),
    ];
    return records.map(row => ({ ...row, when: row.end >= today ? "Upcoming" : "Past", category: row.type === "holiday" && (row.record as PublicHoliday).category ? [(row.record as PublicHoliday).category as string] : [] }));
  }, [state.events, state.holidays, today]);
  const faceted = useFacets(all, REGISTER_FACETS, pickRegister);
  const rows = useMemo(() => {
    const text = search.trim().toLowerCase();
    return faceted
      .filter(row => !text || [row.name, row.location, scopeLabel(row.scope)].some(value => value.toLowerCase().includes(text)))
      .sort((a, b) => (sort.direction === "asc" ? 1 : -1) * String(a[sort.key]).localeCompare(String(b[sort.key])));
  }, [faceted, search, sort]);
  const paged = usePaged(rows, 10, `${faceted.length}-${search}`);
  const total = state.events.length + state.holidays.length;
  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-[12px]" style={{ color: TEXT }}>{rows.length} of {total} record{total === 1 ? "" : "s"}</p>
        <div className={`relative ${viewMode === "mobile" ? "w-full" : "w-72"}`}>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: TEXT }} />
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name, location or scope" aria-label="Search events and holidays" className="h-8 pl-9 text-[12px]" />
        </div>
      </div>
      <div className="overflow-x-auto border-t border-border">
        <table className="w-full min-w-[980px] border-collapse">
          <thead><tr className="border-b border-border">
            <SortHeader label="Name" sortKey="name" sort={sort} onSort={setSort} /><Th>Type</Th><Th>Assigned to</Th>
            <SortHeader label="Dates" sortKey="start" sort={sort} onSort={setSort} /><Th>Time</Th><Th>Location / category</Th><Th>Status</Th>
            <SortHeader label="Notification" sortKey="notifyAt" sort={sort} onSort={setSort} /><Th align="right">Actions</Th>
          </tr></thead>
          <tbody>
            {paged.rows.map(row => (
              <tr key={row.id} className="border-b border-border last:border-0">
                <Td className="font-semibold">{row.name}</Td>
                <Td><KindChip kind={row.type} /></Td>
                <Td>{scopeLabel(row.scope)}<span className="block text-[11px]">{scopeCount(row.scope, employees)} employees</span></Td>
                <Td className="whitespace-nowrap">{formatDate(row.start)}{row.end !== row.start && <> – {formatDate(row.end)}</>}</Td>
                <Td className="whitespace-nowrap">{row.time}</Td>
                <Td>{row.location}</Td>
                <Td>{row.status}</Td>
                <Td className="whitespace-nowrap">{formatDateTime(row.notifyAt)}</Td>
                <Td align="right"><RowActions label={`Actions for ${row.name}`} items={[
                  { label: "View", icon: Eye, onSelect: () => setViewing(row.type === "event" ? { kind: "event", record: row.record as CompanyEvent } : { kind: "holiday", record: row.record as PublicHoliday }) },
                  { label: "Edit", icon: Pencil, onSelect: () => setEditing(row) },
                  { label: "Delete", icon: Trash2, destructive: true, onSelect: () => setDeleting(row) },
                ]} /></Td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="px-4"><EmptyNote>{total === 0 ? "No company events or public holidays yet. Use Create Company Event or Create Public Holiday above." : "Nothing matches these filters."}</EmptyNote></div>}
      </div>
      <Pager paged={paged as never} label="records" />
      <ViewRecordDialog target={viewing} onClose={() => setViewing(null)} />
      <CompanyEventDialog open={editing?.type === "event"} editing={editing?.type === "event" ? editing.record as CompanyEvent : null} onClose={() => setEditing(null)} />
      <PublicHolidayDialog open={editing?.type === "holiday"} withCategory editing={editing?.type === "holiday" ? editing.record as PublicHoliday : null} onClose={() => setEditing(null)} />
      <ConfirmDelete open={Boolean(deleting)} title={`Delete ${deleting?.type === "event" ? "company event" : "public holiday"}?`} description={`${deleting?.name ?? ""} will be removed from the list and the calendar.`} onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { if (deleting.type === "event") eventsActions.deleteEvent(deleting.id); else eventsActions.deleteHoliday(deleting.id); toast.success(deleting.type === "event" ? "Company event deleted" : "Public holiday deleted"); } setDeleting(null); }} />
    </Card>
  );
}

// ─── Birthdays & Anniversaries ────────────────────────────────────────────────
const CELEBRATION_FACETS: FacetDef[] = [{ key: "department", label: "Department" }, { key: "branch", label: "Branch" }];
const pickCelebration = (row: { employee: { department: string; branch: string } }, key: string) => (key === "department" ? row.employee.department : row.employee.branch) || "—";
export function Celebrations({ viewMode, onNavigate }: PageProps) {
  const { anniversary } = useEvents();
  const employees = useEmployees();
  const parts = todayParts();
  const [year, setYear] = useState(parts.year);
  const [monthIndex, setMonthIndex] = useState(parts.monthIndex);
  const [kind, setKind] = useState<"birthday" | "anniversary">("birthday");
  const list = useMemo(() => (kind === "birthday" ? birthdaysInMonth(employees, monthIndex) : anniversariesInMonth(employees, year, monthIndex))
    .map(employee => ({ employee, day: Number((kind === "birthday" ? employee.dateOfBirth : employee.joinDate).slice(8, 10)) }))
    .sort((a, b) => a.day - b.day || fullName(a.employee).localeCompare(fullName(b.employee))), [employees, kind, year, monthIndex]);
  const shown = useFacets(list, CELEBRATION_FACETS, pickCelebration);
  const paged = usePaged(shown, 10, `${kind}-${year}-${monthIndex}-${shown.length}`);
  const templateSet = kind === "birthday" ? Boolean(anniversary?.dobTemplateId) : Boolean(anniversary?.employmentTemplateId);
  return (
    <>
      {!templateSet && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-start gap-2 text-[12px]" style={{ color: TEXT }}><AlertTriangle className="mt-0.5 size-4 flex-shrink-0" style={{ color: "var(--s-warning)" }} aria-hidden="true" />
            Setup required: no {kind === "birthday" ? "Date of Birth" : "Employment Date"} template is chosen, so these employees will not receive a notification.</span>
          <Button type="button" size="sm" variant="soft" onClick={() => onNavigate("templates")}><Settings2 /> Set up notifications</Button>
        </Card>
      )}
      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <Segmented label="Show" value={kind} onChange={setKind} options={[{ value: "birthday", label: "Birthdays" }, { value: "anniversary", label: "Work anniversaries" }]} />
          <div className="flex flex-wrap gap-2"><EventsMonthSelect value={monthIndex} onChange={setMonthIndex} /><EventsYearSelect value={year} onChange={setYear} /></div>
        </div>
        <div className="overflow-x-auto border-t border-border">
          <table className="w-full min-w-[640px] border-collapse">
            <thead><tr className="border-b border-border"><Th>Employee</Th><Th>Department</Th><Th>{kind === "birthday" ? "Birthday" : "Anniversary date"}</Th><Th>{kind === "birthday" ? "Email" : "Years of service"}</Th></tr></thead>
            <tbody>
              {paged.rows.map(({ employee, day }) => (
                <tr key={employee.id} className="border-b border-border last:border-0">
                  <Td className="font-semibold">{fullName(employee)}</Td>
                  <Td>{employee.department}</Td>
                  <Td className="whitespace-nowrap">{formatDate(`${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`)}</Td>
                  <Td>{kind === "birthday" ? employee.email : `${yearsOfService(employee, year)} (joined ${formatDate(employee.joinDate)})`}</Td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <div className="px-4"><EmptyNote>{list.length === 0 ? <>No {kind === "birthday" ? "birthdays" : "work anniversaries"} in {MONTHS[monthIndex]} {year}.</> : "Nothing matches these filters."}</EmptyNote></div>}
        </div>
        <Pager paged={paged as never} label="employees" />
      </Card>
      <p className="text-[12px]" style={{ color: TEXT }}>Wedding anniversaries are not shown: wedding dates are not held in the Employee records.</p>
    </>
  );
}

// ─── Templates & Notifications ────────────────────────────────────────────────
export function Templates({ viewMode, onCreate }: PageProps) {
  const state = useEvents();
  const employees = useEmployees();
  const [setupOpen, setSetupOpen] = useState(false);
  const [editing, setEditing] = useState<EventTemplate | null>(null);
  const [viewing, setViewing] = useState<ViewTarget | null>(null);
  const [deleting, setDeleting] = useState<EventTemplate | null>(null);
  const a = state.anniversary;
  const name = (id?: string) => (id && state.templates.find(item => item.id === id)?.name) || "Not chosen";
  const periods = a ? parseReminderPeriods(a.promotionPeriods).periods : [];
  const recipients = (a?.designatedRecipients ?? []).map(id => employees.find(employee => employee.id === id)).filter(Boolean).map(employee => fullName(employee!));
  return (
    <>
      <Card>
        <SectionHeader title="Anniversary notifications" description="Templates and reminder recipients for birthdays, work anniversaries and promotions" action={<Button type="button" size="sm" onClick={() => setSetupOpen(true)}><Settings2 /> {a ? "Edit setup" : "Set up"}</Button>} />
        <dl className="grid gap-3" style={grid(viewMode, 3, 2, 1)}>
          {[
            ["Date of Birth Template", name(a?.dobTemplateId)],
            ["Employment Date Template", name(a?.employmentTemplateId)],
            ["Wedding Anniversary Template", name(a?.weddingTemplateId)],
            ["Promotion template", name(a?.promotionTemplateId)],
            ["Promotion reminders", periods.length ? `${periods.join(", ")} days before` : "Off"],
            ["Reminders for admins", a?.adminReminders ? "On" : "Off"],
            ["Designated recipients", recipients.length ? recipients.join(", ") : "None (line managers always receive reminders)"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border p-3"><dt className="text-[11px]" style={{ color: TEXT }}>{label}</dt><dd className="mt-0.5 text-[12px] font-semibold" style={{ color: value === "Not chosen" ? "var(--s-error)" : TEXT }}>{value}</dd></div>
          ))}
        </dl>
      </Card>
      <Card>
        <SectionHeader title="Event templates" description={`${state.templates.length} template${state.templates.length === 1 ? "" : "s"}`} action={<Button type="button" size="sm" variant="outline" onClick={() => onCreate("template")}><FileText /> Create Event Template</Button>} />
        {state.templates.length === 0 ? <EmptyNote>No event templates yet. Templates hold the message sent for an event, a holiday or an anniversary, with placeholders such as {"{{ event_name }}"} filled in when it is sent.</EmptyNote> : (
          <div className="grid gap-3" style={grid(viewMode, 3, 2, 1)}>
            {state.templates.map(template => {
              const uses = templateUsage(state, template.id);
              return (
                <article key={template.id} className="flex min-w-0 flex-col rounded-lg border border-border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0"><h3 className="truncate text-[13px] font-semibold" style={{ color: TEXT }}>{template.name}</h3><span className="text-[11px]" style={{ color: TEXT }}>Created {formatDate(template.createdAt)} · used by {uses} record{uses === 1 ? "" : "s"}</span></span>
                    <RowActions label={`Actions for ${template.name}`} items={[
                      { label: "View", icon: Eye, onSelect: () => setViewing({ kind: "template", record: template }) },
                      { label: "Edit", icon: Pencil, onSelect: () => setEditing(template) },
                      { label: "Delete", icon: Trash2, destructive: true, onSelect: () => uses ? toast.error(`${template.name} is used by ${uses} record${uses > 1 ? "s" : ""}. Choose another template there first.`) : setDeleting(template) },
                    ]} />
                  </div>
                  <div className="mt-2 line-clamp-4 text-[12px] [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5" style={{ color: TEXT }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(template.body) }} />
                </article>
              );
            })}
          </div>
        )}
      </Card>
      <AnniversaryDialog open={setupOpen} onClose={() => setSetupOpen(false)} />
      <TemplateDialog open={Boolean(editing)} editing={editing} onClose={() => setEditing(null)} />
      <ViewRecordDialog target={viewing} onClose={() => setViewing(null)} />
      <ConfirmDelete open={Boolean(deleting)} title="Delete event template?" description={`${deleting?.name ?? ""} will be removed.`} onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { eventsActions.deleteTemplate(deleting.id); toast.success("Event template deleted"); } setDeleting(null); }} />
    </>
  );
}
