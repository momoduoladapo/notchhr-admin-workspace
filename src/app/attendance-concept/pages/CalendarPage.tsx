// Attendance Calendar: who is working, off, absent or on leave on a date, grouped by department.
// Reads the same DayRecords as every other page (past and today) and the shift plan (future dates).
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { HoverTip } from "../../components/InfoTip";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { C, S, type ViewMode } from "../../tokens";
import type { ConceptEmployee, DayRecord } from "../data/types";
import { shiftTimes } from "../data/shifts";
import { isEmployedOn } from "../calc/dayStatus";
import { formatClock, formatDate, formatShortDate, weekdayName } from "../calc/format";
import { inPopulation } from "../calc/metrics";
import { DEMO_DATE, NOW_MINUTES, PERIOD_START, PLAN_END, addDays, datesBetween, resolveSchedule, weekStart } from "../calc/schedule";
import { useConcept } from "../state/conceptStore";
import { EmployeeDrawer } from "../ui/EmployeeDrawer";
import { Card, EmployeeCell, LEAD, Segmented, TEXT, TIP } from "../ui/kit";

type View = "day" | "week";
type Group = "working" | "absent" | "leave" | "off" | "noshift";

/** One person on one date, in plain words. */
type Entry = {
  employee: ConceptEmployee;
  group: Group;
  label: string; // e.g. "Clocked in", "Absent", "On leave"
  detail: string; // e.g. "In 08:04 · Out 17:10", "Annual leave"
  shift: string; // e.g. "Day shift, 08:00–17:00", "Day off"
  tone: { fg: string; bg: string };
};

const TONES = {
  good: { fg: S.success, bg: S.success50 },
  warn: { fg: S.warning, bg: S.warning50 },
  bad: { fg: S.error, bg: S.error50 },
  info: { fg: S.info, bg: S.info50 },
  plain: { fg: C.tertiary400, bg: C.tertiary50 },
  purple: { fg: LEAD, bg: C.purple100 },
};

const FILTERS: Array<{ id: Group | "all"; label: string; tip: string }> = [
  { id: "all", label: "Everyone", tip: "Everyone employed on this date." },
  { id: "working", label: "Scheduled to work", tip: "People with a shift on this date, whether or not they have clocked in." },
  { id: "absent", label: "Absent or not in yet", tip: "People with a shift who did not clock in. On today's date this includes people whose shift has started but who have not clocked in yet." },
  { id: "leave", label: "On leave", tip: "Approved leave, and absences that were excused." },
  { id: "off", label: "Day off", tip: "Rest days in the person's shift pattern, and public holidays." },
  { id: "noshift", label: "No shift", tip: "People who have no shift assigned, so they are not expected on any particular day." },
];

function entryFor(engine: ReturnType<typeof useConcept>["engine"], planner: ReturnType<typeof useConcept>["engine"]["state"]["planner"], employee: ConceptEmployee, date: string): Entry | null {
  if (!isEmployedOn(employee, date)) return null;
  const record: DayRecord | undefined = date <= DEMO_DATE ? engine.byKey.get(`${employee.id}|${date}`) : undefined;
  const clock = (r: DayRecord) => r.firstIn === null ? "" : r.hasOpenSession ? `In ${formatClock(r.firstIn)} · ${r.flags.missingClockOut ? "no clock-out" : "still at work"}` : `In ${formatClock(r.firstIn)} · Out ${formatClock(r.lastOut)}`;
  if (record) {
    const shift = record.shift ? `${record.shift.name}, ${shiftTimes(record.shift)}` : record.status === "Rest day" ? "Day off" : record.status === "Public holiday" ? "Public holiday" : "No shift";
    const today = record.isToday;
    switch (record.status) {
      case "On time": return { employee, group: "working", label: today ? "Clocked in" : "Worked", detail: clock(record), shift, tone: TONES.good };
      case "Late": return { employee, group: "working", label: `Late by ${record.lateMinutes} min`, detail: clock(record), shift, tone: TONES.warn };
      case "Absent": return { employee, group: "absent", label: "Absent", detail: "No clock-in and no approved leave", shift, tone: TONES.bad };
      case "Not clocked in": return { employee, group: "absent", label: "Not clocked in yet", detail: `Shift started at ${formatClock(record.scheduledStart)}`, shift, tone: TONES.bad };
      case "Not yet due": return { employee, group: "working", label: "Starts later today", detail: `Starts at ${formatClock(record.scheduledStart)}`, shift, tone: TONES.plain };
      case "Excused": return { employee, group: "leave", label: "Excused absence", detail: "Absence excused by HR", shift, tone: TONES.purple };
      case "On leave": return { employee, group: "leave", label: "On leave", detail: record.leaveType ?? "Approved leave", shift, tone: TONES.info };
      case "Rest day": return { employee, group: "off", label: "Day off", detail: record.sessions.length ? "Worked on their day off" : "", shift, tone: TONES.plain };
      case "Public holiday": return { employee, group: "off", label: "Public holiday", detail: record.holidayName ?? "", shift, tone: TONES.plain };
      case "Unscheduled": return { employee, group: "noshift", label: "No shift assigned", detail: record.sessions.length ? `Worked anyway · ${clock(record)}` : "", shift, tone: TONES.plain };
      default: return null;
    }
  }
  // Future dates: the plan, including Shift Planner changes.
  const schedule = resolveSchedule(engine.index, employee.id, date, planner);
  const leave = engine.leaveType(employee.id, date);
  const holiday = engine.holidayName(date);
  const shift = schedule.template ? `${schedule.template.name}, ${shiftTimes(schedule.template)}` : schedule.assigned ? "Day off" : "No shift";
  if (!schedule.assigned) return { employee, group: "noshift", label: "No shift assigned", detail: "", shift, tone: TONES.plain };
  if (leave) return { employee, group: "leave", label: "On leave", detail: leave, shift, tone: TONES.info };
  if (holiday) return { employee, group: "off", label: "Public holiday", detail: holiday, shift, tone: TONES.plain };
  if (!schedule.template) return { employee, group: "off", label: "Day off", detail: "", shift, tone: TONES.plain };
  return { employee, group: "working", label: "Scheduled", detail: schedule.source === "planner" ? "Planned in the Shift Planner" : "", shift, tone: TONES.purple };
}

export function CalendarPage({ viewMode }: { viewMode: ViewMode }) {
  const { engine, population, focus } = useConcept();
  const [view, setView] = useState<View>("day");
  const [date, setDate] = useState(focus.calendarDate ?? DEMO_DATE);
  const [filter, setFilter] = useState<Group | "all">("all");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<{ employeeId: number; date: string } | null>(null);
  const planner = engine.state.planner;
  const isMobile = viewMode === "mobile";
  useEffect(() => { if (focus.calendarDate) setDate(focus.calendarDate); }, [focus.calendarDate]);

  const clamp = (value: string) => (value < PERIOD_START ? PERIOD_START : value > PLAN_END ? PLAN_END : value);
  const move = (direction: -1 | 1) => setDate(current => clamp(addDays(current, view === "day" ? direction : 7 * direction)));
  const people = useMemo(() => engine.dataset.employees.filter(e => inPopulation(e, population)), [engine, population]);
  const departments = useMemo(() => [...new Set(people.map(e => e.department))].sort(), [people]);

  // ── Day view ──
  const entries = useMemo(() => people.map(e => entryFor(engine, planner, e, date)).filter((entry): entry is Entry => entry !== null), [people, engine, planner, date]);
  const counts = useMemo(() => {
    const map: Record<Group | "all", number> = { all: entries.length, working: 0, absent: 0, leave: 0, off: 0, noshift: 0 };
    entries.forEach(entry => { map[entry.group] += 1; if (entry.group === "absent") map.working += 1; });
    return map;
  }, [entries]);
  const query = search.trim().toLowerCase();
  const matches = (entry: Entry) => (filter === "all" || entry.group === filter || (filter === "working" && entry.group === "absent")) && (!query || entry.employee.name.toLowerCase().includes(query) || entry.employee.jobRole.toLowerCase().includes(query));
  const byDepartment = useMemo(() => departments.map(department => {
    const all = entries.filter(entry => entry.employee.department === department);
    return { department, all, shown: all.filter(matches).sort((a, b) => a.employee.name.localeCompare(b.employee.name)) };
  }), [departments, entries, filter, query]); // eslint-disable-line react-hooks/exhaustive-deps
  const narrowed = filter !== "all" || query.length > 0;
  const isOpen = (department: string) => narrowed || expanded.has(department);
  const allOpen = departments.every(d => expanded.has(d));

  // ── Week view: counts per department per day ──
  const weekDates = useMemo(() => { const start = weekStart(date); return datesBetween(start, addDays(start, 6)); }, [date]);
  const week = useMemo(() => view !== "week" ? [] : departments.map(department => ({
    department,
    days: weekDates.map(d => {
      const list = people.filter(e => e.department === department).map(e => entryFor(engine, planner, e, d)).filter((entry): entry is Entry => entry !== null);
      return { date: d, working: list.filter(x => x.group === "working" || x.group === "absent").length, absent: list.filter(x => x.group === "absent").length, leave: list.filter(x => x.group === "leave").length };
    }),
  })), [view, departments, weekDates, people, engine, planner]);

  const dateLabel = view === "day" ? formatDate(date, true) : `${formatShortDate(weekDates[0])} – ${formatDate(weekDates[6])}`;
  const dayNote = date === DEMO_DATE ? `Today, as of ${formatClock(NOW_MINUTES)}.` : date > DEMO_DATE ? "A future date: this shows the plan, not attendance." : "A past date: this shows what happened.";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Segmented label="Calendar view" value={view} onChange={setView} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }]} />
            <Button type="button" variant="soft" size="icon" className="size-9" aria-label={view === "day" ? "Previous day" : "Previous week"} disabled={date <= PERIOD_START} onClick={() => move(-1)}><ChevronLeft /></Button>
            <span className="min-w-52 text-center text-[15px] font-semibold" style={{ color: TEXT }} aria-live="polite">{dateLabel}</span>
            <Button type="button" variant="soft" size="icon" className="size-9" aria-label={view === "day" ? "Next day" : "Next week"} disabled={date >= PLAN_END} onClick={() => move(1)}><ChevronRight /></Button>
            <Input type="date" min={PERIOD_START} max={PLAN_END} value={date} onChange={event => event.target.value && setDate(clamp(event.target.value))} className="h-9 w-40 text-[13px]" aria-label="Go to date" />
            <Button type="button" variant="ghost" size="sm" className="h-9 text-[13px]" disabled={date === DEMO_DATE} onClick={() => setDate(DEMO_DATE)}>Today</Button>
          </div>
          {view === "day" && <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name or job title" className="h-9 w-60 text-[13px]" aria-label="Search people" />}
        </div>
        {view === "day" && (
          <>
            <p className="mt-3 text-[13px]" style={{ color: TEXT }}>{dayNote}</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Show">
              {FILTERS.filter(f => f.id === "all" || counts[f.id] > 0 || filter === f.id).map(f => (
                <HoverTip key={f.id} className={TIP} content={f.tip}>
                  <Button type="button" size="sm" variant={filter === f.id ? "soft" : "outline"} className="h-9 text-[13px]" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                    {f.label} <strong className="tabular-nums">{counts[f.id].toLocaleString()}</strong>
                  </Button>
                </HoverTip>
              ))}
            </div>
          </>
        )}
      </Card>

      {view === "day" ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          {!narrowed && departments.length > 1 && (
            <div className="flex justify-end">
              <Button type="button" size="sm" variant="ghost" className="h-8 text-[13px]" onClick={() => setExpanded(allOpen ? new Set() : new Set(departments))}>{allOpen ? "Collapse all departments" : "Expand all departments"}</Button>
            </div>
          )}
          {byDepartment.filter(group => group.shown.length > 0).map(group => {
            const working = group.all.filter(entry => entry.group === "working" || entry.group === "absent").length;
            const absent = group.all.filter(entry => entry.group === "absent").length;
            const leave = group.all.filter(entry => entry.group === "leave").length;
            const openNow = isOpen(group.department);
            return (
              <Card key={group.department} padded={false}>
                <button type="button" aria-expanded={openNow} disabled={narrowed} onClick={() => setExpanded(current => { const next = new Set(current); if (next.has(group.department)) next.delete(group.department); else next.add(group.department); return next; })}
                  className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default">
                  <span className="flex items-center gap-2 text-[14px] font-semibold" style={{ color: TEXT }}>
                    {!narrowed && <ChevronDown className={`size-4 transition-transform ${openNow ? "" : "-rotate-90"}`} aria-hidden="true" />}
                    {group.department}
                  </span>
                  <span className="text-[13px]" style={{ color: TEXT }}>
                    {group.all.length} people · {working} scheduled{absent ? ` · ${absent} absent${date === DEMO_DATE ? " or not in yet" : ""}` : ""}{leave ? ` · ${leave} on leave` : ""}
                    {narrowed && ` · showing ${group.shown.length}`}
                  </span>
                </button>
                {openNow && (
                  <ul className="border-t border-border">
                    {group.shown.map(entry => (
                      <li key={entry.employee.id} className="border-b border-border last:border-b-0">
                        <button type="button" onClick={() => setOpen({ employeeId: entry.employee.id, date })} aria-label={`${entry.employee.name}: ${entry.label}. ${entry.shift}. Open details`}
                          className={`grid w-full items-center gap-x-4 gap-y-1 px-4 py-2.5 text-left hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isMobile ? "grid-cols-1" : "grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.3fr)_16px]"}`}>
                          <EmployeeCell employee={entry.employee} sub={entry.employee.jobRole} />
                          <span className="text-[13px]" style={{ color: TEXT }}>{entry.shift}</span>
                          <span className="flex min-w-0 flex-wrap items-center gap-2">
                            <span className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold" style={{ background: entry.tone.bg, color: entry.tone.fg }}>{entry.label}</span>
                            {entry.detail && <span className="text-[13px] tabular-nums" style={{ color: TEXT }}>{entry.detail}</span>}
                          </span>
                          {!isMobile && <ChevronRight className="size-4" style={{ color: TEXT }} aria-hidden="true" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
          {byDepartment.every(group => group.shown.length === 0) && <Card><p className="text-center text-[13px]" style={{ color: TEXT }}>No one matches these filters on this date.</p></Card>}
        </div>
      ) : (
        <Card padded={false}>
          <p className="border-b border-border px-4 py-3 text-[13px]" style={{ color: TEXT }}>People scheduled to work in each department, with absences and leave. Select a day to see who.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse" aria-label="Week by department">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="px-4 py-2.5 text-left text-[13px] font-semibold" style={{ color: TEXT }}>Department</th>
                  {weekDates.map(d => <th key={d} scope="col" className="px-2 py-2.5 text-left text-[13px] font-semibold" style={{ color: d === DEMO_DATE ? LEAD : TEXT }}>{weekdayName(d)} {formatShortDate(d)}{d === DEMO_DATE && " (today)"}{engine.holidayName(d) && <span className="block text-[12px] font-normal">{engine.holidayName(d)}</span>}</th>)}
                </tr>
              </thead>
              <tbody>
                {week.map(row => (
                  <tr key={row.department} className="border-b border-border last:border-b-0">
                    <th scope="row" className="px-4 py-2 text-left text-[13px] font-semibold" style={{ color: TEXT }}>{row.department}</th>
                    {row.days.map(day => (
                      <td key={day.date} className="px-1 py-1">
                        <button type="button" onClick={() => { setDate(day.date); setView("day"); setFilter("all"); setExpanded(new Set([row.department])); }}
                          className="w-full rounded-md px-2 py-1.5 text-left text-[12px] leading-snug hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: TEXT }}
                          aria-label={`${row.department}, ${formatDate(day.date, true)}: ${day.working} scheduled, ${day.absent} absent, ${day.leave} on leave. Show who`}>
                          <strong className="block text-[13px]">{day.working} scheduled</strong>
                          {day.absent > 0 && <span className="block" style={{ color: S.error }}>{day.absent} {day.date === DEMO_DATE ? "not in yet" : "absent"}</span>}
                          {day.leave > 0 && <span className="block">{day.leave} on leave</span>}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <EmployeeDrawer open={Boolean(open)} employeeId={open?.employeeId ?? null} date={open?.date ?? null} onClose={() => setOpen(null)} />
    </div>
  );
}
