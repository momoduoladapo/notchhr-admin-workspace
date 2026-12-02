// ─── Shift conflicts ──────────────────────────────────────────────────────────
// Used by the Exceptions Inbox (history) and the Shift Planner (future weeks).

import type { ConceptEmployee, PlannerChanges, Severity } from "../data/types";
import { isEmployedOn } from "./dayStatus";
import { addDays, resolveSchedule, type ScheduleIndex } from "./schedule";

export type ConflictType =
  | "Overnight shift runs into next shift"
  | "Overlapping shifts"
  | "Shift during approved leave"
  | "Shift on public holiday"
  | "Missing rest day"
  | "No shift assignment";

export type ShiftConflict = {
  key: string;
  type: ConflictType;
  severity: Severity;
  employeeId: number;
  date: string;
  detail: string;
};

export const CONFLICT_SEVERITY: Record<ConflictType, Severity> = {
  "Overnight shift runs into next shift": "High",
  "Overlapping shifts": "High",
  "Shift during approved leave": "Medium",
  "Missing rest day": "Medium",
  "Shift on public holiday": "Low",
  "No shift assignment": "Medium",
};

/** Plain-language titles, for people who do not know the internal conflict names. */
export const CONFLICT_TITLE: Record<ConflictType, string> = {
  "Overnight shift runs into next shift": "Two shifts overlap",
  "Overlapping shifts": "Two shifts overlap",
  "Shift during approved leave": "Shift planned during leave",
  "Shift on public holiday": "Shift planned on a public holiday",
  "Missing rest day": "No rest day for over a week",
  "No shift assignment": "No shift assigned",
};

/** More than this many consecutive working days without a rest day is flagged. */
export const MAX_CONSECUTIVE_DAYS = 6;

const clock = (minutes: number) => `${String(Math.floor((minutes % 1440) / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export function detectConflicts(args: {
  employees: ConceptEmployee[];
  dates: string[]; // consecutive dates to check
  index: ScheduleIndex;
  planner?: PlannerChanges;
  onLeave: (employeeId: number, date: string) => boolean;
  holidayName: (date: string) => string | null;
  includeUnassigned: boolean;
}): ShiftConflict[] {
  const { employees, dates, index, planner, onLeave, holidayName } = args;
  const conflicts: ShiftConflict[] = [];
  const add = (type: ConflictType, employeeId: number, date: string, detail: string) =>
    conflicts.push({ key: `Shift conflict|${employeeId}|${date}|${type}`, type, severity: CONFLICT_SEVERITY[type], employeeId, date, detail });

  employees.forEach(employee => {
    const employedDates = dates.filter(date => isEmployedOn(employee, date));
    if (!employedDates.length) return;
    if (args.includeUnassigned && employedDates.every(date => !resolveSchedule(index, employee.id, date, planner).assigned)) {
      add("No shift assignment", employee.id, employedDates[0], "This person has no regular shift, so their attendance cannot be checked against a schedule. Assign a shift to fix this.");
      return;
    }
    // Count the working-day streak from six days before the window, so a streak crossing into it is caught.
    let streak = 0;
    for (let offset = MAX_CONSECUTIVE_DAYS; offset > 0; offset -= 1) {
      const day = addDays(employedDates[0], -offset);
      const t = resolveSchedule(index, employee.id, day, planner).template;
      streak = t && !onLeave(employee.id, day) && !holidayName(day) ? streak + 1 : 0;
    }
    employedDates.forEach(date => {
      const today = resolveSchedule(index, employee.id, date, planner);
      const next = resolveSchedule(index, employee.id, addDays(date, 1), planner);
      const t = today.template;
      const explicit = today.source === "override" || today.source === "planner";
      if (t && next.template && t.end > 1440 + next.template.start) {
        const type: ConflictType = t.end > 1440 ? "Overnight shift runs into next shift" : "Overlapping shifts";
        add(type, employee.id, date, `The ${t.name.toLowerCase()} finishes at ${clock(t.end)} the next morning, but the next shift starts at ${clock(next.template.start)}. The person would be booked on two shifts at once.`);
      }
      if (t && explicit && onLeave(employee.id, date)) add("Shift during approved leave", employee.id, date, `A ${t.name.toLowerCase()} is planned on a day this person has approved leave. Change it to a day off or move the shift.`);
      const holiday = holidayName(date);
      if (t && explicit && holiday) add("Shift on public holiday", employee.id, date, `A ${t.name.toLowerCase()} is planned on ${holiday}. This is fine if the cover was agreed.`);
      streak = t && !onLeave(employee.id, date) && !holiday ? streak + 1 : 0;
      if (streak === MAX_CONSECUTIVE_DAYS + 1) add("Missing rest day", employee.id, date, `This is the ${streak}th working day in a row without a day off. Give the person a rest day.`);
    });
  });
  return conflicts;
}
