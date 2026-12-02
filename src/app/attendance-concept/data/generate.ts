// ─── Simulated attendance generation ──────────────────────────────────────────
// Deterministic: the same seed produces the same records on every load.
// Read-only inputs from the master data: the 250 current employees, approved
// leave and public holidays (workforce.ts). Everything generated here — shift
// assignments, changes, swaps and clock-in sessions — is SIMULATED.

import { EMPLOYEES, LEAVE_RECORDS, PUBLIC_HOLIDAYS, fullName } from "../../workforce";
import { DEMO_DATE, NOW_MINUTES, PERIOD_START, addDays, buildScheduleIndex, datesBetween, resolveSchedule } from "../calc/schedule";
import { SHIFT_TEMPLATES } from "./shifts";
import type {
  BehaviourKind, BehaviourProfile, ConceptDataset, ConceptEmployee, Session, SessionSource, ShiftAssignment, ShiftOverride, ShiftTemplateId,
} from "./types";

const SEED = "attendance-concept-v1";
/** Stable 0–1 value for a key (FNV-1a hash, then one mulberry32 step). Fast enough for ~600,000 calls. */
function k(...parts: Array<string | number>): number {
  let hash = 2166136261;
  const text = SEED + "|" + parts.join("|");
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  let t = (hash + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const PROFILES: Record<BehaviourKind, Omit<BehaviourProfile, "kind">> = {
  "Steady":               { absentRate: 0.015, lateRate: 0.03, earlyRate: 0.02, overtimeRate: 0.04, forgetRate: 0.004, workThroughBreakRate: 0.02, restDayWorkRate: 0.01 },
  "Often late":           { absentRate: 0.025, lateRate: 0.28, earlyRate: 0.03, overtimeRate: 0.03, forgetRate: 0.006, workThroughBreakRate: 0.02, restDayWorkRate: 0.01 },
  "Leaves early":         { absentRate: 0.03,  lateRate: 0.05, earlyRate: 0.25, overtimeRate: 0.01, forgetRate: 0.006, workThroughBreakRate: 0.03, restDayWorkRate: 0.005 },
  "Works long hours":     { absentRate: 0.01,  lateRate: 0.03, earlyRate: 0.01, overtimeRate: 0.30, forgetRate: 0.006, workThroughBreakRate: 0.08, restDayWorkRate: 0.06 },
  "Forgets to clock out": { absentRate: 0.02,  lateRate: 0.06, earlyRate: 0.03, overtimeRate: 0.04, forgetRate: 0.07,  workThroughBreakRate: 0.02, restDayWorkRate: 0.01 },
  "Irregular":            { absentRate: 0.09,  lateRate: 0.15, earlyRate: 0.12, overtimeRate: 0.08, forgetRate: 0.02,  workThroughBreakRate: 0.06, restDayWorkRate: 0.02 },
};

function behaviourFor(id: number): BehaviourProfile {
  const roll = k("behaviour", id);
  const kind: BehaviourKind = roll < 0.55 ? "Steady" : roll < 0.70 ? "Often late" : roll < 0.79 ? "Leaves early" : roll < 0.90 ? "Works long hours" : roll < 0.96 ? "Forgets to clock out" : "Irregular";
  return { kind, ...PROFILES[kind] };
}

// Who has no shift assignment: recent joiners still awaiting one, and a few outsourced field and service staff on flexible hours.
const UNASSIGNED_JOINERS_FROM = "2026-10-15";
function isUnscheduled(employee: ConceptEmployee) {
  if (employee.joinDate >= UNASSIGNED_JOINERS_FROM) return true;
  return employee.category === "Outsourced" && (employee.department === "Operations" || employee.department === "Customer Support") && k("flexible", employee.id) < 0.2;
}

function templateFor(employee: ConceptEmployee): ShiftTemplateId {
  const r = k("template", employee.id);
  switch (employee.department) {
    case "Customer Support": return r < 0.3 ? "rota" : r < 0.55 ? "early" : r < 0.7 ? "night" : "day9";
    case "Operations": return r < 0.2 ? "rota" : r < 0.45 ? "early" : r < 0.55 ? "night" : "day8";
    case "Engineering": case "Product & Technology": case "Marketing": return "day9";
    case "Sales": return r < 0.5 ? "day8" : "day9";
    default: return r < 0.6 ? "day8" : "day9";
  }
}

const CHANGE_DATES = ["2026-10-05", "2026-10-19", "2026-11-02", "2026-11-16"];
const CHANGE_TO: Record<ShiftTemplateId, ShiftTemplateId> = { day8: "day9", day9: "day8", early: "day8", night: "early", rota: "day8" };

function sourceFor(employee: ConceptEmployee, date: string): SessionSource {
  const primary: SessionSource = employee.workArrangement === "Remote" ? "Web" : employee.team.includes("Field") ? "Mobile app" : k("source", employee.id) < 0.55 ? "Biometric terminal" : "Web";
  return k("source-day", employee.id, date) < 0.88 ? primary : "Mobile app";
}

export function generateDataset(): ConceptDataset {
  const employees: ConceptEmployee[] = EMPLOYEES.map(employee => ({
    id: employee.id, name: fullName(employee), firstName: employee.firstName, lastName: employee.lastName,
    staffId: employee.staffId, avatar: employee.avatar, department: employee.department, branch: employee.branch,
    team: employee.team, jobRole: employee.jobRole, category: employee.category, workArrangement: employee.workArrangement,
    joinDate: employee.joinDate, exitDate: employee.exitDate, inactiveSince: employee.inactiveSince,
  }));
  const ids = new Set(employees.map(employee => employee.id));

  // ── Shift assignments and shift changes ─────────────────────────────────────
  const assignments: ShiftAssignment[] = [];
  employees.forEach(employee => {
    if (isUnscheduled(employee)) return;
    const templateId = templateFor(employee);
    const from = employee.joinDate > "2026-01-01" ? employee.joinDate : "2026-01-01";
    const rotaOffset = Math.floor(k("rota-offset", employee.id) * 6);
    const changeDate = CHANGE_DATES[Math.floor(k("change-date", employee.id) * CHANGE_DATES.length)];
    if (k("changes-shift", employee.id) < 0.07 && changeDate > from) {
      assignments.push({ id: `A-${employee.id}-1`, employeeId: employee.id, templateId, from, to: addDays(changeDate, -1), rotaOffset, reason: "Initial assignment" });
      assignments.push({ id: `A-${employee.id}-2`, employeeId: employee.id, templateId: CHANGE_TO[templateId], from: changeDate, to: null, rotaOffset, reason: "Shift change" });
    } else {
      assignments.push({ id: `A-${employee.id}-1`, employeeId: employee.id, templateId, from, to: null, rotaOffset, reason: "Initial assignment" });
    }
  });

  // ── Approved leave (from the master data) ───────────────────────────────────
  const leave = LEAVE_RECORDS.filter(record => record.status === "Approved" && ids.has(record.employeeId))
    .map(record => ({ employeeId: record.employeeId, start: record.start, end: record.end, type: record.type }));
  const leaveOn = new Map<string, string>();
  leave.forEach(record => datesBetween(record.start, record.end).forEach(date => leaveOn.set(`${record.employeeId}|${date}`, record.type)));

  // ── One-day swaps and changes ───────────────────────────────────────────────
  // Each employee has at most one shift per day. Swaps and changes never land on approved leave,
  // and a change never starts before the previous day's shift has finished.
  const overrides: ShiftOverride[] = [];
  const period = datesBetween(PERIOD_START, DEMO_DATE);
  const baseIndex = buildScheduleIndex(assignments, []);
  const holidays = PUBLIC_HOLIDAYS.map(holiday => ({ date: holiday.date, name: holiday.name }));
  const holidayDates = new Set(holidays.map(holiday => holiday.date));
  const taken = new Set<string>();
  const addOverride = (item: Omit<ShiftOverride, "id">) => {
    const key = `${item.employeeId}|${item.date}`;
    if (taken.has(key)) return false;
    taken.add(key);
    overrides.push({ ...item, id: `O-${overrides.length + 1}` });
    return true;
  };
  assignments.filter(assignment => assignment.reason === "Initial assignment").forEach(assignment => {
    const id = assignment.employeeId;
    const shiftWorker = assignment.templateId === "early" || assignment.templateId === "night" || assignment.templateId === "rota";
    const count = k("swap-count", id) < (shiftWorker ? 0.45 : 0.12) ? 1 + Math.floor(k("swap-n", id) * 3) : 0;
    for (let n = 0; n < count; n += 1) {
      const date = period[Math.floor(k("swap-date", id, n) * (period.length - 1))];
      const schedule = resolveSchedule(baseIndex, id, date);
      if (!schedule.assigned || holidayDates.has(date) || leaveOn.has(`${id}|${date}`)) continue;
      if (schedule.template && k("swap-kind", id, n) < 0.55) {
        // Swap: give this working day to a colleague and work one of their rest days instead.
        const restDay = [1, 2, 3, 4, 5, 6, -1, -2, -3].map(offset => addDays(date, offset)).find(day =>
          day >= PERIOD_START && day <= DEMO_DATE && !holidayDates.has(day) && !leaveOn.has(`${id}|${day}`) && !resolveSchedule(baseIndex, id, day).template && resolveSchedule(baseIndex, id, day).assigned);
        if (restDay && addOverride({ employeeId: id, date, templateId: null, kind: "Swap", note: "Swapped this shift with a colleague" })) {
          addOverride({ employeeId: id, date: restDay, templateId: schedule.template.id, kind: "Swap", note: "Working a colleague's shift in exchange" });
        }
      } else if (schedule.template) {
        const previousEnd = resolveSchedule(baseIndex, id, addDays(date, -1)).template?.end ?? 0;
        const alternatives: ShiftTemplateId[] = (["day8", "day9", "early"] as ShiftTemplateId[]).filter(t => t !== schedule.template!.id && 1440 + SHIFT_TEMPLATES[t].start >= previousEnd);
        if (!alternatives.length) continue;
        addOverride({ employeeId: id, date, templateId: alternatives[Math.floor(k("change-to", id, n) * alternatives.length)], kind: "Change", note: "One-day shift change agreed with the line manager" });
      }
    }
  });
  // Cover for the 1 October public holiday (a planned, legitimate change).
  const early = assignments.filter(assignment => assignment.templateId === "early" && assignment.to === null);
  early.slice(0, 4).forEach(assignment => addOverride({ employeeId: assignment.employeeId, date: "2026-10-01", templateId: "early", kind: "Change", note: "Covering the public holiday" }));

  // ── Clock-in sessions ───────────────────────────────────────────────────────
  const index = buildScheduleIndex(assignments, overrides);
  const behaviour: Record<number, BehaviourProfile> = {};
  const sessions: Session[] = [];
  employees.forEach(employee => {
    const profile = behaviourFor(employee.id);
    behaviour[employee.id] = profile;
    period.forEach(date => {
      if (employee.joinDate > date || (employee.exitDate && employee.exitDate <= date) || (employee.inactiveSince && employee.inactiveSince <= date)) return;
      const r = (...parts: Array<string | number>) => k(employee.id, date, ...parts);
      const schedule = resolveSchedule(index, employee.id, date);
      const onLeave = leaveOn.has(`${employee.id}|${date}`);
      const holiday = holidayDates.has(date);
      const pairs: Array<[number, number | null]> = [];

      if (!schedule.assigned) {
        // Unscheduled staff still work most weekdays; their hours are recorded as unscheduled work.
        const dow = new Date(`${date}T00:00:00Z`).getUTCDay();
        if (dow === 0 || dow === 6 || holiday || onLeave || r("unscheduled-works") > 0.5) return;
        const start = 8 * 60 + 30 + Math.floor(r("u-in") * 75);
        pairs.push([start, start + 5 * 60 + Math.floor(r("u-len") * 210)]);
      } else if (holiday && !schedule.override) {
        if (r("holiday-work") >= profile.restDayWorkRate) return;
        pairs.push([9 * 60 + Math.floor(r("hw-in") * 30), 13 * 60 + Math.floor(r("hw-out") * 90)]);
      } else if (!schedule.template) {
        if (onLeave || r("rest-work") >= profile.restDayWorkRate) return;
        pairs.push([9 * 60 + Math.floor(r("rw-in") * 30), 13 * 60 + Math.floor(r("rw-out") * 90)]);
      } else {
        if (onLeave || r("absent") < profile.absentRate) return;
        const t = schedule.template;
        const late = r("late") < profile.lateRate;
        let inAt = t.start + (late ? 11 + Math.floor(r("late-min") ** 2 * 70) : -15 + Math.floor(r("arrive") * 24));
        // After overnight cover that runs past this shift's start, the employee can only arrive once it ends.
        const previous = resolveSchedule(index, employee.id, addDays(date, -1)).template;
        if (previous && previous.end > 1440 + t.start) inAt = Math.max(inAt, previous.end - 1440 + 10 + Math.floor(r("after-night") * 30));
        const leavesEarly = r("early") < profile.earlyRate;
        const overtime = !leavesEarly && r("overtime") < profile.overtimeRate;
        const outAt = t.end + (leavesEarly ? -(15 + Math.floor(r("early-min") * 105)) : overtime ? 35 + Math.floor(r("ot-min") * 115) : -8 + Math.floor(r("leave") * 21));
        const breakStart = t.start + Math.round((t.end - t.start - t.breakMinutes) / 2) + (-30 + Math.floor(r("break-at") * 60));
        const breakLength = t.breakMinutes + (-5 + Math.floor(r("break-len") * 21));
        const splits = r("through") >= profile.workThroughBreakRate && breakStart > inAt + 60 && breakStart + breakLength < outAt - 60;
        if (!splits) pairs.push([inAt, outAt]);
        else if (r("errand") < 0.04 && breakStart + breakLength + 150 < outAt) {
          const errand = breakStart + breakLength + 90;
          pairs.push([inAt, breakStart], [breakStart + breakLength, errand], [errand + 20 + Math.floor(r("errand-len") * 26), outAt]);
        } else pairs.push([inAt, breakStart], [breakStart + breakLength, outAt]);
      }

      // A forgotten clock-out leaves the last session open (past days only).
      if (date < DEMO_DATE && pairs.length && r("forget") < profile.forgetRate) pairs[pairs.length - 1][1] = null;
      // The demonstration snapshot is 14:30 on 25 November: later activity has not happened yet.
      const now = date === DEMO_DATE ? NOW_MINUTES : Infinity;
      pairs.forEach(([inAt, outAt], n) => {
        if (inAt > now) return;
        sessions.push({
          id: `S-${employee.id}-${date}-${n + 1}`, employeeId: employee.id, workDate: date, inAt,
          outAt: outAt !== null && outAt <= now ? outAt : null, source: sourceFor(employee, date),
        });
      });
    });
  });

  return { employees, assignments, overrides, sessions, behaviour, leave, holidays };
}

export { SHIFT_TEMPLATES };
