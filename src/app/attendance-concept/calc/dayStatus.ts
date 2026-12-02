// ─── Employee-day classification ──────────────────────────────────────────────
// Order (CALCULATION-RULES.md §2): not employed → unscheduled → public holiday →
// rest day → approved leave → scheduled working day.

import { netMinutes } from "../data/shifts";
import type { ConceptEmployee, DayFlags, DayRecord, Session, Thresholds } from "../data/types";
import { DEMO_DATE, nowRelativeTo, type ResolvedSchedule } from "./schedule";

export const DEFAULT_THRESHOLDS: Thresholds = {
  graceMinutes: 10,
  earlyDepartureMinutes: 10,
  overtimeMinutes: 30,
  undertimeMinutes: 30,
  missingClockOutHours: 4,
};

export type DayInput = {
  employee: ConceptEmployee;
  date: string;
  schedule: ResolvedSchedule;
  sessions: Session[]; // effective sessions for the day (after corrections)
  leaveType: string | null;
  holidayName: string | null;
  excused: boolean;
  corrected: boolean;
  thresholds: Thresholds;
};

export const isEmployedOn = (employee: ConceptEmployee, date: string) =>
  employee.joinDate <= date && (!employee.exitDate || employee.exitDate > date) && !(employee.inactiveSince && employee.inactiveSince <= date);

const NO_FLAGS: DayFlags = { late: false, earlyDeparture: false, missingClockOut: false, overtime: false, undertime: false, unscheduledWork: false, holidayWork: false, restDayWork: false };

/** Session totals: completed time worked, gaps between sessions, first in and last out. */
export function sessionTotals(sessions: Session[]) {
  const sorted = [...sessions].sort((a, b) => a.inAt - b.inAt);
  let worked = 0;
  let breaks = 0;
  sorted.forEach((session, index) => {
    if (session.outAt !== null) worked += session.outAt - session.inAt;
    const next = sorted[index + 1];
    if (next && session.outAt !== null) breaks += Math.max(0, next.inAt - session.outAt);
  });
  const last = sorted[sorted.length - 1];
  return {
    sorted,
    worked,
    breaks,
    open: sorted.some(session => session.outAt === null),
    firstIn: sorted[0]?.inAt ?? null,
    lastOut: last && last.outAt !== null ? last.outAt : null,
  };
}

export function classifyDay(input: DayInput): DayRecord {
  const { employee, date, schedule, thresholds } = input;
  const totals = sessionTotals(input.sessions);
  const historical = date < DEMO_DATE;
  const isToday = date === DEMO_DATE;
  const now = nowRelativeTo(date);
  const base: DayRecord = {
    key: `${employee.id}|${date}`, employeeId: employee.id, date, category: "scheduled", status: "On time",
    historical, isToday, expected: false, final: historical, shift: null, overridden: schedule.override,
    scheduledStart: null, scheduledEnd: null, expectedMinutes: 0,
    sessions: totals.sorted, firstIn: totals.firstIn, lastOut: totals.lastOut, workedMinutes: totals.worked, breakMinutes: totals.breaks,
    hasOpenSession: totals.open, lateMinutes: 0, earlyMinutes: 0, overtimeMinutes: 0, undertimeMinutes: 0, extraWorkMinutes: 0,
    flags: { ...NO_FLAGS }, leaveType: input.leaveType, holidayName: input.holidayName, corrected: input.corrected,
  };

  // 1. Not employed (before joining, after leaving, or inactive).
  if (!isEmployedOn(employee, date)) return { ...base, category: "not-employed", status: "Not employed", sessions: [], firstIn: null, lastOut: null, workedMinutes: 0, breakMinutes: 0, hasOpenSession: false };

  const worked = totals.worked;
  const anyWork = totals.sorted.length > 0;
  // An open session is a missing clock-out on a past day, or today once the threshold after the scheduled end has passed.
  const missing = (end: number | null) => totals.open && (historical || (end !== null && now > end + thresholds.missingClockOutHours * 60));

  // 2. Unscheduled: no applicable assignment. Work is recorded, but no lateness, overtime or undertime is calculated.
  if (!schedule.assigned) {
    return { ...base, category: "unscheduled", status: "Unscheduled", extraWorkMinutes: worked, final: historical || !totals.open,
      flags: { ...NO_FLAGS, unscheduledWork: anyWork, missingClockOut: missing(null) } };
  }

  // 3–4. Public holiday and rest day: not expected. Any work is recorded, and counts as overtime above the threshold (scheduled net hours are zero).
  const offDay = (category: "holiday" | "rest") => {
    const overtime = !totals.open && worked > thresholds.overtimeMinutes ? worked : 0;
    return { ...base, category, status: category === "holiday" ? "Public holiday" as const : "Rest day" as const, extraWorkMinutes: worked, overtimeMinutes: overtime,
      final: historical || !totals.open,
      flags: { ...NO_FLAGS, holidayWork: category === "holiday" && anyWork, restDayWork: category === "rest" && anyWork, overtime: overtime > 0, missingClockOut: missing(null) } };
  };
  if (input.holidayName) return offDay("holiday");
  if (!schedule.template) return offDay("rest");

  const shift = schedule.template;
  const start = shift.start;
  const end = shift.end;
  const scheduled = { ...base, shift, scheduledStart: start, scheduledEnd: end };

  // 5. Approved full-day leave on a working day.
  if (input.leaveType) return { ...scheduled, category: "leave", status: "On leave", extraWorkMinutes: worked, final: historical };

  // 6. Scheduled working day.
  const expectedMinutes = netMinutes(shift);
  if (!anyWork) {
    if (historical) {
      if (input.excused) return { ...scheduled, status: "Excused", expectedMinutes };
      return { ...scheduled, status: "Absent", expected: true, expectedMinutes };
    }
    return { ...scheduled, status: now < start + thresholds.graceMinutes ? "Not yet due" : "Not clocked in", expectedMinutes, final: false };
  }

  const firstIn = totals.firstIn!;
  const late = firstIn > start + thresholds.graceMinutes;
  const final = historical || (!totals.open && now >= end);
  const flags: DayFlags = { ...NO_FLAGS, late, missingClockOut: missing(end) };
  let earlyMinutes = 0;
  let overtimeMinutes = 0;
  let undertimeMinutes = 0;
  // Early departure, overtime and undertime need a complete day: never calculated while a session is open.
  if (final && !totals.open) {
    const lastOut = totals.lastOut!;
    if (lastOut < end - thresholds.earlyDepartureMinutes) earlyMinutes = end - lastOut;
    const difference = worked - expectedMinutes;
    if (difference > thresholds.overtimeMinutes) overtimeMinutes = difference;
    if (-difference > thresholds.undertimeMinutes) undertimeMinutes = -difference;
  }
  flags.earlyDeparture = earlyMinutes > 0;
  flags.overtime = overtimeMinutes > 0;
  flags.undertime = undertimeMinutes > 0;
  return {
    ...scheduled, status: late ? "Late" : "On time", expected: historical, final, expectedMinutes,
    lateMinutes: late ? firstIn - start : 0, earlyMinutes, overtimeMinutes, undertimeMinutes, flags,
  };
}
