import { SHIFT_TEMPLATES } from "../data/shifts";
import type { PlannerChanges, ShiftAssignment, ShiftOverride, ShiftTemplate } from "../data/types";

// ─── Demonstration snapshot ───────────────────────────────────────────────────
// Fixed so every demonstration shows the same figures. It is a simulated snapshot,
// not live monitoring.
export const PERIOD_START = "2026-09-01";
export const DEMO_DATE = "2026-11-25";
export const NOW_MINUTES = 14 * 60 + 30; // 14:30 Africa/Lagos

// ─── Date helpers ─────────────────────────────────────────────────────────────
// ISO date strings, converted to day numbers with integer arithmetic (no Date
// objects, so no timezone drift) and cached, because the engine evaluates
// about 21,000 employee-days on every recalculation.
const dayNumberCache = new Map<string, number>();
const isoCache = new Map<number, string>();
/** Days since 1970-01-01 (civil-calendar algorithm). */
export function dayNumber(iso: string): number {
  const cached = dayNumberCache.get(iso);
  if (cached !== undefined) return cached;
  let year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7));
  const day = Number(iso.slice(8, 10));
  year -= month <= 2 ? 1 : 0;
  const era = Math.floor(year / 400);
  const yoe = year - era * 400;
  const doy = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  const result = era * 146097 + doe - 719468;
  dayNumberCache.set(iso, result);
  return result;
}
export function isoFromDayNumber(value: number): string {
  const cached = isoCache.get(value);
  if (cached) return cached;
  const z = value + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp + (mp < 10 ? 3 : -9);
  const year = yoe + era * 400 + (month <= 2 ? 1 : 0);
  const result = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  isoCache.set(value, result);
  return result;
}
export const addDays = (iso: string, days: number) => isoFromDayNumber(dayNumber(iso) + days);
/** The last historical day: the day before the snapshot. */
export const YESTERDAY = addDays(DEMO_DATE, -1);
export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from);
/** 0 = Sunday. 1970-01-01 was a Thursday. */
export const weekday = (iso: string) => (((dayNumber(iso) + 4) % 7) + 7) % 7;
export function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);
  return dates;
}
/** "Now" expressed in minutes from midnight of `date` (the same scale as session times). */
export const nowRelativeTo = (date: string) => daysBetween(date, DEMO_DATE) * 1440 + NOW_MINUTES;
/** Monday of the week that contains `date`. */
export const weekStart = (date: string) => addDays(date, -((weekday(date) + 6) % 7));
/** The first day that can still be planned (history is locked). */
export const FIRST_PLANNABLE = addDays(DEMO_DATE, 1);
/** The Shift Planner shows the current week and the five weeks after it. */
export const PLAN_WEEKS = Array.from({ length: 6 }, (_, i) => addDays(weekStart(DEMO_DATE), i * 7));
/** The last day of the planning horizon; the Calendar and Planner never go beyond it. */
export const PLAN_END = addDays(PLAN_WEEKS[PLAN_WEEKS.length - 1], 6);

// ─── Schedule resolution (shared by generation, calculation and the planner) ──
export type ScheduleIndex = {
  assignments: Map<number, ShiftAssignment[]>;
  overrides: Map<string, ShiftOverride>;
};

export function buildScheduleIndex(assignments: ShiftAssignment[], overrides: ShiftOverride[]): ScheduleIndex {
  const byEmployee = new Map<number, ShiftAssignment[]>();
  assignments.forEach(item => byEmployee.set(item.employeeId, [...(byEmployee.get(item.employeeId) ?? []), item]));
  return { assignments: byEmployee, overrides: new Map(overrides.map(item => [`${item.employeeId}|${item.date}`, item])) };
}

export function assignmentOn(index: ScheduleIndex, employeeId: number, date: string): ShiftAssignment | null {
  return index.assignments.get(employeeId)?.find(item => item.from <= date && (item.to === null || item.to >= date)) ?? null;
}

/** Whether the assignment's pattern makes `date` a working day. */
export function isPatternWorkday(assignment: ShiftAssignment, date: string): boolean {
  const template = SHIFT_TEMPLATES[assignment.templateId];
  if (template.rota) {
    const cycle = template.rota.on + template.rota.off;
    const position = (((daysBetween(template.rota.anchor, date) + assignment.rotaOffset) % cycle) + cycle) % cycle;
    return position < template.rota.on;
  }
  return template.days!.includes(weekday(date));
}

export type ResolvedSchedule = {
  /** The employee has an applicable shift assignment on this date. */
  assigned: boolean;
  assignment: ShiftAssignment | null;
  /** The shift worked that day; null = rest day / day off. */
  template: ShiftTemplate | null;
  override: ShiftOverride | null;
  /** Where the day's shift came from. */
  source: "pattern" | "override" | "planner" | "none";
};

/**
 * The shift that applies to one employee on one date. Planner changes only ever
 * apply after the demonstration date, so recorded history is never rewritten.
 */
export function resolveSchedule(index: ScheduleIndex, employeeId: number, date: string, planner?: PlannerChanges): ResolvedSchedule {
  const assignment = assignmentOn(index, employeeId, date);
  if (!assignment) return { assigned: false, assignment: null, template: null, override: null, source: "none" };
  const planned = date > DEMO_DATE ? planner?.[`${employeeId}|${date}`] : undefined;
  if (planned) return { assigned: true, assignment, template: planned === "off" ? null : SHIFT_TEMPLATES[planned], override: null, source: "planner" };
  const override = index.overrides.get(`${employeeId}|${date}`) ?? null;
  if (override) return { assigned: true, assignment, template: override.templateId ? SHIFT_TEMPLATES[override.templateId] : null, override, source: "override" };
  return { assigned: true, assignment, template: isPatternWorkday(assignment, date) ? SHIFT_TEMPLATES[assignment.templateId] : null, override: null, source: "pattern" };
}
