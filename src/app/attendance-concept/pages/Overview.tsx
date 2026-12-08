// Attendance Overview: the former Command Centre and Attendance Insights in one page.
// Every statistic has one home; the calculations are unchanged from both pages.
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, CalendarOff, ChevronRight, Clock, LogIn, TimerOff, TimerReset, TrendingUp, UserCheck, Users, UserX } from "lucide-react";
import { Button } from "../../components/ui/button";
import { HoverTip, InfoTip } from "../../components/InfoTip";
import { S, type ViewMode } from "../../tokens";
import type { DayRecord, DayStatus } from "../data/types";
import { formatClock, formatDate, formatDuration, formatHours, formatPercent, formatShortDate } from "../calc/format";
import { ALL, EXCEPTION_MEANING, groupIssues, groupRecords, inPopulation, needsAction, summarise, summariseToday, type Summary } from "../calc/metrics";
import { DEMO_DATE, NOW_MINUTES, PERIOD_START, YESTERDAY, addDays, daysBetween } from "../calc/schedule";
import { useConcept, type Drill } from "../state/conceptStore";
import { Columns, Heatmap, LineChart, StackedBar } from "../ui/charts";
import { Card, EmployeeCell, Kpi, KpiGrid, Segmented, SectionHeader, SortHeader, STATUS_META, TEXT, TIP, Td, grid, type SortState } from "../ui/kit";

/** Daily summaries over the period's dates. */
export function dailyRates(records: DayRecord[]) {
  const byDate = groupRecords(records, record => record.date);
  return [...byDate.keys()].sort().map(date => {
    const s = summarise(byDate.get(date)!);
    return { date, value: s.attendanceRate, summary: s };
  });
}

/** The previous period of the same length, when the attendance records cover it. */
export function previousPeriod(from: string, to: string) {
  const length = daysBetween(from, to) + 1;
  const prevTo = addDays(from, -1);
  const prevFrom = addDays(from, -length);
  return prevFrom >= PERIOD_START ? { from: prevFrom, to: prevTo } : null;
}

/** The selected population's summary for the previous period of the same length. */
export function usePreviousSummary() {
  const { engine, period, population } = useConcept();
  return useMemo(() => {
    const range = previousPeriod(period.from, period.to);
    if (!range) return null;
    const records = engine.days.filter(r => r.historical && r.date >= range.from && r.date <= range.to && r.category !== "not-employed" && inPopulation(engine.employeeById.get(r.employeeId)!, population));
    return { range, summary: summarise(records) as Summary };
  }, [engine, period, population]);
}

export function delta(current: number | null, previous: number | null, unit: string, higherIsBetter: boolean) {
  if (current === null || previous === null) return null;
  const diff = Math.round((current - previous) * 10) / 10;
  if (diff === 0) return <span>No change on the previous period.</span>;
  const good = higherIsBetter ? diff > 0 : diff < 0;
  return <span>{diff > 0 ? "Up" : "Down"} {Math.abs(diff).toFixed(1)}{unit} on the previous period ({good ? "better" : "worse"}).</span>;
}

type CompareKey = "name" | "expected" | "attendance" | "punctuality" | "absence" | "lateness" | "overtime" | "undertime";
type CompareBy = "department" | "branch" | "category";

function ComparisonTable({ groups, onSelect, label, nameLabel }: { groups: Array<{ name: string; s: Summary }>; onSelect: (name: string) => void; label: string; nameLabel: string }) {
  const [sort, setSort] = useState<SortState<CompareKey>>({ key: "attendance", direction: "asc" });
  const value = (g: { name: string; s: Summary }): number | string => ({ name: g.name, expected: g.s.expected, attendance: g.s.attendanceRate ?? -1, punctuality: g.s.punctualityRate ?? -1, absence: g.s.absenceRate ?? -1, lateness: g.s.averageLateMinutes ?? -1, overtime: g.s.overtimeMinutes, undertime: g.s.undertimeMinutes })[sort.key];
  const rows = [...groups].sort((a, b) => { const va = value(a), vb = value(b); return (typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb))) * (sort.direction === "asc" ? 1 : -1); });
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px]" aria-label={label}>
        <thead className="border-b border-border bg-muted/30"><tr>
          <SortHeader label={nameLabel} sortKey="name" sort={sort} onSort={setSort} />
          <SortHeader label="Working days" sortKey="expected" sort={sort} onSort={setSort} align="right" />
          <SortHeader label="Attendance" sortKey="attendance" sort={sort} onSort={setSort} align="right" />
          <SortHeader label="Punctuality" sortKey="punctuality" sort={sort} onSort={setSort} align="right" />
          <SortHeader label="Absence" sortKey="absence" sort={sort} onSort={setSort} align="right" />
          <SortHeader label="Average lateness" sortKey="lateness" sort={sort} onSort={setSort} align="right" />
          <SortHeader label="Overtime" sortKey="overtime" sort={sort} onSort={setSort} align="right" />
          <SortHeader label="Undertime" sortKey="undertime" sort={sort} onSort={setSort} align="right" />
        </tr></thead>
        <tbody>
          {rows.map(g => (
            <tr key={g.name} className="cursor-pointer border-b border-border hover:bg-muted/30" onClick={() => onSelect(g.name)}>
              <Td><span className="font-semibold">{g.name}</span></Td>
              <Td align="right">{g.s.expected.toLocaleString()}</Td>
              <Td align="right">{formatPercent(g.s.attendanceRate)}</Td>
              <Td align="right">{formatPercent(g.s.punctualityRate)}</Td>
              <Td align="right">{formatPercent(g.s.absenceRate)}</Td>
              <Td align="right">{g.s.averageLateMinutes === null ? "—" : `${g.s.averageLateMinutes} min`}</Td>
              <Td align="right">{formatDuration(g.s.overtimeMinutes)}</Td>
              <Td align="right">{formatDuration(g.s.undertimeMinutes)}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Overview card header: title on the left, the card's action on the right of the same row, description underneath. Wraps on narrow screens. */
function CardHeader({ title, description, action, info }: { title: string; description?: string; action?: React.ReactNode; info?: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="flex min-w-0 items-center gap-1 text-[14px] font-semibold" style={{ color: TEXT }}>{title}{info && <InfoTip className={TIP} label={title}>{info}</InfoTip>}</span>
        {action && <span className="flex flex-shrink-0 items-center">{action}</span>}
      </div>
      {description && <span className="mt-0.5 block text-[12px]" style={{ color: TEXT }}>{description}</span>}
    </div>
  );
}

/** Each "Needs attention" card shows at most this many people; the card's action opens the full list. */
const ATTENTION_LIMIT = 3;

export function Overview({ viewMode }: { viewMode: ViewMode }) {
  const { engine, periodRecords, todayRecords, period, population, go, setEmployeeId } = useConcept();
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [compareBy, setCompareBy] = useState<CompareBy>("department");
  const summary = useMemo(() => summarise(periodRecords), [periodRecords]);
  const today = useMemo(() => summariseToday(todayRecords), [todayRecords]);
  const previous = usePreviousSummary();
  const daily = useMemo(() => dailyRates(periodRecords), [periodRecords]);
  const periodText = `${formatShortDate(period.from)} – ${formatShortDate(period.to)}`;

  // Opening the records behind a figure: a page-level filter on the Register, never a change to the global filters.
  const toRegister = (drill: Drill | null, date: string | null = null) => go("register", { registerDate: date, drill });
  const statusDrill = (status: DayStatus | typeof ALL, label: string): Drill | null => (status === ALL ? (label ? { label } : null) : { label, statuses: [status] });

  // ── Today ──
  const secondary: Array<{ label: string; value: number; sub: string; status: DayStatus }> = [
    { label: "On time", value: today.onTime, sub: `${today.clockedIn ? ((today.onTime / today.clockedIn) * 100).toFixed(1) : "0.0"}% of those clocked in`, status: "On time" },
    { label: "On leave", value: today.onLeave, sub: "Approved leave, not expected", status: "On leave" },
    { label: "Public holiday", value: today.holiday, sub: today.holiday ? "Not expected today" : "Today is not a public holiday", status: "Public holiday" },
    { label: "Rest day", value: today.rest, sub: "Rest day in their shift pattern", status: "Rest day" },
    { label: "Unscheduled", value: today.unscheduled, sub: `${today.unscheduledWorking} working without a shift`, status: "Unscheduled" },
    { label: "Not yet due", value: today.notYetDue, sub: "Shift starts later today", status: "Not yet due" },
  ];

  // ── Needs attention ──
  const notClockedIn = useMemo(() => todayRecords.filter(r => r.status === "Not clocked in").sort((a, b) => (a.scheduledStart ?? 0) - (b.scheduledStart ?? 0)), [todayRecords]);
  const issues = useMemo(() => groupIssues(engine.exceptions.filter(item => item.date >= period.from && item.date <= period.to && inPopulation(engine.employeeById.get(item.employeeId)!, population)))
    .filter(issue => issue.needsAction).sort((a, b) => b.date.localeCompare(a.date)), [engine, period, population]);
  const activity = useMemo(() => todayRecords.flatMap(r => r.sessions.flatMap(session => [
    { time: session.inAt, record: r, text: "Clocked in" },
    ...(session.outAt !== null ? [{ time: session.outAt, record: r, text: "Clocked out" }] : []),
  ])).filter(item => item.time <= NOW_MINUTES).sort((a, b) => b.time - a.time).slice(0, ATTENTION_LIMIT), [todayRecords]);

  // ── Period ──
  const distribution: Array<{ key: DayStatus; value: number }> = [
    { key: "On time", value: summary.onTime }, { key: "Late", value: summary.late }, { key: "Absent", value: summary.absent },
    { key: "Excused", value: summary.excused }, { key: "On leave", value: summary.onLeave }, { key: "Public holiday", value: summary.holiday },
    { key: "Rest day", value: summary.rest }, { key: "Unscheduled", value: summary.unscheduled },
  ];
  const compareText = previous ? `Compared with ${formatShortDate(previous.range.from)} – ${formatShortDate(previous.range.to)}, the previous period of the same length.` : "There are no earlier records to compare this period with.";

  // ── Departments ──
  const heatDates = useMemo(() => daily.filter(day => day.summary.expected > 0).slice(-15).map(day => day.date), [daily]);
  const heatRows = useMemo(() => [...groupRecords(periodRecords, r => engine.employeeById.get(r.employeeId)!.department).entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([department, records]) => {
    const byDate = groupRecords(records, r => r.date);
    return { label: department, cells: heatDates.map(date => { const s = summarise(byDate.get(date) ?? []); return { date, rate: s.attendanceRate, expected: s.expected }; }) };
  }), [periodRecords, engine, heatDates]);
  const recurring = useMemo(() => [...groupRecords(periodRecords, r => String(r.employeeId)).entries()].map(([id, records]) => {
    const s = summarise(records);
    return { employee: engine.employeeById.get(Number(id))!, s, score: s.late + s.absent * 2 + s.missingClockOuts * 2 + s.earlyDepartures };
  }).filter(item => item.s.late >= 3 || item.s.absent >= 2 || item.s.missingClockOuts >= 2 || item.s.earlyDepartures >= 3).sort((a, b) => b.score - a.score).slice(0, 12), [periodRecords, engine]);
  const groupsBy = useMemo(() => {
    const keyOf = (r: DayRecord) => { const e = engine.employeeById.get(r.employeeId)!; return compareBy === "department" ? e.department : compareBy === "branch" ? e.branch : e.category; };
    return [...groupRecords(periodRecords, keyOf).entries()].map(([name, records]) => ({ name, s: summarise(records) })).filter(g => g.s.records > 0);
  }, [periodRecords, engine, compareBy]);

  // ── Management insights ──
  const weekdays = useMemo(() => {
    const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const groups = groupRecords(periodRecords, r => String((new Date(`${r.date}T00:00:00Z`).getUTCDay() + 6) % 7));
    return names.map((name, i) => ({ name, s: summarise(groups.get(String(i)) ?? []) }));
  }, [periodRecords]);
  const lateness = useMemo(() => {
    const buckets = [{ key: "Up to 15 min", max: 15 }, { key: "16–30 min", max: 30 }, { key: "31–45 min", max: 45 }, { key: "46–60 min", max: 60 }, { key: "Over 60 min", max: Infinity }];
    const counts = buckets.map(() => 0);
    periodRecords.forEach(r => { if (r.status === "Late") counts[buckets.findIndex(b => r.lateMinutes <= b.max)] += 1; });
    return buckets.map((b, i) => ({ key: b.key, label: b.key, value: counts[i], display: String(counts[i]) }));
  }, [periodRecords]);

  const link = (text: string, onClick: () => void) => <Button type="button" size="sm" variant="soft" className="h-8 text-[12px]" onClick={onClick}>{text} <ArrowRight /></Button>;
  const listButton = "flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const empty = (text: string) => <p className="py-2 text-[13px]" style={{ color: TEXT }}>{text}</p>;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      {/* 1. Today */}
      <section aria-label="Today">
        <SectionHeader title={`Today, ${formatDate(DEMO_DATE, true)} at ${formatClock(NOW_MINUTES)}`}
          info={<>{today.expected} people should work today: {today.clockedIn} are in, {today.notClockedIn} are not in yet, {today.notYetDue} start later. People on leave or a day off are not counted. Click a number to see who.</>} />
        <KpiGrid count={4}>
          <Kpi surface="overview" label="Expected today" value={today.expected} sub="Scheduled to work today" icon={Users} info="Everyone who should work today. People on leave or a day off are not counted." onClick={() => toRegister(statusDrill(ALL, "Expected today"), DEMO_DATE)} />
          <Kpi surface="overview" label="Clocked in" value={today.clockedIn} sub={`${today.workingNow} currently clocked in`} icon={LogIn} info="People who have clocked in today, on time or late." onClick={() => toRegister({ label: "Clocked in today", statuses: ["On time", "Late"] }, DEMO_DATE)} />
          <Kpi surface="overview" label="Late arrivals" value={today.late} sub="Came in after the extra minutes allowed" icon={Clock} info="People who clocked in after their start time and the few extra minutes allowed." onClick={() => toRegister(statusDrill("Late", "Late arrivals today"), DEMO_DATE)} />
          <Kpi surface="overview" label="Not yet clocked in" value={today.notClockedIn} sub={`Shift has started · ${today.notYetDue} more not yet due`} icon={AlertTriangle} info="People whose shift has started who have not clocked in yet." onClick={() => toRegister(statusDrill("Not clocked in", "Not yet clocked in today"), DEMO_DATE)} />
        </KpiGrid>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" aria-expanded={breakdownOpen} aria-controls="today-breakdown" onClick={() => setBreakdownOpen(open => !open)}
            className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-[13px] font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: TEXT }}>
            <ChevronRight className={`size-4 transition-transform ${breakdownOpen ? "rotate-90" : ""}`} aria-hidden="true" />
            {breakdownOpen ? "Hide the rest of today" : "Show the rest of today"}
          </button>
          {breakdownOpen && (
            <ul id="today-breakdown" className="contents" aria-label="Today's breakdown">
              {secondary.map(item => (
                <li key={item.label}>
                  <HoverTip className={TIP} side="top" content={<><strong className="block">{item.label}</strong>{item.sub}. Select to see who.</>}>
                    <button type="button" onClick={() => toRegister(statusDrill(item.status, `${item.label} today`), DEMO_DATE)} aria-label={`${item.label}: ${item.value}. ${item.sub}. Open the records behind this figure`}
                      className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-white px-3 text-[13px] transition-colors hover:border-primary/30 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: TEXT }}>
                      {item.label}<strong className="tabular-nums">{item.value.toLocaleString()}</strong>
                    </button>
                  </HoverTip>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* 2. Needs attention */}
      <section aria-label="Needs attention">
        <SectionHeader title="Needs attention" description="The people and records to look at first." />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4" style={grid(viewMode, 3, 2)}>
          <Card>
            <CardHeader title={`Not clocked in yet (${notClockedIn.length})`} description="Their shift has started today, but they have not clocked in."
              action={notClockedIn.length > 0 ? link("See all", () => toRegister(statusDrill("Not clocked in", "Not yet clocked in today"), DEMO_DATE)) : undefined} />
            {notClockedIn.length === 0 ? empty("Everyone due so far has clocked in.") : (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
                {notClockedIn.slice(0, ATTENTION_LIMIT).map(r => {
                  const employee = engine.employeeById.get(r.employeeId)!;
                  return (
                    <li key={r.key}>
                      <button type="button" className={listButton} onClick={() => go("register", { registerDate: DEMO_DATE, registerRecordKey: r.key, registerSearch: employee.staffId })} aria-label={`${employee.name}, shift started at ${formatClock(r.scheduledStart)}. Open this record`}>
                        <EmployeeCell employee={employee} sub={employee.department} />
                        <span className="whitespace-nowrap text-[12px]" style={{ color: TEXT }}>Due {formatClock(r.scheduledStart)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          <Card>
            <CardHeader title={`Issues to resolve (${issues.length.toLocaleString()})`} description={`Absences and missing clock-outs, ${periodText}.`}
              action={link("Open inbox", () => go("exceptions"))} />
            {issues.length === 0 ? empty("Nothing to resolve in this period.") : (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
                {issues.slice(0, ATTENTION_LIMIT).map(issue => {
                  const employee = engine.employeeById.get(issue.employeeId)!;
                  const main = issue.items.find(item => !item.acknowledged && needsAction(item.type)) ?? issue.items[0];
                  return (
                    <li key={issue.key}>
                      <HoverTip className={TIP} side="top" content={EXCEPTION_MEANING[main.type]}>
                        <button type="button" className={listButton} onClick={() => go("exceptions", { exceptionKey: main.key })}>
                          <EmployeeCell employee={employee} sub={`${main.type} · ${formatDate(issue.date, true)}`} />
                        </button>
                      </HoverTip>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          <Card className={viewMode === "tablet" ? "col-span-2" : ""}>
            <CardHeader title="Latest clock activity" description={`Today, up to ${formatClock(NOW_MINUTES)}.`} action={link("See today", () => toRegister(null, DEMO_DATE))} />
            {activity.length === 0 ? empty("No one has clocked in or out yet today.") : (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
                {activity.map((item, i) => {
                  const employee = engine.employeeById.get(item.record.employeeId)!;
                  return (
                    <li key={`${item.record.key}-${i}`}>
                      <button type="button" onClick={() => go("register", { registerDate: item.record.date, registerRecordKey: item.record.key, registerSearch: employee.staffId })}
                        aria-label={`${employee.name} ${item.text.toLowerCase()} at ${formatClock(item.time)}. Open this record`} className={listButton}>
                        <EmployeeCell employee={employee} sub={item.text} />
                        <span className="text-[13px] font-semibold tabular-nums" style={{ color: TEXT }}>{formatClock(item.time)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </section>

      {/* 3. Period performance */}
      <section aria-label="Period performance">
        <SectionHeader title={`Performance, ${periodText}`} info={<>Finished days only, up to {formatShortDate(YESTERDAY)}. Today is shown above. {compareText}</>} />
        <KpiGrid count={8}>
          <Kpi surface="overview" label="Attendance rate" value={formatPercent(summary.attendanceRate)} icon={UserCheck} sub={`${summary.attended.toLocaleString()} of ${summary.expected.toLocaleString()} working days`}
            info={<>How often people came to work when they should, on time or late. Leave does not count. {delta(summary.attendanceRate, previous?.summary.attendanceRate ?? null, " points", true)}</>} />
          <Kpi surface="overview" label="Punctuality rate" value={formatPercent(summary.punctualityRate)} icon={Clock} sub={`${summary.late.toLocaleString()} late arrivals`}
            info={<>How often people who came were on time. {delta(summary.punctualityRate, previous?.summary.punctualityRate ?? null, " points", true)} Click to see who was late.</>}
            onClick={() => toRegister({ label: `Late arrivals, ${periodText}`, statuses: ["Late"] })} />
          <Kpi surface="overview" label="Absence rate" value={formatPercent(summary.absenceRate)} icon={UserX} sub={`${summary.absent.toLocaleString()} absences`}
            info={<>How often people missed work without approved leave. {delta(summary.absenceRate, previous?.summary.absenceRate ?? null, " points", false)} Click to see who was away.</>}
            onClick={() => toRegister({ label: `Absences, ${periodText}`, statuses: ["Absent"] })} />
          <Kpi surface="overview" label="Average working hours" value={summary.averageWorkedMinutes === null ? "—" : formatDuration(summary.averageWorkedMinutes)} icon={TrendingUp} sub={`${summary.completedDays.toLocaleString()} completed days`}
            info="The average hours people worked in a day. Days with no clock-out are left out. Click to open the register."
            onClick={() => toRegister(null)} />
          <Kpi surface="overview" label="Total overtime" value={`${formatHours(summary.overtimeMinutes)} h`} icon={TimerReset} sub={`${summary.overtimeDays.toLocaleString()} days`}
            info={`${formatDuration(summary.overtimeMinutes)} in total. Extra time worked after the shift, if more than ${engine.thresholds.overtimeMinutes} minutes. Work on days off counts in full. Click to see the days.`}
            onClick={() => go("exceptions", { exceptionType: "Overtime" })} />
          <Kpi surface="overview" label="Total undertime" value={`${formatHours(summary.undertimeMinutes)} h`} icon={TimerOff} sub={`${summary.undertimeDays.toLocaleString()} days`}
            info={`${formatDuration(summary.undertimeMinutes)} in total. Time missing from the shift, if more than ${engine.thresholds.undertimeMinutes} minutes. Click to see the days.`}
            onClick={() => go("exceptions", { exceptionType: "Undertime" })} />
          <Kpi surface="overview" label="Average lateness" value={summary.averageLateMinutes === null ? "—" : `${summary.averageLateMinutes} min`} icon={Clock} sub={`${summary.late.toLocaleString()} late arrivals`}
            info="How late people usually were when they came late. Click to see who was late."
            onClick={() => toRegister({ label: `Late arrivals, ${periodText}`, statuses: ["Late"] })} />
          <Kpi surface="overview" label="Unscheduled work" value={`${formatHours(summary.unscheduledWorkMinutes)} h`} icon={CalendarOff} sub={`${summary.unscheduledWorkDays} days`}
            info="Hours worked by people who had no shift. Click to see the days."
            onClick={() => go("exceptions", { exceptionType: "Unscheduled work" })} />
        </KpiGrid>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4" style={grid(viewMode, 2, 1)}>
          <Card>
            <SectionHeader title="Daily attendance rate" description="Select a day to see its records." />
            <LineChart label="Daily attendance rate" height={200} points={daily.map(day => ({ date: day.date, value: day.summary.expected ? day.value : null, note: `${day.summary.expected} working days` }))} formatValue={value => `${value.toFixed(0)}%`} max={100} onSelect={date => toRegister(null, date)} />
          </Card>
          <Card>
            <SectionHeader title="How days were spent" description="Every person-day in the period by status. Select a status to see its records."
              info={`${summary.records.toLocaleString()} days of work in this time. ${summary.expected.toLocaleString()} working days = on time + late + away.`} />
            <StackedBar label="How days were spent" onSelect={key => toRegister({ label: `${key}, ${periodText}`, statuses: [key as DayStatus] })}
              parts={distribution.map(part => ({ key: part.key, label: part.key, value: part.value, color: STATUS_META[part.key].fg, code: "" }))} />
          </Card>
        </div>
      </section>

      {/* 4. Patterns (management insights) */}
      <section aria-label="Patterns">
        <SectionHeader title="Patterns" description="When lateness and absence tend to happen." />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4" style={grid(viewMode, 2, 1)}>
          <Card>
            <SectionHeader title="How late people arrive" description="Late arrivals by minutes after the shift start. Select to see them." />
            <Columns label="Lateness distribution" items={lateness} color={S.warning} onSelect={() => toRegister({ label: `Late arrivals, ${periodText}`, statuses: ["Late"] })} />
          </Card>
          <Card>
            <SectionHeader title="Attendance by weekday" description="Attendance rate for each day of the week. Weekend days are rota shifts." />
            <Columns label="Attendance rate by weekday" items={weekdays.filter(w => w.s.expected > 0).map(w => ({ key: w.name, label: w.name, value: w.s.attendanceRate ?? 0, display: formatPercent(w.s.attendanceRate) }))} />
          </Card>
        </div>
      </section>

      {/* 5. Department patterns */}
      <section aria-label="Department patterns">
        <SectionHeader title="Departments and people" description="Where attendance is weaker, and who has a repeated pattern." />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4" style={{ gridTemplateColumns: viewMode === "desktop" ? "auto minmax(0, 1fr)" : "minmax(0, 1fr)" }}>
          <Card>
            <SectionHeader title="Department attendance by day" description={`Attendance rate per department for the last ${heatDates.length} working days in the period. Select a cell to open those records.`} />
            <Heatmap label="Department attendance heatmap" rows={heatRows} dates={heatDates} onSelect={(department, date) => toRegister({ label: `${department}, ${formatShortDate(date)}`, departments: [department] }, date)} />
          </Card>
          <Card className="flex flex-col">
            <SectionHeader title="Employees with recurring exceptions" info="People who were late 3 times or more, away 2 times or more, forgot to clock out 2 times or more, or left early 3 times or more."
              description="Select a person to open their timeline." />
            {recurring.length === 0 ? empty("No repeated patterns in this period.") : (
              <ul className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-0.5 overflow-y-auto" style={{ maxHeight: 420 }}>
                {recurring.map(item => {
                  const parts = [[item.s.late, "late"], [item.s.absent, "absent"], [item.s.missingClockOuts, "missing clock-out"], [item.s.earlyDepartures, "left early"]].filter(([n]) => (n as number) > 0).map(([n, text]) => `${n} ${text}`);
                  return (
                    <li key={item.employee.id}>
                      <button type="button" className={listButton} onClick={() => { setEmployeeId(item.employee.id); go("employee", { employeeView: "timeline" }); }}>
                        <EmployeeCell employee={item.employee} sub={parts.join(" · ")} wrap />
                        <span className="whitespace-nowrap text-right text-[12px]" style={{ color: TEXT }}><strong className="block text-[13px]">{formatPercent(item.s.attendanceRate)}</strong>attendance</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
        <Card padded={false} className="mt-4">
          <div className="p-4 pb-0">
            <CardHeader title="Compare groups" description="Sortable. Select a row to see its records in the register."
              action={<Segmented label="Compare by" value={compareBy} onChange={setCompareBy} options={[{ value: "department", label: "Department" }, { value: "branch", label: "Branch" }, { value: "category", label: "Employment type" }]} />} />
          </div>
          <ComparisonTable key={compareBy} label={`${compareBy} comparison`} nameLabel={compareBy === "department" ? "Department" : compareBy === "branch" ? "Branch" : "Employment type"} groups={groupsBy}
            onSelect={name => toRegister({ label: name, ...(compareBy === "department" ? { departments: [name] } : compareBy === "branch" ? { branches: [name] } : { categories: [name] }) })} />
        </Card>
      </section>

    </div>
  );
}

