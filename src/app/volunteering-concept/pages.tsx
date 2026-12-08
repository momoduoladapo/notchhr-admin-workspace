// Volunteering Concept pages. Same business flow and terminology as the Test product (Dashboard, Categories,
// Volunteering Event, Event Requests with "Employee Event Requests" and "Approved Events"); the improvements
// are in how work is found and finished: faceted filters, a "Needs your action" list, bulk decisions with a
// reason, attendance and hours approval where the approved volunteers are listed, and per-employee history.
import { useContext, useMemo, useState } from "react";
import { CalendarCheck, CheckCheck, Clock, Eye, Hourglass, ListChecks, Pencil, Star, Tags, Trash2, UserCheck, Users, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../components/ui/sheet";
import { useEmployees } from "../employeeStore";
import { DonutChart } from "../lib/charts";
import { toast } from "../lib/toast";
import { C, type ViewMode } from "../tokens";
import type { Employee } from "../workforce";
import { fullName } from "../workforce";
import { Card, EmptyNote, Kpi, KpiGrid, Pager, SectionHeader, Td, Th, grid, usePaged } from "../attendance-concept/ui/kit";
import { SearchBox, StatusPill, TabBar } from "../attendance/attendanceUi";
import { ConfirmDelete } from "../events/eventDialogs";
import { eligibilityLabel, formatDate, formatTime } from "../volunteering/volunteeringData";
import { ConceptCategoryDialog, ReasonDialog } from "./conceptDialogs";
import { approvedMinutes, averageRating, conceptActions, eventState, formatHours, today, useConceptState, type CCategory, type CEvent, type Participation } from "./conceptStore";
import { FacetContext, useFacets, type FacetDef } from "./facets";
import type { VolunteeringConceptPage } from "./VolunteeringConceptModule";

const TEXT = C.tertiary400;
const PIE = [C.purple, C.magenta, "var(--s-info)", "var(--s-success)", "var(--s-warning)", C.tertiary200];
export type PageProps = { viewMode: ViewMode; onNavigate: (page: VolunteeringConceptPage) => void; onCreate: (kind: CEvent["kind"]) => void; onEdit: (event: CEvent) => void };

function useLookups() {
  const state = useConceptState();
  const employees = useEmployees();
  return useMemo(() => {
    const people = new Map<number, Employee>(employees.map(employee => [employee.id, employee]));
    const events = new Map(state.events.map(event => [event.id, event]));
    const categories = new Map(state.categories.map(category => [category.id, category]));
    return { state, people, events, categories, categoryName: (id: string) => categories.get(id)?.name ?? "Removed category" };
  }, [state, employees]);
}

const stateTone = (value: string) => value === "Completed" || value === "Approved" || value === "Attended" ? "success" : value === "Declined" || value === "Did not attend" ? "error" : value === "Pending" || value === "Awaiting approval" || value === "Draft" ? "warning" : "neutral";
const Pill = ({ value }: { value: string }) => <StatusPill tone={stateTone(value) as "success"}>{value}</StatusPill>;
const kindLabel = (kind: CEvent["kind"]) => (kind === "open" ? "Open to eligible employees" : "Specific employees");

function Table({ head, children, empty, colSpan, minWidth = 760 }: { head: React.ReactNode; children: React.ReactNode; empty: string | null; colSpan: number; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" style={{ minWidth }}>
        <thead className="border-b border-border bg-muted/40"><tr>{head}</tr></thead>
        <tbody className="divide-y divide-border">{empty ? <tr><td colSpan={colSpan}><EmptyNote>{empty}</EmptyNote></td></tr> : children}</tbody>
      </table>
    </div>
  );
}

function matches(query: string, ...values: string[]) {
  const q = query.trim().toLowerCase();
  return !q || values.some(value => value.toLowerCase().includes(q));
}

// ─── Overview (Test: Dashboard) ───────────────────────────────────────────────
type EventRow = CEvent & { state: string; category: string };
const EVENT_FACETS: FacetDef[] = [
  { key: "category", label: "Category" },
  { key: "state", label: "Event Status", values: ["Upcoming", "In Progress", "Completed", "Draft"] },
  { key: "kind", label: "Who takes part", values: ["open", "assigned"], labelOf: value => kindLabel(value as CEvent["kind"]) },
  { key: "startDate", label: "Start date", kind: "date" },
];
const pickEvent = (row: EventRow, key: string) => (key === "category" ? row.category : key === "state" ? row.state : key === "startDate" ? row.startDate : row.kind);

function useEventRows() {
  const { state, categoryName } = useLookups();
  return useMemo<EventRow[]>(() => state.events.map(event => ({ ...event, state: eventState(event), category: categoryName(event.categoryId) })), [state.events, categoryName]);
}

export function Overview({ viewMode, onNavigate }: PageProps) {
  const { state, people, events } = useLookups();
  const rows = useFacets(useEventRows(), EVENT_FACETS, pickEvent);
  const ids = new Set(rows.map(row => row.id));
  const part = state.participation.filter(item => ids.has(item.eventId));
  const approved = part.filter(item => item.status === "Approved");
  const pending = part.filter(item => item.status === "Pending");
  const awaiting = part.filter(item => item.hoursStatus === "Awaiting approval");
  const toRecord = approved.filter(item => item.attendance === "Not recorded" && (events.get(item.eventId)?.endDate ?? "9") < today());
  const drafts = rows.filter(row => row.draft);
  const rating = averageRating(part);
  const volunteers = new Set(approved.map(item => item.employeeId)).size;
  const live = rows.filter(row => !row.draft);
  const distribution = [...live.reduce((map, row) => map.set(row.category, (map.get(row.category) ?? 0) + 1), new Map<string, number>())].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const coming = live.filter(row => row.endDate >= today()).sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, 5);
  const active = [...approved.reduce((map, item) => { const cur = map.get(item.employeeId) ?? { events: 0, minutes: 0 }; return map.set(item.employeeId, { events: cur.events + 1, minutes: cur.minutes + (item.hoursStatus === "Approved" ? item.hoursMinutes : 0) }); }, new Map<number, { events: number; minutes: number }>())]
    .sort((a, b) => b[1].events - a[1].events || b[1].minutes - a[1].minutes).slice(0, 5);
  const actions = [
    { label: "Requests waiting for a decision", count: pending.length, go: "requests" as const },
    { label: "Volunteering hours awaiting approval", count: awaiting.length, go: "requests" as const },
    { label: "Attendance not yet recorded for completed events", count: toRecord.length, go: "requests" as const },
    { label: "Draft events not yet published", count: drafts.length, go: "events" as const },
  ];
  return (
    <>
      <KpiGrid count={6}>
        <Kpi surface="overview" label="Total Events" value={live.length} icon={CalendarCheck} sub={`${drafts.length} draft${drafts.length === 1 ? "" : "s"} not counted`} onClick={() => onNavigate("events")} />
        <Kpi surface="overview" label="Events in Progress" value={live.filter(row => row.state === "In Progress").length} icon={Clock} />
        <Kpi surface="overview" label="Approved Volunteers" value={volunteers} icon={UserCheck} sub={`${approved.length} approved places`} onClick={() => onNavigate("volunteers")} />
        <Kpi surface="overview" label="Pending Requests" value={pending.length} icon={Hourglass} onClick={() => onNavigate("requests")} />
        <Kpi surface="overview" label="Approved Volunteering Hours" value={formatHours(approvedMinutes(part))} icon={ListChecks} />
        <Kpi surface="overview" label="Average Rating" value={rating === null ? "—" : rating.toFixed(1)} icon={Star} sub={rating === null ? "No ratings yet" : `${part.filter(item => item.rating !== null).length} ratings`} />
      </KpiGrid>
      <div className="grid gap-4" style={grid(viewMode, 2)}>
        <Card>
          <SectionHeader title="Needs your action" description="Open the list where each item can be finished." />
          <ul className="grid gap-1.5">
            {actions.map(item => (
              <li key={item.label}>
                <button type="button" onClick={() => onNavigate(item.go)} className="flex w-full items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-left text-[12px] hover:border-primary/40" style={{ color: TEXT }}>
                  <span>{item.label}</span><strong className="tabular-nums">{item.count}</strong>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <SectionHeader title="Coming up" description="The next events that are open or in progress." />
          {coming.length === 0 ? <EmptyNote>No upcoming events for the selected filters.</EmptyNote> : (
            <ul className="grid gap-2">
              {coming.map(row => {
                const count = state.participation.filter(item => item.eventId === row.id && item.status === "Approved").length;
                return <li key={row.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px]" style={{ color: TEXT }}><span className="min-w-0 max-w-full"><strong className="block truncate">{row.name}</strong><span>{formatDate(row.startDate)} · {row.category}</span></span><span className="flex flex-shrink-0 items-center gap-2"><span>{count} volunteer{count === 1 ? "" : "s"}</span><Pill value={row.state} /></span></li>;
              })}
            </ul>
          )}
        </Card>
        <Card>
          <SectionHeader title="Event Distribution By Category" description="Published events in the current filters." />
          {distribution.length === 0 ? <EmptyNote>No events found for the selected filters.</EmptyNote> : (
            <div className="flex flex-wrap items-center gap-4">
              <DonutChart data={distribution.map((item, index) => ({ ...item, color: PIE[index % PIE.length] }))} size={180} gap={distribution.length === 1 ? 0.1 : 0} valueLabel="events" textColor={TEXT} />
              <ul className="grid gap-1.5 text-[12px]" style={{ color: TEXT }}>{distribution.map((item, index) => <li key={item.name} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: PIE[index % PIE.length] }} />{item.name}: <strong>{item.value}</strong></li>)}</ul>
            </div>
          )}
        </Card>
        <Card>
          <SectionHeader title="Most Active Employees" description="Top 5 volunteers by approved events." action={<Button type="button" size="sm" variant="ghost" onClick={() => onNavigate("volunteers")}>All volunteers</Button>} />
          {active.length === 0 ? <EmptyNote>No approved volunteers for the selected filters.</EmptyNote> : (
            <Table colSpan={5} empty={null} minWidth={420} head={<><Th>#</Th><Th>Employee Name</Th><Th>Department</Th><Th align="right">Events</Th><Th align="right">Hours</Th></>}>
              {active.map(([employeeId, value], index) => { const person = people.get(employeeId); return <tr key={employeeId}><Td>{index + 1}</Td><Td>{person ? fullName(person) : "Former employee"}</Td><Td>{person?.department ?? "—"}</Td><Td align="right">{value.events}</Td><Td align="right">{formatHours(value.minutes)}</Td></tr>; })}
            </Table>
          )}
        </Card>
      </div>
      <Card>
        <SectionHeader title="Recent changes" description="Changes made in this browser session." />
        {state.log.length === 0 ? <EmptyNote>No changes yet. Decisions, new events and categories you add will be listed here.</EmptyNote> : <ul className="grid gap-1 text-[12px]" style={{ color: TEXT }}>{state.log.slice(0, 8).map(item => <li key={item.at + item.text}>{new Date(item.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} — {item.text}</li>)}</ul>}
      </Card>
    </>
  );
}

// ─── Volunteering Events ──────────────────────────────────────────────────────
export function EventsPage({ viewMode, onEdit }: PageProps) {
  const { state, people } = useLookups();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<CEvent | null>(null);
  const filtered = useFacets(useEventRows(), EVENT_FACETS, pickEvent);
  const rows = filtered.filter(row => matches(query, row.name, row.location)).sort((a, b) => b.startDate.localeCompare(a.startDate));
  const paged = usePaged(rows, 10, `${query}-${rows.length}`);
  const stats = (eventId: string) => { const p = state.participation.filter(item => item.eventId === eventId); return { volunteers: p.filter(item => item.status === "Approved").length, pending: p.filter(item => item.status === "Pending").length, minutes: approvedMinutes(p), rating: averageRating(p), all: p }; };
  const open = rows.find(row => row.id === openId) ?? null;
  const openStats = open ? stats(open.id) : null;
  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 pb-3">
        <SectionHeader title="Available Volunteering Events" description={`${rows.length} event${rows.length === 1 ? "" : "s"}`} />
        <SearchBox value={query} onChange={setQuery} placeholder="Search by event name or location" viewMode={viewMode} />
      </div>
      <Table colSpan={10} empty={paged.total ? null : "No events match the search and filters. Remove a filter or clear the search."}
        head={<><Th>Events Name</Th><Th>Category</Th><Th>Who takes part</Th><Th>Start Date</Th><Th>Time</Th><Th align="right">Budgeted Hours</Th><Th align="right">Volunteers</Th><Th align="right">Total Hours</Th><Th>Status</Th><Th>Actions</Th></>}>
        {paged.rows.map(row => { const s = stats(row.id); return (
          <tr key={row.id} className="hover:bg-muted/40">
            <Td><button type="button" className="text-left font-semibold hover:underline" onClick={() => setOpenId(row.id)}>{row.name}</button></Td>
            <Td>{row.category}</Td><Td>{row.kind === "open" ? eligibilityLabel(row.eligibility) : "Specific employees"}</Td><Td>{formatDate(row.startDate)}{row.endDate !== row.startDate ? ` – ${formatDate(row.endDate)}` : ""}</Td>
            <Td>{formatTime(row.startTime)} – {formatTime(row.endTime)}</Td><Td align="right">{formatHours(row.budgetedMinutes)}</Td>
            <Td align="right">{s.volunteers}{s.pending ? <span className="block text-[10px]">{s.pending} pending</span> : null}</Td><Td align="right">{formatHours(s.minutes)}</Td><Td><Pill value={row.state} /></Td>
            <Td><span className="flex gap-1"><Button type="button" size="icon" variant="ghost" className="size-7" aria-label={`View ${row.name}`} onClick={() => setOpenId(row.id)}><Eye /></Button><Button type="button" size="icon" variant="ghost" className="size-7" aria-label={`Edit ${row.name}`} onClick={() => onEdit(row)}><Pencil /></Button></span></Td>
          </tr>
        ); })}
      </Table>
      <Pager paged={paged as never} label="events" />
      <Sheet open={Boolean(open)} onOpenChange={next => { if (!next) setOpenId(null); }}>
        <SheetContent side="right" className="flex w-[min(96vw,480px)] flex-col overflow-y-auto font-['Poppins'] sm:max-w-[480px]">
          {open && openStats && (
            <>
              <SheetHeader><SheetTitle className="text-base">{open.name}</SheetTitle><SheetDescription className="text-xs">{open.category} · {kindLabel(open.kind)}</SheetDescription></SheetHeader>
              <div className="grid gap-3 px-4 pb-4 text-[12px]" style={{ color: TEXT }}>
                <div className="flex flex-wrap gap-2"><Pill value={open.state} />{open.kind === "open" && <StatusPill tone="neutral">{eligibilityLabel(open.eligibility)}</StatusPill>}</div>
                <p>{open.description}</p>
                <dl className="grid grid-cols-2 gap-2">
                  <div><dt className="font-semibold">Location</dt><dd>{open.location}</dd></div>
                  <div><dt className="font-semibold">Dates</dt><dd>{formatDate(open.startDate)}{open.endDate !== open.startDate ? ` – ${formatDate(open.endDate)}` : ""}</dd></div>
                  <div><dt className="font-semibold">Time</dt><dd>{formatTime(open.startTime)} – {formatTime(open.endTime)}</dd></div>
                  <div><dt className="font-semibold">Budgeted Time</dt><dd>{formatHours(open.budgetedMinutes)}</dd></div>
                  <div><dt className="font-semibold">Approved hours</dt><dd>{formatHours(openStats.minutes)}</dd></div>
                  <div><dt className="font-semibold">Av. Rating</dt><dd>{openStats.rating === null ? "—" : openStats.rating.toFixed(1)}</dd></div>
                </dl>
                <div className="flex flex-wrap gap-2">
                  {open.draft && <Button type="button" size="sm" onClick={() => { conceptActions.publish(open.id); toast.success("Event published"); }}>Publish event</Button>}
                  <Button type="button" size="sm" variant="outline" onClick={() => { onEdit(open); setOpenId(null); }}><Pencil /> Edit</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setDeleting(open)}><Trash2 /> Delete</Button>
                </div>
                <strong className="mt-2 text-[13px]">Participants ({openStats.all.length})</strong>
                {openStats.all.length === 0 ? <EmptyNote>{open.draft ? "Publish the event so eligible employees can apply." : "No applications yet."}</EmptyNote> : (
                  <ul className="grid gap-1.5">{openStats.all.map(item => { const person = people.get(item.employeeId); return <li key={item.id} className="flex items-center justify-between gap-2 border-b border-border pb-1.5"><span className="min-w-0"><span className="block truncate font-semibold">{person ? fullName(person) : "Former employee"}</span><span>{person?.department} · {item.source}</span></span><Pill value={item.status} /></li>; })}</ul>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <ConfirmDelete open={Boolean(deleting)} title="Delete event?" description={`${deleting?.name ?? ""} and its ${deleting ? state.participation.filter(item => item.eventId === deleting.id).length : 0} participation records will be removed.`} onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { conceptActions.deleteEvent(deleting.id); setOpenId(null); toast.success("Event deleted"); } setDeleting(null); }} />
    </Card>
  );
}

// ─── Event Requests ───────────────────────────────────────────────────────────
type RequestRow = Participation & { event: CEvent; person?: Employee; name: string; category: string; eventStatus: string; department: string; branch: string; eventDate: string };
type RequestTab = "requests" | "approved";
const REQUEST_FACETS: FacetDef[] = [
  { key: "status", label: "Status", values: ["Pending", "Approved", "Declined"] },
  { key: "source", label: "Source", values: ["Employee", "Admin"] },
  { key: "category", label: "Category" },
  { key: "department", label: "Department" },
  { key: "branch", label: "Branch" },
  { key: "eventDate", label: "Event date", kind: "date" },
];
const APPROVED_FACETS: FacetDef[] = [
  { key: "eventStatus", label: "Event Status", values: ["Upcoming", "In Progress", "Completed"] },
  { key: "attendance", label: "Attendance", values: ["Not recorded", "Attended", "Did not attend"] },
  { key: "hoursStatus", label: "Hours Approval", values: ["Not submitted", "Awaiting approval", "Approved", "Declined"] },
  { key: "category", label: "Category" },
  { key: "department", label: "Department" },
  { key: "eventDate", label: "Event date", kind: "date" },
];
const pickRequest = (row: RequestRow, key: string) => String((row as unknown as Record<string, unknown>)[key] ?? "");

export function RequestsPage({ viewMode }: PageProps) {
  const { state, people, events, categoryName } = useLookups();
  const [tab, setTab] = useState<RequestTab>("requests");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [declining, setDeclining] = useState<string[] | null>(null);
  const all = useMemo<RequestRow[]>(() => state.participation.flatMap(item => {
    const event = events.get(item.eventId); if (!event) return [];
    const person = people.get(item.employeeId);
    return [{ ...item, event, person, name: person ? fullName(person) : "Former employee", category: categoryName(event.categoryId), eventStatus: eventState(event), department: person?.department ?? "—", branch: person?.branch ?? "—", eventDate: event.startDate }];
  }), [state.participation, events, people, categoryName]);
  const base = tab === "requests" ? all : all.filter(row => row.status === "Approved");
  const filtered = useFacets(base, tab === "requests" ? REQUEST_FACETS : APPROVED_FACETS, pickRequest);
  const rows = filtered.filter(row => matches(query, row.name, row.event.name)).sort((a, b) => (a.status === "Pending" ? -1 : 0) - (b.status === "Pending" ? -1 : 0) || b.requestedAt.localeCompare(a.requestedAt));
  const paged = usePaged(rows, 10, `${tab}-${query}-${rows.length}`);
  const visibleIds = new Set(rows.map(row => row.id));
  const chosen = selected.filter(id => visibleIds.has(id));
  const chosenRows = rows.filter(row => chosen.includes(row.id));
  const canSelect = (row: RequestRow) => tab === "requests" ? row.status === "Pending" : row.hoursStatus === "Awaiting approval" || (row.attendance === "Not recorded" && row.event.startDate <= today());
  const pageSelectable = paged.rows.filter(canSelect).map(row => row.id);
  const toggle = (id: string, on: boolean) => setSelected(current => on ? [...current, id] : current.filter(item => item !== id));
  const done = (message: string) => { toast.success(message); setSelected([]); };
  const facets = useContext(FacetContext);
  const switchTab = (next: RequestTab) => { setTab(next); setSelected([]); facets.setSelection({}); };
  const pendingCount = all.filter(row => row.status === "Pending").length;
  return (
    <Card padded={false}>
      <TabBar label="Event request lists" active={tab} onChange={switchTab} tabs={[{ id: "requests", label: "Employee Event Requests", count: pendingCount }, { id: "approved", label: "Approved Events", count: all.filter(row => row.status === "Approved").length }]} />
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 pb-3">
        <span className="text-[12px]" style={{ color: TEXT }}>{tab === "requests" ? "Approve or decline applications. Select several pending requests to decide them together." : "Record attendance after the event, then approve the hours volunteers submit."}</span>
        <SearchBox value={query} onChange={setQuery} placeholder="Search employee or event" viewMode={viewMode} />
      </div>
      {chosen.length > 0 && (
        <div className="mx-4 mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-muted/40 px-3 py-2 text-[12px]" role="region" aria-label="Bulk actions" style={{ color: TEXT }}>
          <strong>{chosen.length} selected</strong>
          {tab === "requests" ? (
            <>
              <Button type="button" size="sm" onClick={() => { conceptActions.decide(chosen, "Approved"); done(`Approved ${chosen.length} request${chosen.length > 1 ? "s" : ""}`); }}><CheckCheck /> Approve</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setDeclining(chosen)}><X /> Decline</Button>
            </>
          ) : (
            <>
              {chosenRows.some(row => row.attendance === "Not recorded") && <Button type="button" size="sm" variant="outline" onClick={() => { const ids = chosenRows.filter(row => row.attendance === "Not recorded").map(row => row.id); conceptActions.setAttendance(ids, "Attended"); done(`Marked ${ids.length} as attended`); }}>Mark attended</Button>}
              {chosenRows.some(row => row.hoursStatus === "Awaiting approval") && <Button type="button" size="sm" onClick={() => { const ids = chosenRows.filter(row => row.hoursStatus === "Awaiting approval").map(row => row.id); conceptActions.decideHours(ids, "Approved"); done(`Approved hours for ${ids.length} volunteer${ids.length > 1 ? "s" : ""}`); }}>Approve hours</Button>}
            </>
          )}
          <Button type="button" size="sm" variant="ghost" onClick={() => setSelected([])}>Clear selection</Button>
        </div>
      )}
      <Table colSpan={tab === "requests" ? 9 : 10} empty={paged.total ? null : "No requests match the search and filters. Remove a filter or clear the search."}
        head={<>
          <th className="w-10 px-3"><Checkbox aria-label="Select all on this page" disabled={!pageSelectable.length} checked={pageSelectable.length > 0 && pageSelectable.every(id => chosen.includes(id))} onCheckedChange={on => setSelected(current => on === true ? [...new Set([...current, ...pageSelectable])] : current.filter(id => !pageSelectable.includes(id)))} /></th>
          <Th>Employee Name</Th><Th>Event Name</Th>
          {tab === "requests" ? <><Th>Department</Th><Th>Start Date</Th><Th>Requested</Th><Th>Status</Th><Th>Source</Th><Th>Actions</Th></>
            : <><Th>Start Date</Th><Th align="right">Volunteering Hours</Th><Th>Event Status</Th><Th>Attendance</Th><Th>Hours Approval</Th><Th>Rating</Th><Th>Actions</Th></>}
        </>}>
        {paged.rows.map(row => (
          <tr key={row.id} className="hover:bg-muted/40">
            <td className="px-3">{canSelect(row) ? <Checkbox aria-label={`Select ${row.name}, ${row.event.name}`} checked={chosen.includes(row.id)} onCheckedChange={on => toggle(row.id, on === true)} /> : null}</td>
            <Td><span className="font-semibold">{row.name}</span><span className="block text-[11px]">{row.branch}</span></Td><Td>{row.event.name}<span className="block text-[11px]">{row.category}</span></Td>
            {tab === "requests" ? (
              <>
                <Td>{row.department}</Td><Td>{formatDate(row.event.startDate)}</Td><Td>{formatDate(row.requestedAt.slice(0, 10))}</Td>
                <Td><Pill value={row.status} />{row.reason && <span className="mt-0.5 block text-[10px]">{row.reason}</span>}</Td><Td>{row.source}</Td>
                <Td>{row.status === "Pending" ? <span className="flex gap-1"><Button type="button" size="sm" variant="soft" className="h-7 text-[11px]" onClick={() => { conceptActions.decide([row.id], "Approved"); toast.success("Request approved"); }}>Approve</Button><Button type="button" size="sm" variant="ghost" className="h-7 text-[11px]" onClick={() => setDeclining([row.id])}>Decline</Button></span> : "—"}</Td>
              </>
            ) : (
              <>
                <Td>{formatDate(row.event.startDate)}</Td><Td align="right">{row.hoursStatus === "Not submitted" ? "—" : formatHours(row.hoursMinutes)}</Td><Td><Pill value={row.eventStatus} /></Td>
                <Td><Pill value={row.attendance} /></Td><Td><Pill value={row.hoursStatus} /></Td><Td>{row.rating === null ? "—" : `${row.rating}.0`}</Td>
                <Td>
                  <span className="flex flex-wrap gap-1">
                    {row.attendance === "Not recorded" && row.event.startDate <= today() && <><Button type="button" size="sm" variant="soft" className="h-7 text-[11px]" onClick={() => { conceptActions.setAttendance([row.id], "Attended"); toast.success("Marked as attended"); }}>Attended</Button><Button type="button" size="sm" variant="ghost" className="h-7 text-[11px]" onClick={() => { conceptActions.setAttendance([row.id], "Did not attend"); toast.success("Marked as did not attend"); }}>Did not attend</Button></>}
                    {row.hoursStatus === "Awaiting approval" && <><Button type="button" size="sm" variant="soft" className="h-7 text-[11px]" onClick={() => { conceptActions.decideHours([row.id], "Approved"); toast.success("Hours approved"); }}>Approve hours</Button><Button type="button" size="sm" variant="ghost" className="h-7 text-[11px]" onClick={() => { conceptActions.decideHours([row.id], "Declined"); toast.success("Hours declined"); }}>Decline hours</Button></>}
                    {row.attendance === "Not recorded" && row.event.startDate > today() && <span className="text-[11px]">After the event starts</span>}
                  </span>
                </Td>
              </>
            )}
          </tr>
        ))}
      </Table>
      <Pager paged={paged as never} label={tab === "requests" ? "requests" : "approved volunteers"} />
      <ReasonDialog open={Boolean(declining)} count={declining?.length ?? 0} onClose={() => setDeclining(null)}
        onConfirm={reason => { if (declining) { conceptActions.decide(declining, "Declined", reason); done(`Declined ${declining.length} request${declining.length > 1 ? "s" : ""}`); } setDeclining(null); }} />
    </Card>
  );
}

// ─── Categories ───────────────────────────────────────────────────────────────
type CategoryRow = CCategory & { status: string; events: number; volunteers: number; minutes: number };
const CATEGORY_FACETS: FacetDef[] = [{ key: "status", label: "Status", values: ["Active", "Inactive"] }, { key: "usage", label: "Usage", values: ["Has events", "No events yet"] }, { key: "createdAt", label: "Date created", kind: "date" }];
const pickCategory = (row: CategoryRow, key: string) => (key === "status" ? row.status : key === "createdAt" ? row.createdAt : row.events ? "Has events" : "No events yet");

export function CategoriesPage({ viewMode }: PageProps) {
  const { state } = useLookups();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CCategory | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<CCategory | null>(null);
  const all = useMemo<CategoryRow[]>(() => state.categories.map(category => {
    const evs = state.events.filter(event => event.categoryId === category.id);
    const part = state.participation.filter(item => evs.some(event => event.id === item.eventId));
    return { ...category, status: category.active ? "Active" : "Inactive", events: evs.length, volunteers: new Set(part.filter(item => item.status === "Approved").map(item => item.employeeId)).size, minutes: approvedMinutes(part) };
  }), [state]);
  const rows = useFacets(all, CATEGORY_FACETS, pickCategory).filter(row => matches(query, row.name, row.description));
  return (
    <>
      <KpiGrid count={3}>
        <Kpi label="Total Categories" value={all.length} icon={Tags} />
        <Kpi label="Active Categories" value={all.filter(row => row.active).length} icon={CheckCheck} sub="Offered when creating events" />
        <Kpi label="Inactive Categories" value={all.filter(row => !row.active).length} icon={X} />
      </KpiGrid>
      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 pb-3">
          <SectionHeader title="Available Categories" description="Only active categories are offered when an event is created." />
          <div className="flex flex-wrap gap-2"><SearchBox value={query} onChange={setQuery} placeholder="Search by category name" viewMode={viewMode} /><Button type="button" size="sm" onClick={() => setEditing(null)}>Create Category</Button></div>
        </div>
        <Table colSpan={7} empty={rows.length ? null : "No categories match the search and filters."}
          head={<><Th>Category Name</Th><Th>Date Created</Th><Th align="right">Events</Th><Th align="right">Volunteers</Th><Th align="right">Approved Hours</Th><Th>Status</Th><Th>Actions</Th></>}>
          {rows.map(row => (
            <tr key={row.id} className="hover:bg-muted/40">
              <Td><span className="font-semibold">{row.name}</span><span className="block text-[11px]">{row.description}</span></Td><Td>{formatDate(row.createdAt.slice(0, 10))}</Td>
              <Td align="right">{row.events}</Td><Td align="right">{row.volunteers}</Td><Td align="right">{formatHours(row.minutes)}</Td><Td><StatusPill tone={row.active ? "success" : "neutral"}>{row.status}</StatusPill></Td>
              <Td>
                <span className="flex flex-wrap gap-1">
                  <Button type="button" size="icon" variant="ghost" className="size-7" aria-label={`Edit ${row.name}`} onClick={() => setEditing(row)}><Pencil /></Button>
                  <Button type="button" size="sm" variant="ghost" className="h-7 text-[11px]" onClick={() => { conceptActions.saveCategory({ name: row.name, description: row.description, active: !row.active }, row.id); toast.success(row.active ? "Category deactivated" : "Category activated"); }}>{row.active ? "Deactivate" : "Activate"}</Button>
                  <Button type="button" size="icon" variant="ghost" className="size-7" aria-label={`Delete ${row.name}`} disabled={row.events > 0} title={row.events ? "Used by events. Deactivate it instead." : undefined} onClick={() => setDeleting(row)}><Trash2 /></Button>
                </span>
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
      <ConceptCategoryDialog open={editing !== undefined} editing={editing} onClose={() => setEditing(undefined)} />
      <ConfirmDelete open={Boolean(deleting)} title="Delete category?" description={`${deleting?.name ?? ""} is not used by any event and will be removed.`} onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) { conceptActions.deleteCategory(deleting.id); toast.success("Category deleted"); } setDeleting(null); }} />
    </>
  );
}

// ─── Volunteers ───────────────────────────────────────────────────────────────
type VolunteerRow = { person: Employee; name: string; department: string; branch: string; type: string; approved: number; pending: number; minutes: number; rating: number | null; items: Participation[] };
const VOLUNTEER_FACETS: FacetDef[] = [{ key: "department", label: "Department" }, { key: "branch", label: "Branch" }, { key: "type", label: "Employment Type", values: ["Fulltime", "Outsourced"] }];
const pickVolunteer = (row: VolunteerRow, key: string) => (key === "department" ? row.department : key === "branch" ? row.branch : row.type);

export function VolunteersPage({ viewMode }: PageProps) {
  const { state, people, events, categoryName } = useLookups();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const all = useMemo<VolunteerRow[]>(() => {
    const byPerson = new Map<number, Participation[]>();
    state.participation.forEach(item => byPerson.set(item.employeeId, [...(byPerson.get(item.employeeId) ?? []), item]));
    return [...byPerson].flatMap(([id, items]) => {
      const person = people.get(id); if (!person) return [];
      return [{ person, name: fullName(person), department: person.department, branch: person.branch, type: person.category, approved: items.filter(item => item.status === "Approved").length, pending: items.filter(item => item.status === "Pending").length, minutes: approvedMinutes(items), rating: averageRating(items), items }];
    });
  }, [state.participation, people]);
  const rows = useFacets(all, VOLUNTEER_FACETS, pickVolunteer).filter(row => matches(query, row.name, row.person.staffId)).sort((a, b) => b.minutes - a.minutes || b.approved - a.approved);
  const paged = usePaged(rows, 10, `${query}-${rows.length}`);
  const open = all.find(row => row.person.id === openId) ?? null;
  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 pb-3">
        <SectionHeader title="Volunteers" description="Employees who have applied for or been assigned to an event." />
        <SearchBox value={query} onChange={setQuery} placeholder="Search by name or staff ID" viewMode={viewMode} />
      </div>
      <Table colSpan={8} empty={paged.total ? null : "No volunteers match the search and filters."}
        head={<><Th>Employee Name</Th><Th>Department</Th><Th>Branch</Th><Th>Employment Type</Th><Th align="right">Approved Events</Th><Th align="right">Pending</Th><Th align="right">Approved Hours</Th><Th align="right">Av. Rating</Th></>}>
        {paged.rows.map(row => (
          <tr key={row.person.id} className="hover:bg-muted/40">
            <Td><button type="button" className="text-left font-semibold hover:underline" onClick={() => setOpenId(row.person.id)}>{row.name}</button><span className="block text-[11px]">{row.person.staffId}</span></Td>
            <Td>{row.department}</Td><Td>{row.branch}</Td><Td>{row.type}</Td><Td align="right">{row.approved}</Td><Td align="right">{row.pending}</Td><Td align="right">{formatHours(row.minutes)}</Td><Td align="right">{row.rating === null ? "—" : row.rating.toFixed(1)}</Td>
          </tr>
        ))}
      </Table>
      <Pager paged={paged as never} label="volunteers" />
      <Sheet open={Boolean(open)} onOpenChange={next => { if (!next) setOpenId(null); }}>
        <SheetContent side="right" className="flex w-[min(96vw,440px)] flex-col overflow-y-auto font-['Poppins'] sm:max-w-[440px]">
          {open && (
            <>
              <SheetHeader><SheetTitle className="text-base">{open.name}</SheetTitle><SheetDescription className="text-xs">{open.person.jobRole} · {open.department} · {open.branch}</SheetDescription></SheetHeader>
              <div className="grid gap-3 px-4 pb-4 text-[12px]" style={{ color: TEXT }}>
                <div className="grid grid-cols-3 gap-2"><Kpi label="Approved Events" value={open.approved} icon={Users} /><Kpi label="Approved Hours" value={formatHours(open.minutes)} icon={Clock} /><Kpi label="Av. Rating" value={open.rating === null ? "—" : open.rating.toFixed(1)} icon={Star} /></div>
                <strong className="text-[13px]">Volunteering history</strong>
                <ul className="grid gap-2">{[...open.items].sort((a, b) => (events.get(b.eventId)?.startDate ?? "").localeCompare(events.get(a.eventId)?.startDate ?? "")).map(item => { const event = events.get(item.eventId); return (
                  <li key={item.id} className="rounded-md border border-border p-2">
                    <span className="flex items-center justify-between gap-2"><strong className="truncate">{event?.name ?? "Removed event"}</strong><Pill value={item.status} /></span>
                    <span className="block">{event ? `${formatDate(event.startDate)} · ${categoryName(event.categoryId)}` : ""}</span>
                    {item.status === "Approved" && <span className="block">Attendance: {item.attendance} · Hours: {item.hoursStatus === "Not submitted" ? "Not submitted" : `${formatHours(item.hoursMinutes)} (${item.hoursStatus.toLowerCase()})`}</span>}
                  </li>
                ); })}</ul>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </Card>
  );
}
