// ─── Metrics ──────────────────────────────────────────────────────────────────
// Every KPI, chart and table total is produced here from DayRecords.
// Rates use historical days only (before the demonstration date).

import type { AttendanceException, ConceptEmployee, DayRecord, DayStatus, ExceptionType, Severity } from "../data/types";
import { shiftLabel } from "../data/shifts";
import { CONFLICT_TITLE, type ShiftConflict } from "./conflicts";
import { formatClock, formatDuration } from "./format";
import { YESTERDAY } from "./schedule";

/** Multi-select scope, as in the Employee Overview's global filters. An empty list means "all". */
export type Population = { departments: string[]; branches: string[]; categories: string[]; employeeIds?: number[] };
export const ALL = "All";
export type Period = { from: string; to: string };

export const inPopulation = (employee: ConceptEmployee, population: Population) =>
  (!population.departments.length || population.departments.includes(employee.department))
  && (!population.branches.length || population.branches.includes(employee.branch))
  && (!population.categories.length || population.categories.includes(employee.category))
  && (!population.employeeIds?.length || population.employeeIds.includes(employee.id));

/** Historical records inside the period (the period is capped at the day before the demonstration date). */
export const inHistoricalPeriod = (record: DayRecord, period: Period) =>
  record.historical && record.date >= period.from && record.date <= (period.to < YESTERDAY ? period.to : YESTERDAY);

/** Percentage to one decimal, or null when the denominator is zero. */
export const percent = (numerator: number, denominator: number) => (denominator > 0 ? Math.round((numerator / denominator) * 1000) / 10 : null);

export type Summary = {
  records: number;
  expected: number;
  onTime: number;
  late: number;
  absent: number;
  attended: number;
  excused: number;
  onLeave: number;
  holiday: number;
  rest: number;
  unscheduled: number;
  attendanceRate: number | null;
  punctualityRate: number | null;
  absenceRate: number | null;
  completedDays: number;
  workedMinutes: number;
  averageWorkedMinutes: number | null;
  overtimeMinutes: number;
  overtimeDays: number;
  undertimeMinutes: number;
  undertimeDays: number;
  lateMinutes: number;
  averageLateMinutes: number | null;
  earlyDepartures: number;
  missingClockOuts: number;
  unscheduledWorkMinutes: number;
  unscheduledWorkDays: number;
  holidayWorkMinutes: number;
  restDayWorkMinutes: number;
};

export function summarise(records: DayRecord[]): Summary {
  const s: Summary = {
    records: 0, expected: 0, onTime: 0, late: 0, absent: 0, attended: 0, excused: 0, onLeave: 0, holiday: 0, rest: 0, unscheduled: 0,
    attendanceRate: null, punctualityRate: null, absenceRate: null, completedDays: 0, workedMinutes: 0, averageWorkedMinutes: null,
    overtimeMinutes: 0, overtimeDays: 0, undertimeMinutes: 0, undertimeDays: 0, lateMinutes: 0, averageLateMinutes: null,
    earlyDepartures: 0, missingClockOuts: 0, unscheduledWorkMinutes: 0, unscheduledWorkDays: 0, holidayWorkMinutes: 0, restDayWorkMinutes: 0,
  };
  for (const r of records) {
    if (r.category === "not-employed") continue;
    s.records += 1;
    if (r.expected) s.expected += 1;
    if (r.status === "On time") s.onTime += 1;
    if (r.status === "Late") { s.late += 1; s.lateMinutes += r.lateMinutes; }
    if (r.status === "Absent") s.absent += 1;
    if (r.status === "Excused") s.excused += 1;
    if (r.status === "On leave") s.onLeave += 1;
    if (r.status === "Public holiday") { s.holiday += 1; s.holidayWorkMinutes += r.extraWorkMinutes; }
    if (r.status === "Rest day") { s.rest += 1; s.restDayWorkMinutes += r.extraWorkMinutes; }
    if (r.status === "Unscheduled") { s.unscheduled += 1; s.unscheduledWorkMinutes += r.extraWorkMinutes; if (r.flags.unscheduledWork) s.unscheduledWorkDays += 1; }
    if ((r.status === "On time" || r.status === "Late") && !r.hasOpenSession) { s.completedDays += 1; s.workedMinutes += r.workedMinutes; }
    s.overtimeMinutes += r.overtimeMinutes;
    if (r.flags.overtime) s.overtimeDays += 1;
    s.undertimeMinutes += r.undertimeMinutes;
    if (r.flags.undertime) s.undertimeDays += 1;
    if (r.flags.earlyDeparture) s.earlyDepartures += 1;
    if (r.flags.missingClockOut) s.missingClockOuts += 1;
  }
  s.attended = s.onTime + s.late;
  s.attendanceRate = percent(s.attended, s.expected);
  s.punctualityRate = percent(s.onTime, s.attended);
  s.absenceRate = percent(s.absent, s.expected);
  s.averageWorkedMinutes = s.completedDays ? Math.round(s.workedMinutes / s.completedDays) : null;
  s.averageLateMinutes = s.late ? Math.round(s.lateMinutes / s.late) : null;
  return s;
}

export type TodaySummary = {
  expected: number;
  clockedIn: number;
  onTime: number;
  late: number;
  notClockedIn: number;
  notYetDue: number;
  onLeave: number;
  holiday: number;
  rest: number;
  unscheduled: number;
  unscheduledWorking: number;
  workingNow: number;
};

/** The demonstration date's snapshot. Expected = Not yet due + Not clocked in + On time + Late. */
export function summariseToday(records: DayRecord[]): TodaySummary {
  const t: TodaySummary = { expected: 0, clockedIn: 0, onTime: 0, late: 0, notClockedIn: 0, notYetDue: 0, onLeave: 0, holiday: 0, rest: 0, unscheduled: 0, unscheduledWorking: 0, workingNow: 0 };
  for (const r of records) {
    if (!r.isToday || r.category === "not-employed") continue;
    if (r.status === "On time") t.onTime += 1;
    else if (r.status === "Late") t.late += 1;
    else if (r.status === "Not clocked in") t.notClockedIn += 1;
    else if (r.status === "Not yet due") t.notYetDue += 1;
    else if (r.status === "On leave") t.onLeave += 1;
    else if (r.status === "Public holiday") t.holiday += 1;
    else if (r.status === "Rest day") t.rest += 1;
    else if (r.status === "Unscheduled") { t.unscheduled += 1; if (r.sessions.length) t.unscheduledWorking += 1; }
    if (r.hasOpenSession) t.workingNow += 1;
  }
  t.clockedIn = t.onTime + t.late;
  t.expected = t.clockedIn + t.notClockedIn + t.notYetDue;
  return t;
}

export function groupRecords(records: DayRecord[], keyOf: (record: DayRecord) => string): Map<string, DayRecord[]> {
  const groups = new Map<string, DayRecord[]>();
  for (const record of records) {
    const key = keyOf(record);
    const list = groups.get(key);
    if (list) list.push(record); else groups.set(key, [record]);
  }
  return groups;
}

export const STATUS_ORDER: DayStatus[] = ["On time", "Late", "Absent", "Excused", "On leave", "Public holiday", "Rest day", "Unscheduled", "Not yet due", "Not clocked in"];

// ─── Exceptions ───────────────────────────────────────────────────────────────
// An exception is an attendance issue the system detected from clock records and
// schedules. It is not a request from an employee: the concept has no employee
// request workflow.
export const EXCEPTION_TYPES: ExceptionType[] = ["Absence", "Missing clock-out", "Shift conflict", "Late arrival", "Early departure", "Undertime", "Overtime", "Unscheduled work"];
export const SEVERITY_RANK: Record<Severity, number> = { High: 0, Medium: 1, Low: 2 };

/** Types where the record is unexplained or incomplete and an administrator can fix it here. Everything else is informational. */
export const ACTION_TYPES: ExceptionType[] = ["Absence", "Missing clock-out"];
export const needsAction = (type: ExceptionType) => ACTION_TYPES.includes(type);

/** What each detected issue means, in plain language. */
export const EXCEPTION_MEANING: Record<ExceptionType, string> = {
  "Absence": "The person was scheduled to work but never clocked in, and no leave was approved.",
  "Missing clock-out": "The person clocked in but never clocked out, so their hours for the day are incomplete.",
  "Shift conflict": "The schedule for this day had a problem, such as two overlapping shifts or no rest day.",
  "Late arrival": "The person clocked in after the grace period.",
  "Early departure": "The person clocked out well before the end of their shift.",
  "Undertime": "The person worked noticeably fewer hours than scheduled.",
  "Overtime": "The person worked noticeably more hours than scheduled.",
  "Unscheduled work": "The person worked without a shift assigned to them.",
};

/** One employee on one date with everything detected for that day: the unit of work in the inbox. */
export type Issue = {
  key: string; // `${employeeId}|${date}`
  employeeId: number;
  date: string;
  items: AttendanceException[];
  /** Unreviewed items exist, and at least one of them needs action. */
  needsAction: boolean;
  /** Every item has been marked as reviewed. */
  reviewed: boolean;
};

export function groupIssues(exceptions: AttendanceException[]): Issue[] {
  const map = new Map<string, AttendanceException[]>();
  for (const item of exceptions) {
    const key = `${item.employeeId}|${item.date}`;
    const list = map.get(key);
    if (list) list.push(item); else map.set(key, [item]);
  }
  return [...map.entries()].map(([key, items]) => {
    const sorted = [...items].sort((a, b) => Number(needsAction(b.type)) - Number(needsAction(a.type)) || EXCEPTION_TYPES.indexOf(a.type) - EXCEPTION_TYPES.indexOf(b.type));
    const open = sorted.filter(item => !item.acknowledged);
    return { key, employeeId: sorted[0].employeeId, date: sorted[0].date, items: sorted, needsAction: open.some(item => needsAction(item.type)), reviewed: open.length === 0 };
  });
}

/** One exception per flag per employee-day. Late arrivals over 30 minutes are Medium, the rest Low. */
export function deriveExceptions(records: DayRecord[], conflicts: ShiftConflict[], acknowledged: Set<string>): AttendanceException[] {
  const list: AttendanceException[] = [];
  const add = (type: ExceptionType, severity: Severity, record: DayRecord, minutes: number, detail: string) => {
    const key = `${type}|${record.employeeId}|${record.date}`;
    list.push({ key, type, severity, employeeId: record.employeeId, date: record.date, minutes, detail, acknowledged: acknowledged.has(key) });
  };
  for (const r of records) {
    if (!r.historical || r.category === "not-employed") continue;
    const shift = r.shift ? shiftLabel(r.shift) : "no shift";
    if (r.status === "Absent") add("Absence", "High", r, r.expectedMinutes, `Scheduled for the ${shift}, but there is no clock-in for the day.`);
    if (r.flags.missingClockOut) add("Missing clock-out", "High", r, 0, `Clocked in at ${formatClock(r.sessions.find(s => s.outAt === null)?.inAt ?? null)} and never clocked out.`);
    if (r.flags.late) add("Late arrival", r.lateMinutes > 30 ? "Medium" : "Low", r, r.lateMinutes, `Clocked in at ${formatClock(r.firstIn)}, ${r.lateMinutes} minutes after the shift started at ${formatClock(r.scheduledStart)}.`);
    if (r.flags.earlyDeparture) add("Early departure", "Medium", r, r.earlyMinutes, `Clocked out at ${formatClock(r.lastOut)}, ${r.earlyMinutes} minutes before the shift ended at ${formatClock(r.scheduledEnd)}.`);
    if (r.flags.undertime) add("Undertime", "Medium", r, r.undertimeMinutes, `Worked ${formatDuration(r.workedMinutes)}, which is ${formatDuration(r.undertimeMinutes)} less than the ${formatDuration(r.expectedMinutes)} scheduled.`);
    if (r.flags.overtime) add("Overtime", "Low", r, r.overtimeMinutes, r.category === "scheduled"
      ? `Worked ${formatDuration(r.workedMinutes)}, which is ${formatDuration(r.overtimeMinutes)} more than the ${formatDuration(r.expectedMinutes)} scheduled.`
      : `Worked ${formatDuration(r.workedMinutes)} on a ${r.category === "holiday" ? "public holiday" : "rest day"}.`);
    if (r.flags.unscheduledWork) add("Unscheduled work", "Low", r, r.extraWorkMinutes, `Worked ${formatDuration(r.extraWorkMinutes)} without a shift assigned.`);
  }
  for (const c of conflicts) {
    const key = c.key;
    list.push({ key, type: "Shift conflict", severity: c.severity, employeeId: c.employeeId, date: c.date, minutes: 0, detail: `${CONFLICT_TITLE[c.type]}. ${c.detail}`, acknowledged: acknowledged.has(key) });
  }
  return list;
}
