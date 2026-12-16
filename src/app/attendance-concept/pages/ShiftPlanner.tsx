import { useEffect, useMemo, useState } from "react";
import { Users as KpiUsers, CalendarClock as KpiCalendarClock, Timer as KpiTimer, AlertTriangle as KpiAlertTriangle } from "lucide-react";
import { AlertTriangle, ChevronLeft, ChevronRight, Copy, Lock, Users } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { toast } from "../../lib/toast";
import { C, S, type ViewMode } from "../../tokens";
import type { ConceptEmployee, ShiftTemplateId } from "../data/types";
import { SHIFT_TEMPLATES, TEMPLATE_LIST, netMinutes, shiftLabel, shiftTimes } from "../data/shifts";
import { CONFLICT_TITLE, detectConflicts, type ShiftConflict } from "../calc/conflicts";
import { formatDate, formatDuration, formatShortDate, weekdayName } from "../calc/format";
import { inPopulation } from "../calc/metrics";
import { DEMO_DATE, FIRST_PLANNABLE, PLAN_WEEKS, addDays, datesBetween, resolveSchedule } from "../calc/schedule";
import { useConcept, type NewCorrection } from "../state/conceptStore";
import { BODY, Card, EmployeeCell, INK, Kpi, LEAD, KpiGrid, Pager, SectionHeader, TEXT, grid, usePaged } from "../ui/kit";

const WEEKS = PLAN_WEEKS;
type Choice = ShiftTemplateId | "off";

/** Weekly assignment calendar. Shift Management can control the week (for Export Current Roster). */
export function ShiftPlanner({ viewMode, week: controlledWeek, onWeekChange }: { viewMode: ViewMode; week?: string; onWeekChange?: (week: string) => void }) {
  const { engine, population, addCorrections } = useConcept();
  const [ownWeek, setOwnWeek] = useState(WEEKS[1]);
  const week = controlledWeek ?? ownWeek;
  const setWeek = onWeekChange ?? setOwnWeek;
  const [search, setSearch] = useState("");
  const [teamDialog, setTeamDialog] = useState(false);
  const [inspect, setInspect] = useState<ConceptEmployee | null>(null);
  const planner = engine.state.planner;
  const dates = useMemo(() => datesBetween(week, addDays(week, 6)), [week]);
  const futureDates = dates.filter(date => date > DEMO_DATE);
  const scope = useMemo(() => engine.dataset.employees.filter(e => inPopulation(e, population) && e.joinDate <= dates[6] && !(e.inactiveSince && e.inactiveSince <= dates[0])), [engine, population, dates]);
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scope.filter(e => !q || e.name.toLowerCase().includes(q) || e.team.toLowerCase().includes(q)).sort((a, b) => a.department.localeCompare(b.department) || a.name.localeCompare(b.name));
  }, [scope, search]);
  const paged = usePaged(rows, 15, `${search}|${week}|${JSON.stringify(population)}`);
  const onLeave = (id: number, date: string) => engine.leaveType(id, date) !== null;
  const conflicts = useMemo(() => detectConflicts({ employees: scope, dates, index: engine.index, planner, onLeave, holidayName: engine.holidayName, includeUnassigned: true }), [scope, dates, engine, planner]); // eslint-disable-line react-hooks/exhaustive-deps
  const conflictAt = useMemo(() => {
    const map = new Map<string, ShiftConflict[]>();
    conflicts.forEach(c => map.set(`${c.employeeId}|${c.date}`, [...(map.get(`${c.employeeId}|${c.date}`) ?? []), c]));
    return map;
  }, [conflicts]);
  const unassigned = useMemo(() => new Set(conflicts.filter(c => c.type === "No shift assignment").map(c => c.employeeId)), [conflicts]);
  const schedule = (id: number, date: string) => resolveSchedule(engine.index, id, date, planner);
  const stats = useMemo(() => {
    let shifts = 0, minutes = 0;
    scope.forEach(e => futureDates.forEach(date => {
      const t = schedule(e.id, date).template;
      if (t && !onLeave(e.id, date) && !engine.holidayName(date)) { shifts += 1; minutes += netMinutes(t); }
    }));
    return { shifts, minutes, unassigned: conflicts.filter(c => c.type === "No shift assignment").length };
  }, [scope, futureDates, planner, engine]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (employee: ConceptEmployee, date: string, choice: Choice | null) => {
    const before = planner[`${employee.id}|${date}`] ?? null;
    if (before === choice) return;
    addCorrections([{ kind: "Shift planner change", employeeId: employee.id, date, plannerBefore: before, plannerAfter: choice, reason: "Planned in the Shift Planner" }],
      `${employee.name}, ${formatShortDate(date)}: ${choice === null ? "back to their usual shift" : choice === "off" ? "day off" : shiftLabel(SHIFT_TEMPLATES[choice])}`);
  };
  const copyPreviousWeek = () => {
    const items: NewCorrection[] = [];
    scope.forEach(employee => futureDates.forEach(date => {
      const source = schedule(employee.id, addDays(date, -7));
      if (!source.assigned) return;
      const want: Choice = source.template ? source.template.id : "off";
      const current = schedule(employee.id, date);
      if ((current.template ? current.template.id : "off") === want) return;
      items.push({ kind: "Shift planner change", employeeId: employee.id, date, plannerBefore: planner[`${employee.id}|${date}`] ?? null, plannerAfter: want, reason: "Copied from the previous week" });
    }));
    if (!items.length) { toast("Nothing to copy: this week already matches the previous week."); return; }
    addCorrections(items, `Copied the previous week: ${items.length} shifts changed for ${new Set(items.map(item => item.employeeId)).size} employees`);
  };

  const cellContent = (employee: ConceptEmployee, date: string, compact: boolean) => {
    const s = schedule(employee.id, date);
    const leave = engine.leaveType(employee.id, date);
    const holiday = engine.holidayName(date);
    const locked = date <= DEMO_DATE;
    const issues = conflictAt.get(`${employee.id}|${date}`) ?? [];
    const changed = !locked && planner[`${employee.id}|${date}`] !== undefined;
    const label = !s.assigned ? "No shift" : s.template ? s.template.name : "Day off";
    const body = (
      <span className="flex h-full w-full flex-col justify-between rounded-md border px-2 py-1 text-left" style={{
        borderColor: issues.length ? S.error : changed ? C.magenta : "var(--c-border-solid)",
        borderStyle: changed ? "dashed" : "solid",
        background: locked ? "var(--c-tertiary50)" : s.template ? "var(--c-purple100)" : "var(--c-white)",
      }}>
        <span className="flex items-center justify-between gap-1">
          <span className="truncate text-[12px] font-semibold" style={{ color: s.template ? LEAD : TEXT }}>{leave ? "On leave" : holiday ? "Holiday" : label}</span>
          {locked ? <Lock className="size-3 flex-shrink-0" style={{ color: TEXT }} aria-hidden="true" /> : issues.length ? <AlertTriangle className="size-3.5 flex-shrink-0" style={{ color: S.error }} aria-hidden="true" /> : null}
        </span>
        {!compact && s.template && !leave && !holiday && <span className="text-[12px] tabular-nums" style={{ color: TEXT }}>{shiftTimes(s.template)}</span>}
      </span>
    );
    const title = `${employee.name}, ${formatDate(date, true)}: ${!s.assigned ? "no shift assigned" : s.template ? shiftLabel(s.template) : "day off"}${leave ? ` · on approved ${leave}` : ""}${holiday ? ` · ${holiday}` : ""}${issues.length ? ` · ${issues.map(i => CONFLICT_TITLE[i.type]).join(", ")}` : ""}${locked ? " · already happened, cannot be changed" : changed ? " · you changed this day" : ""}`;
    if (locked || !s.assigned) return <div className="h-full" title={title}>{body}</div>;
    return (
      <Popover>
        <PopoverTrigger asChild><button type="button" className="h-full w-full rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" title={title} aria-label={title}>{body}</button></PopoverTrigger>
        <PopoverContent align="start" className="w-72 p-2 font-['Poppins']">
          <div className="px-2 pb-2 pt-1 text-[13px] font-semibold" style={{ color: INK }}>{employee.firstName}'s shift on {formatDate(date, true).replace(/ \d{4}$/, "")}</div>
          {issues.map(issue => <p key={issue.key} className="mx-2 mb-2 rounded-md px-2 py-1.5 text-[12px] leading-relaxed" style={{ background: "var(--s-error50)", color: S.error }}><b>{CONFLICT_TITLE[issue.type]}.</b> {issue.detail}</p>)}
          <div role="radiogroup" aria-label="Choose a shift">
            {TEMPLATE_LIST.map(t => (
              <button key={t.id} type="button" role="radio" aria-checked={s.template?.id === t.id} className="flex w-full items-center justify-between gap-2 rounded px-2 py-2 text-left text-[13px] hover:bg-muted" onClick={() => change(employee, date, t.id)}>
                <span style={{ color: INK }}><span className="mr-1.5 inline-block w-3" style={{ color: LEAD }}>{s.template?.id === t.id ? "●" : ""}</span>{t.name}</span><span className="tabular-nums" style={{ color: TEXT }}>{shiftTimes(t)}</span>
              </button>
            ))}
            <button type="button" role="radio" aria-checked={!s.template} className="flex w-full items-center justify-between rounded px-2 py-2 text-left text-[13px] hover:bg-muted" onClick={() => change(employee, date, "off")}><span style={{ color: INK }}><span className="mr-1.5 inline-block w-3" style={{ color: LEAD }}>{!s.template ? "●" : ""}</span>Day off</span></button>
          </div>
          {changed && <button type="button" className="mt-1 w-full rounded border-t border-border px-2 py-2 text-left text-[13px] hover:bg-muted" style={{ color: C.magenta }} onClick={() => change(employee, date, null)}>Go back to their usual shift</button>}
        </PopoverContent>
      </Popover>
    );
  };

  const isMobile = viewMode === "mobile";
  const conflictTypes = [...new Set(conflicts.map(c => c.type))];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <KpiGrid count={4}>
        <Kpi label="Employees in view" icon={KpiUsers} value={scope.length} sub={`${stats.unassigned} without a shift assigned`} info="People who work this week, in the teams and offices you picked." />
        <Kpi label="Planned shifts" icon={KpiCalendarClock} value={stats.shifts} sub={futureDates.length ? `From ${formatShortDate(futureDates[0])}, not counting leave and holidays` : "This week has already happened"} info="Shifts still to come this week. Past days are not counted." />
        <Kpi label="Planned working hours" icon={KpiTimer} value={formatDuration(stats.minutes)} sub="Shift length minus unpaid breaks" info="All the hours people should work this week, without unpaid breaks." />
        <Kpi label="Problems this week" icon={KpiAlertTriangle} value={conflicts.length} sub={conflictTypes.length ? [...new Set(conflictTypes.map(t => CONFLICT_TITLE[t]))].join(" · ") : "None found"} info="Problems in the plan, like two shifts at once, a shift during leave, or no day off. See the list below." />
      </KpiGrid>
      <Card padded={false}>
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="soft" size="icon" className="size-8" aria-label="Previous week" disabled={week === WEEKS[0]} onClick={() => setWeek(addDays(week, -7))}><ChevronLeft /></Button>
            <span className="min-w-48 text-center text-[14px] font-semibold" style={{ color: INK }} aria-live="polite">Week of {formatDate(week)}</span>
            <Button type="button" variant="soft" size="icon" className="size-8" aria-label="Next week" disabled={week === WEEKS[WEEKS.length - 1]} onClick={() => setWeek(addDays(week, 7))}><ChevronRight /></Button>
            <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name or team" className="h-8 w-52 text-[12px]" aria-label="Search employees" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="soft" className="h-8 text-[12px]" disabled={!futureDates.length} onClick={copyPreviousWeek}><Copy /> Copy previous week</Button>
            <Button type="button" size="sm" className="h-8 text-[12px]" disabled={!futureDates.length} onClick={() => setTeamDialog(true)}><Users /> Assign shift to team</Button>
          </div>
        </div>
        <p className="border-b border-border px-3 py-2.5 text-[13px]" style={{ color: TEXT }}>Select a day to change the shift. Changes apply from {formatDate(FIRST_PLANNABLE, true)}; days up to today are locked because they have already happened. A dashed border means you changed the shift, a red border means there is a problem to look at.</p>
        <div className={isMobile ? "" : "overflow-x-auto"}>
          <div className={`grid gap-1 p-2 ${isMobile ? "" : "min-w-[900px]"}`} style={{ gridTemplateColumns: isMobile ? "repeat(7, minmax(0, 1fr))" : "minmax(190px, 230px) repeat(7, minmax(100px, 1fr))" }} role="grid" aria-label="Shift planner">
            {!isMobile && <div role="columnheader" />}
            {dates.map(date => (
              <div key={date} role="columnheader" className="rounded px-1 py-1 text-center text-[12px] leading-tight" style={{ color: date === DEMO_DATE ? "#fff" : TEXT, background: date === DEMO_DATE ? C.purple : undefined }}>
                <span className="block font-semibold">{weekdayName(date)}{date === DEMO_DATE && " (today)"}</span>{formatShortDate(date)}{engine.holidayName(date) && <span className="block" style={{ color: date === DEMO_DATE ? "#fff" : C.magenta }}>Holiday</span>}
              </div>
            ))}
            {paged.rows.map(employee => (
              <div key={employee.id} role="row" className="contents">
                <div role="rowheader" className={isMobile ? "col-span-7 mt-2" : "flex items-center"}>
                  <EmployeeCell employee={employee} sub={unassigned.has(employee.id) ? "No shift assigned" : employee.department} onClick={() => setInspect(employee)} />
                </div>
                {dates.map(date => <div key={date} role="gridcell" style={{ height: isMobile ? 46 : 56 }}>{cellContent(employee, date, isMobile)}</div>)}
              </div>
            ))}
          </div>
        </div>
        {paged.total === 0 && <p className="p-6 text-center text-[13px]" style={{ color: TEXT }}>No employees match these filters.</p>}
        <Pager paged={paged} label="employees" />
      </Card>
      <Card>
        <SectionHeader title="Problems this week" description="Checked again after every change. Select a person to see their week." />
        {conflicts.length === 0 ? <p className="text-[13px]" style={{ color: TEXT }}>No problems found for the people in view.</p> : (
          <ul className="grid gap-1.5" style={grid(viewMode, 2, 1)}>
            {conflicts.slice(0, 40).map(c => {
              const employee = engine.employeeById.get(c.employeeId)!;
              return (
                <li key={c.key}>
                  <button type="button" onClick={() => setInspect(employee)} className="flex w-full items-start justify-between gap-2 rounded-lg border border-border p-2 text-left hover:bg-muted/40">
                    <span className="min-w-0"><span className="block text-[13px] font-semibold" style={{ color: INK }}>{employee.name}: {CONFLICT_TITLE[c.type].toLowerCase()}</span><span className="block text-[12px] leading-relaxed" style={{ color: TEXT }}>{c.type === "No shift assignment" ? "" : `${formatDate(c.date, true)}. `}{c.detail}</span></span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {conflicts.length > 40 && <p className="mt-2 text-[12px]" style={{ color: TEXT }}>Showing 40 of {conflicts.length}. Narrow the filters to see the rest.</p>}
      </Card>
      <TeamDialog open={teamDialog} onClose={() => setTeamDialog(false)} scope={scope} futureDates={futureDates} planner={planner} />
      <Sheet open={Boolean(inspect)} onOpenChange={next => { if (!next) setInspect(null); }}>
        <SheetContent side="right" className="w-full overflow-y-auto font-['Poppins'] sm:max-w-[460px]">
          {inspect && (
            <>
              <SheetHeader className="border-b border-border">
                <SheetTitle className="text-[16px]">{inspect.name}</SheetTitle>
                <SheetDescription className="text-[13px]">Week of {formatDate(week)} · {inspect.department}</SheetDescription>
              </SheetHeader>
              <ul className="grid gap-1 p-4">
                {dates.map(date => {
                  const s = schedule(inspect.id, date);
                  const issues = conflictAt.get(`${inspect.id}|${date}`) ?? [];
                  const leave = engine.leaveType(inspect.id, date);
                  const holiday = engine.holidayName(date);
                  return (
                    <li key={date} className="rounded-lg border border-border px-3 py-2 text-[13px]" style={{ color: BODY }}>
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <b style={{ color: INK }}>{weekdayName(date)} {formatShortDate(date)}</b>
                        <span>{leave ? `On leave (${leave})` : holiday ? holiday : !s.assigned ? "No shift assigned" : s.template ? shiftLabel(s.template) : "Day off"}{date <= DEMO_DATE && <Lock className="ml-1.5 inline size-3" aria-label="Already happened" />}</span>
                      </span>
                      {(s.source === "planner" || s.source === "override") && <span className="block text-[12px]" style={{ color: TEXT }}>{s.source === "planner" ? "You changed this day" : s.override?.kind === "Swap" ? "Swapped with a colleague" : "Changed for this day only"}</span>}
                      {issues.map(issue => <span key={issue.key} className="mt-1 block text-[12px] font-medium" style={{ color: S.error }}>{CONFLICT_TITLE[issue.type]}. {issue.detail}</span>)}
                    </li>
                  );
                })}
                <li className="pt-1 text-[13px]" style={{ color: INK }}>Planned working hours this week: <b>{formatDuration(dates.reduce((sum, date) => { const t = schedule(inspect.id, date).template; return sum + (t && !engine.leaveType(inspect.id, date) && !engine.holidayName(date) ? netMinutes(t) : 0); }, 0))}</b></li>
              </ul>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function TeamDialog({ open, onClose, scope, futureDates, planner }: { open: boolean; onClose: () => void; scope: ConceptEmployee[]; futureDates: string[]; planner: Record<string, Choice> }) {
  const { engine, addCorrections } = useConcept();
  const teams = useMemo(() => [...new Set(scope.map(e => `${e.department} · ${e.team}`))].sort(), [scope]);
  const [team, setTeam] = useState("");
  const [choice, setChoice] = useState<Choice>("day8");
  const [days, setDays] = useState<string[]>([]);
  useEffect(() => { if (open) { setTeam(teams[0] ?? ""); setDays(futureDates.filter(date => { const d = new Date(`${date}T00:00:00Z`).getUTCDay(); return d >= 1 && d <= 5; })); setChoice("day8"); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const members = scope.filter(e => `${e.department} · ${e.team}` === team);
  const eligible = members.filter(e => futureDates.some(date => resolveSchedule(engine.index, e.id, date, planner).assigned));
  const apply = () => {
    const items: NewCorrection[] = [];
    eligible.forEach(e => days.forEach(date => {
      const current = resolveSchedule(engine.index, e.id, date, planner);
      if (!current.assigned || (current.template ? current.template.id : "off") === choice) return;
      items.push({ kind: "Shift planner change", employeeId: e.id, date, plannerBefore: planner[`${e.id}|${date}`] ?? null, plannerAfter: choice, reason: `Team assignment: ${team}` });
    }));
    if (items.length) addCorrections(items, `${choice === "off" ? "Day off" : shiftLabel(SHIFT_TEMPLATES[choice])} assigned to ${team} (${items.length} shifts)`);
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[16px]">Assign a shift to a team</DialogTitle>
          <DialogDescription className="text-[12px]">Applies to the selected future days of this week. Employees without a shift assignment are skipped.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-1.5"><Label className="text-[12px]" htmlFor="team-select">Team</Label>
            <Select value={team} onValueChange={setTeam}><SelectTrigger id="team-select" className="w-full text-[12px]"><SelectValue /></SelectTrigger><SelectContent className="max-h-72">{teams.map(t => <SelectItem key={t} value={t} className="text-[12px]">{t}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="grid gap-1.5"><Label className="text-[12px]" htmlFor="shift-select">Shift</Label>
            <Select value={choice} onValueChange={value => setChoice(value as Choice)}><SelectTrigger id="shift-select" className="w-full text-[12px]"><SelectValue /></SelectTrigger>
              <SelectContent>{TEMPLATE_LIST.map(t => <SelectItem key={t.id} value={t.id} className="text-[13px]">{shiftLabel(t)}</SelectItem>)}<SelectItem value="off" className="text-[13px]">Day off</SelectItem></SelectContent></Select>
          </div>
          <fieldset className="grid gap-1.5"><legend className="mb-1 text-[12px] font-medium">Days</legend>
            <div className="flex flex-wrap gap-3">{futureDates.map(date => (
              <label key={date} className="flex items-center gap-1.5 text-[12px]"><Checkbox checked={days.includes(date)} onCheckedChange={value => setDays(current => value ? [...current, date] : current.filter(d => d !== date))} />{weekdayName(date)} {formatShortDate(date)}</label>
            ))}</div>
          </fieldset>
          <p className="text-[12px]" style={{ color: TEXT }}>{eligible.length} of {members.length} team members have a shift assignment and will be updated.</p>
        </div>
        <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="button" disabled={!eligible.length || !days.length} onClick={apply}>Assign</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
