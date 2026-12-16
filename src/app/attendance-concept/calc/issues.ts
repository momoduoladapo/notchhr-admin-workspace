// Attendance issues: the attendance problems HR reviews on the Attendance Issues page (formerly "Exceptions").
// Each issue is found in the attendance records (engine.days and the roster's shift conflicts); nothing is
// entered by hand. One issue per type per employee per day.
import type { DayRecord } from "../data/types";
import type { Engine } from "./engine";
import { CONFLICT_TITLE } from "./conflicts";
import { formatDuration } from "./format";

/** Late by more than 30 minutes: the app's existing "Very Late" convention. */
export const VERY_LATE_MINUTES = 30;

export const ISSUE_TYPES = [
  "Late arrival",
  "Very late arrival",
  "Missing clock-in",
  "Missing clock-out",
  "Absence without explanation",
  "Early departure",
  "Incomplete attendance record",
  "Attendance discrepancy",
] as const;
export type IssueType = (typeof ISSUE_TYPES)[number];

/** What each issue type means, shown on the page and in the review. */
export const ISSUE_MEANING: Record<IssueType, string> = {
  "Late arrival": `Clocked in after the shift start and the grace period, up to ${VERY_LATE_MINUTES} minutes late.`,
  "Very late arrival": `Clocked in more than ${VERY_LATE_MINUTES} minutes after the shift started.`,
  "Missing clock-in": "Today's shift has started and there is no clock-in yet.",
  "Missing clock-out": "Clocked in on a past day and never clocked out.",
  "Absence without explanation": "Had a shift, did not clock in, and has no approved leave or excused absence.",
  "Early departure": "Clocked out before the end of the shift, beyond the early-departure threshold.",
  "Incomplete attendance record": "Clocked in and out, but the hours recorded fall short of the shift with no late arrival or early departure to explain it (for example, long gaps between clock-ins).",
  "Attendance discrepancy": "The attendance record and the roster disagree: clock-ins on a day with no shift, a rest day or a public holiday, or a roster conflict such as overlapping shifts.",
};

export type AttendanceIssue = {
  key: string; // `${type}|${employeeId}|${date}` (or the roster conflict's key)
  type: IssueType;
  employeeId: number;
  date: string;
  scheduled: string;
  actual: string;
  detail: string;
};

/** Minutes from midnight of the work date as "8:05 AM"; a time after midnight is marked "(next day)". */
const clockOf = (minutes: number) => {
  const within = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(within / 60), m = within % 60;
  const text = `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  return minutes >= 1440 ? `${text} (next day)` : text;
};
export const scheduledText = (record: DayRecord) => (record.scheduledStart !== null && record.scheduledEnd !== null ? `${clockOf(record.scheduledStart)} – ${clockOf(record.scheduledEnd)}` : "No shift");
export const actualText = (record: DayRecord) => {
  if (record.firstIn === null) return "No clock-in";
  return `${clockOf(record.firstIn)} – ${record.hasOpenSession ? (record.isToday ? "still clocked in" : "no clock-out") : record.lastOut === null ? "no clock-out" : clockOf(record.lastOut)}`;
};

export function deriveIssues(engine: Engine): AttendanceIssue[] {
  const list: AttendanceIssue[] = [];
  const add = (type: IssueType, record: DayRecord, detail: string) => list.push({ key: `${type}|${record.employeeId}|${record.date}`, type, employeeId: record.employeeId, date: record.date, scheduled: scheduledText(record), actual: actualText(record), detail });
  for (const r of engine.days) {
    if (r.category === "not-employed" || (!r.historical && !r.isToday)) continue;
    if (r.flags.late) add(r.lateMinutes > VERY_LATE_MINUTES ? "Very late arrival" : "Late arrival", r, `Clocked in ${formatDuration(r.lateMinutes)} after the shift started.`);
    if (r.isToday && r.status === "Not clocked in") add("Missing clock-in", r, "The shift has started and there is no clock-in yet today.");
    if (!r.historical) continue;
    if (r.flags.missingClockOut) add("Missing clock-out", r, "There is a clock-in but no clock-out for the day.");
    if (r.status === "Absent") add("Absence without explanation", r, "No clock-in for the shift, and no approved leave or excused absence.");
    if (r.flags.earlyDeparture) add("Early departure", r, `Clocked out ${formatDuration(r.earlyMinutes)} before the shift ended.`);
    if (r.flags.undertime && !r.flags.late && !r.flags.earlyDeparture && !r.flags.missingClockOut && r.workedMinutes > 0)
      add("Incomplete attendance record", r, `Worked ${formatDuration(r.workedMinutes)}, ${formatDuration(r.undertimeMinutes)} short of the ${formatDuration(r.expectedMinutes)} scheduled.`);
    if (r.flags.unscheduledWork || r.flags.restDayWork || r.flags.holidayWork)
      add("Attendance discrepancy", r, r.flags.holidayWork ? `Clocked in on a public holiday${r.holidayName ? ` (${r.holidayName})` : ""}.` : r.flags.restDayWork ? "Clocked in on a rest day." : "Clocked in with no shift assigned for the day.");
  }
  for (const c of engine.historyConflicts) {
    const record = engine.byKey.get(`${c.employeeId}|${c.date}`);
    list.push({ key: `conflict|${c.key}`, type: "Attendance discrepancy", employeeId: c.employeeId, date: c.date, scheduled: record ? scheduledText(record) : "—", actual: record ? actualText(record) : "—", detail: `${CONFLICT_TITLE[c.type]}. ${c.detail}` });
  }
  return list.sort((a, b) => b.date.localeCompare(a.date) || ISSUE_TYPES.indexOf(a.type) - ISSUE_TYPES.indexOf(b.type) || a.employeeId - b.employeeId);
}
