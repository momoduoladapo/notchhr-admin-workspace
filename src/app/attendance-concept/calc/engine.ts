// ─── Calculation engine ───────────────────────────────────────────────────────
// Raw dataset + simulated corrections + thresholds → one DayRecord per employee
// per date. Every screen, chart, export and check reads this one result.
// Recalculation is incremental: a correction recalculates only the employee it
// touches; a threshold change recalculates everyone.

import type { ConceptDataset, ConceptEmployee, Correction, DayRecord, PlannerChanges, Session, Thresholds } from "../data/types";
import { detectConflicts, type ShiftConflict } from "./conflicts";
import { classifyDay } from "./dayStatus";
import { deriveExceptions } from "./metrics";
import { DEMO_DATE, PERIOD_START, buildScheduleIndex, datesBetween, resolveSchedule, type ResolvedSchedule, type ScheduleIndex } from "./schedule";

export type CorrectionState = {
  sessionsByKey: Map<string, Session[]>;
  excused: Set<string>;
  acknowledged: Set<string>;
  corrected: Set<string>;
  planner: PlannerChanges;
};

// ── Parts that never change for a dataset (corrections cannot alter schedules, leave or holidays) ──
type StaticParts = {
  index: ScheduleIndex;
  dates: string[];
  rawSessions: Map<string, Session[]>;
  schedules: Map<string, ResolvedSchedule>;
  leaveMap: Map<string, string>;
  holidayMap: Map<string, string>;
  historyConflicts: ShiftConflict[];
};
const staticCache = new WeakMap<ConceptDataset, StaticParts>();
function staticParts(dataset: ConceptDataset): StaticParts {
  const cached = staticCache.get(dataset);
  if (cached) return cached;
  const index = buildScheduleIndex(dataset.assignments, dataset.overrides);
  const dates = datesBetween(PERIOD_START, DEMO_DATE);
  const rawSessions = new Map<string, Session[]>();
  for (const session of dataset.sessions) {
    const key = `${session.employeeId}|${session.workDate}`;
    const list = rawSessions.get(key);
    if (list) list.push(session); else rawSessions.set(key, [session]);
  }
  const schedules = new Map<string, ResolvedSchedule>();
  for (const employee of dataset.employees) for (const date of dates) schedules.set(`${employee.id}|${date}`, resolveSchedule(index, employee.id, date));
  const leaveMap = new Map<string, string>();
  dataset.leave.forEach(record => datesBetween(record.start, record.end).forEach(date => leaveMap.set(`${record.employeeId}|${date}`, record.type)));
  const holidayMap = new Map(dataset.holidays.map(holiday => [holiday.date, holiday.name]));
  const historyConflicts = detectConflicts({
    employees: dataset.employees, dates: dates.filter(date => date < DEMO_DATE), index,
    onLeave: (id, date) => leaveMap.has(`${id}|${date}`), holidayName: date => holidayMap.get(date) ?? null, includeUnassigned: false,
  });
  const parts = { index, dates, rawSessions, schedules, leaveMap, holidayMap, historyConflicts };
  staticCache.set(dataset, parts);
  return parts;
}

/** Folds the corrections, in order, over the raw sessions (copy-on-write). Removing a correction and folding again is the undo. */
export function applyCorrections(dataset: ConceptDataset, corrections: Correction[]): CorrectionState {
  const { rawSessions } = staticParts(dataset);
  const sessionsByKey = new Map(rawSessions);
  const cloned = new Set<string>();
  const editable = (key: string) => {
    if (!cloned.has(key)) { sessionsByKey.set(key, (sessionsByKey.get(key) ?? []).map(session => ({ ...session }))); cloned.add(key); }
    return sessionsByKey.get(key)!;
  };
  const excused = new Set<string>();
  const acknowledged = new Set<string>();
  const corrected = new Set<string>();
  const planner: PlannerChanges = {};
  for (const correction of [...corrections].sort((a, b) => a.seq - b.seq)) {
    const key = `${correction.employeeId}|${correction.date}`;
    switch (correction.kind) {
      case "Add missing clock-out":
      case "Adjust clock-out":
      case "Adjust clock-in": {
        const target = editable(key).find(session => session.id === correction.sessionId);
        if (!target || correction.after === undefined) break;
        if (correction.kind === "Adjust clock-in") { if (correction.after !== null) target.inAt = correction.after; }
        else target.outAt = correction.after;
        target.simulatedCorrection = true;
        corrected.add(key);
        break;
      }
      case "Add attendance session":
        if (correction.session) { editable(key).push({ ...correction.session, simulatedCorrection: true }); corrected.add(key); }
        break;
      case "Excuse absence":
        excused.add(key); corrected.add(key);
        break;
      case "Acknowledge exception":
        if (correction.exceptionKey) acknowledged.add(correction.exceptionKey);
        break;
      case "Shift planner change":
        if (correction.plannerAfter) planner[key] = correction.plannerAfter;
        else delete planner[key];
        break;
    }
  }
  return { sessionsByKey, excused, acknowledged, corrected, planner };
}

export type Engine = {
  dataset: ConceptDataset;
  index: ScheduleIndex;
  thresholds: Thresholds;
  state: CorrectionState;
  dates: string[];
  days: DayRecord[];
  byKey: Map<string, DayRecord>;
  byEmployee: Map<number, DayRecord[]>;
  employeeById: Map<number, ConceptEmployee>;
  historyConflicts: ShiftConflict[];
  exceptions: ReturnType<typeof deriveExceptions>;
  leaveType: (employeeId: number, date: string) => string | null;
  holidayName: (date: string) => string | null;
  /** Per-employee signature of the corrections that change attendance, for incremental recalculation. */
  signatures: Map<number, string>;
};

const AFFECTS_DAYS = new Set(["Add missing clock-out", "Adjust clock-in", "Adjust clock-out", "Add attendance session", "Excuse absence"]);

function signaturesOf(corrections: Correction[]): Map<number, string> {
  const map = new Map<number, string>();
  for (const correction of [...corrections].sort((a, b) => a.seq - b.seq)) {
    if (!AFFECTS_DAYS.has(correction.kind)) continue;
    map.set(correction.employeeId, `${map.get(correction.employeeId) ?? ""}${correction.id};`);
  }
  return map;
}

export function buildEngine(dataset: ConceptDataset, corrections: Correction[], thresholds: Thresholds, previous?: Engine): Engine {
  const parts = staticParts(dataset);
  const state = applyCorrections(dataset, corrections);
  const signatures = signaturesOf(corrections);
  const reusable = previous && previous.dataset === dataset && JSON.stringify(previous.thresholds) === JSON.stringify(thresholds) ? previous : undefined;
  const leaveType = (employeeId: number, date: string) => parts.leaveMap.get(`${employeeId}|${date}`) ?? null;
  const holidayName = (date: string) => parts.holidayMap.get(date) ?? null;

  const days: DayRecord[] = [];
  const byKey = new Map<string, DayRecord>();
  const byEmployee = new Map<number, DayRecord[]>();
  for (const employee of dataset.employees) {
    const unchanged = reusable && (reusable.signatures.get(employee.id) ?? "") === (signatures.get(employee.id) ?? "");
    const list = unchanged ? reusable.byEmployee.get(employee.id)! : parts.dates.map(date => {
      const key = `${employee.id}|${date}`;
      return classifyDay({
        employee, date, thresholds,
        schedule: parts.schedules.get(key)!,
        sessions: state.sessionsByKey.get(key) ?? [],
        leaveType: leaveType(employee.id, date),
        holidayName: holidayName(date),
        excused: state.excused.has(key),
        corrected: state.corrected.has(key),
      });
    });
    for (const record of list) { days.push(record); byKey.set(record.key, record); }
    byEmployee.set(employee.id, list);
  }
  return {
    dataset, index: parts.index, thresholds, state, dates: parts.dates, days, byKey, byEmployee,
    employeeById: reusable?.employeeById ?? new Map(dataset.employees.map(employee => [employee.id, employee])),
    historyConflicts: parts.historyConflicts,
    exceptions: deriveExceptions(days, parts.historyConflicts, state.acknowledged),
    leaveType, holidayName, signatures,
  };
}
