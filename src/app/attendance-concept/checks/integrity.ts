// ─── Data-integrity checks ────────────────────────────────────────────────────
// Recomputes figures independently from the raw dataset and compares them with
// the engine. Used by the automated test runner and the in-app "Data checks" panel.

import { netMinutes } from "../data/shifts";
import { EMPLOYEES } from "../../workforce";
import type { ConceptDataset, Correction, DayRecord, Thresholds } from "../data/types";
import { buildEngine, type Engine } from "../calc/engine";
import { groupRecords, inHistoricalPeriod, inPopulation, summarise, type Summary } from "../calc/metrics";
import { buildShiftReport, reportCells, reportToCsv } from "../calc/report";
import { DEMO_DATE, PERIOD_START, YESTERDAY, addDays, resolveSchedule } from "../calc/schedule";

export type CheckResult = { name: string; pass: boolean; detail: string };

const FULL = { from: PERIOD_START, to: YESTERDAY };
const MONTHS = [{ from: "2026-09-01", to: "2026-09-30" }, { from: "2026-10-01", to: "2026-10-31" }, { from: "2026-11-01", to: YESTERDAY }];

function sumSummaries(parts: Summary[]) {
  const keys: Array<keyof Summary> = ["expected", "onTime", "late", "absent", "excused", "onLeave", "holiday", "rest", "unscheduled", "workedMinutes", "overtimeMinutes", "undertimeMinutes", "lateMinutes", "earlyDepartures", "missingClockOuts", "unscheduledWorkMinutes", "completedDays"];
  return Object.fromEntries(keys.map(key => [key, parts.reduce((sum, part) => sum + (part[key] as number), 0)])) as Record<string, number>;
}

/** Independent classification of one historical record from raw inputs (not the engine's code). */
function recompute(engine: Engine, record: DayRecord, thresholds: Thresholds) {
  const employee = engine.employeeById.get(record.employeeId)!;
  const employed = employee.joinDate <= record.date && (!employee.exitDate || employee.exitDate > record.date) && !(employee.inactiveSince && employee.inactiveSince <= record.date);
  const sessions = engine.state.sessionsByKey.get(record.key) ?? [];
  const worked = sessions.reduce((sum, s) => sum + (s.outAt === null ? 0 : s.outAt - s.inAt), 0);
  if (!employed) return { status: "Not employed", worked: 0, late: 0, overtime: 0, undertime: 0 };
  const schedule = resolveSchedule(engine.index, record.employeeId, record.date);
  if (!schedule.assigned) return { status: "Unscheduled", worked, late: 0, overtime: 0, undertime: 0 };
  const open = sessions.some(s => s.outAt === null);
  if (engine.holidayName(record.date)) return { status: "Public holiday", worked, late: 0, overtime: !open && worked > thresholds.overtimeMinutes ? worked : 0, undertime: 0 };
  if (!schedule.template) return { status: "Rest day", worked, late: 0, overtime: !open && worked > thresholds.overtimeMinutes ? worked : 0, undertime: 0 };
  if (engine.leaveType(record.employeeId, record.date)) return { status: "On leave", worked, late: 0, overtime: 0, undertime: 0 };
  if (!sessions.length) return { status: engine.state.excused.has(record.key) ? "Excused" : "Absent", worked: 0, late: 0, overtime: 0, undertime: 0 };
  const first = Math.min(...sessions.map(s => s.inAt));
  const late = first > schedule.template.start + thresholds.graceMinutes ? first - schedule.template.start : 0;
  const diff = worked - netMinutes(schedule.template);
  return {
    status: late ? "Late" : "On time", worked, late,
    overtime: !open && diff > thresholds.overtimeMinutes ? diff : 0,
    undertime: !open && -diff > thresholds.undertimeMinutes ? -diff : 0,
  };
}

const finite = (summary: Summary) => Object.values(summary).every(value => value === null || (typeof value === "number" && Number.isFinite(value)));

export function runIntegrityChecks(engine: Engine, options: { deep: boolean; corrections?: Correction[] } = { deep: false }): CheckResult[] {
  const results: CheckResult[] = [];
  const check = (name: string, pass: boolean, detail: string) => results.push({ name, pass, detail });
  const employees = engine.dataset.employees;
  const historical = engine.days.filter(record => inHistoricalPeriod(record, FULL));
  const org = summarise(historical);

  // Workforce identity
  const fulltime = employees.filter(employee => employee.category === "Fulltime").length;
  check("Workforce matches the current employee records", employees.length === EMPLOYEES.length, `${employees.length} employees: ${fulltime} Fulltime, ${employees.length - fulltime} Outsourced`);
  check("Only Fulltime and Outsourced employment types", employees.every(employee => employee.category === "Fulltime" || employee.category === "Outsourced"), "All employees use one of the two types");

  // Reconciliation
  const periods = [FULL, ...MONTHS];
  const reconcile = periods.map(period => summarise(engine.days.filter(record => inHistoricalPeriod(record, period))));
  check("Expected = On time + Late + Absent (whole period and each month)", reconcile.every(s => s.expected === s.onTime + s.late + s.absent),
    reconcile.map((s, i) => `${periods[i].from}→${periods[i].to}: ${s.expected} = ${s.onTime} + ${s.late} + ${s.absent}`).join("; "));
  check("No NaN or Infinity in any summary", reconcile.every(finite) && finite(summarise([])), "All values finite or null");
  const empty = summarise([]);
  check("Zero denominators give no rate", empty.attendanceRate === null && empty.punctualityRate === null && empty.absenceRate === null && empty.averageWorkedMinutes === null, "Empty selection shows — instead of a percentage");

  // Breakdowns add up to the organisation
  for (const [label, keyOf] of [["Department", (r: DayRecord) => engine.employeeById.get(r.employeeId)!.department], ["Branch", (r: DayRecord) => engine.employeeById.get(r.employeeId)!.branch], ["Employment type", (r: DayRecord) => engine.employeeById.get(r.employeeId)!.category]] as const) {
    const parts = [...groupRecords(historical, keyOf).values()].map(summarise);
    const total = sumSummaries(parts);
    const orgTotals = sumSummaries([org]);
    const mismatched = Object.keys(total).filter(key => total[key] !== orgTotals[key]);
    check(`${label} totals add up to the organisation`, mismatched.length === 0, mismatched.length ? `Mismatch: ${mismatched.join(", ")}` : `${parts.length} groups, ${total.expected} expected days`);
  }

  // Filters: a filtered summary equals the summary of the filtered records
  const filtered = historical.filter(record => inPopulation(engine.employeeById.get(record.employeeId)!, { departments: ["Customer Support"], branches: [], categories: ["Outsourced"] }));
  const filteredByGroup = groupRecords(historical, r => { const e = engine.employeeById.get(r.employeeId)!; return `${e.department}|${e.category}`; }).get("Customer Support|Outsourced") ?? [];
  check("Filtered figures match their filtered records", summarise(filtered).expected === summarise(filteredByGroup).expected && summarise(filtered).workedMinutes === summarise(filteredByGroup).workedMinutes,
    `Customer Support · Outsourced: ${summarise(filtered).expected} expected days`);

  // Classification rules
  check("Approved leave is never counted as absence", engine.days.every(record => !(record.leaveType && record.status === "Absent")), `${org.onLeave} leave days, none absent`);
  check("Unscheduled employees never enter denominators", engine.days.every(record => !(record.category === "unscheduled" && record.expected)), `${org.unscheduled} unscheduled employee-days excluded`);
  check("Holidays and rest days are never expected", engine.days.every(record => !((record.category === "holiday" || record.category === "rest") && record.expected)), `${org.holiday} holiday and ${org.rest} rest days excluded`);
  check("Today never counts as history", engine.days.every(record => !(record.date === DEMO_DATE && (record.expected || record.status === "Absent"))), "25 Nov is reported separately");
  check("Not-employed days are excluded", engine.days.every(record => record.category !== "not-employed" || (!record.expected && record.sessions.length === 0)), "Before joining / inactive days carry no attendance");

  // Independent recomputation of every historical record
  let statusMismatch = 0, workedMismatch = 0, lateMismatch = 0, overtimeMismatch = 0, undertimeMismatch = 0;
  for (const record of engine.days.filter(r => r.historical)) {
    const independent = recompute(engine, record, engine.thresholds);
    if (independent.status !== record.status) statusMismatch += 1;
    if (independent.worked !== record.workedMinutes) workedMismatch += 1;
    if (independent.late !== record.lateMinutes) lateMismatch += 1;
    if (independent.overtime !== record.overtimeMinutes) overtimeMismatch += 1;
    if (independent.undertime !== record.undertimeMinutes) undertimeMismatch += 1;
  }
  const historicalCount = engine.days.filter(r => r.historical).length;
  check("Independent recomputation: statuses", statusMismatch === 0, `${historicalCount} employee-days, ${statusMismatch} mismatches`);
  check("Independent recomputation: worked hours, lateness, overtime, undertime", workedMismatch + lateMismatch + overtimeMismatch + undertimeMismatch === 0,
    `worked ${workedMismatch}, lateness ${lateMismatch}, overtime ${overtimeMismatch}, undertime ${undertimeMismatch} mismatches`);

  // Sessions
  const open = engine.days.filter(r => r.hasOpenSession);
  check("Open sessions add no completed hours", open.every(r => r.workedMinutes === r.sessions.reduce((sum, s) => sum + (s.outAt === null ? 0 : s.outAt - s.inAt), 0) && r.overtimeMinutes === 0 && r.undertimeMinutes === 0),
    `${open.length} days with an open session`);
  const multi = engine.days.filter(r => r.sessions.length > 1 && !r.hasOpenSession);
  check("Multiple sessions: hours and breaks add up", multi.every(r => {
    const sorted = [...r.sessions].sort((a, b) => a.inAt - b.inAt);
    const gaps = sorted.slice(1).reduce((sum, s, i) => sum + (s.inAt - sorted[i].outAt!), 0);
    return r.breakMinutes === gaps && r.workedMinutes === sorted.reduce((sum, s) => sum + s.outAt! - s.inAt, 0);
  }), `${multi.length} multi-session days`);
  const overnight = engine.days.filter(r => r.shift?.id === "night" && r.sessions.some(s => s.outAt !== null && s.outAt > 1440));
  check("Overnight shifts belong to their start date and total correctly", overnight.length > 0 && overnight.every(r => r.sessions.every(s => s.workDate === r.date) && r.workedMinutes === r.sessions.reduce((sum, s) => sum + (s.outAt ?? s.inAt) - s.inAt, 0)),
    `${overnight.length} overnight shift-days cross midnight`);

  // Employee Shift Report, Timeline and CSV
  const sample = employees.filter((_, i) => i % 25 === 0);
  let reportProblems = 0;
  for (const employee of sample) {
    for (const monthIndex of [8, 9, 10]) {
      const report = buildShiftReport(engine, employee.id, 2026, monthIndex);
      const timeline = (engine.byEmployee.get(employee.id) ?? []).filter(r => r.historical && r.category !== "not-employed" && r.date.startsWith(`2026-${String(monthIndex + 1).padStart(2, "0")}`));
      const s = report.summary;
      const okSummary = s.lateArrivals === timeline.filter(r => r.status === "Late").length && s.absences === timeline.filter(r => r.status === "Absent").length
        && s.earlyLeaves === timeline.filter(r => r.flags.earlyDeparture).length && s.overtimeMinutes === timeline.reduce((sum, r) => sum + r.overtimeMinutes, 0)
        && s.undertimeMinutes === timeline.reduce((sum, r) => sum + r.undertimeMinutes, 0) && report.rows.length === timeline.length;
      const csv = reportToCsv(report, employee).split("\r\n");
      const okCsv = csv.length === 15 + report.rows.length && report.rows.every((row, i) => csv[15 + i] === reportCells(row).map(cell => /[",\n]/.test(String(cell)) ? `"${String(cell).replace(/"/g, '""')}"` : String(cell)).join(","));
      if (!okSummary || !okCsv) reportProblems += 1;
    }
  }
  check("Shift Report metrics match its table and the Timeline; CSV matches the table", reportProblems === 0, `${sample.length} employees × 3 months checked, ${reportProblems} problems`);

  if (options.deep) {
    const base = options.corrections ?? [];
    const seq = base.reduce((max, c) => Math.max(max, c.seq), 0);
    // Correction: add a missing clock-out
    const missing = engine.days.find(r => r.historical && r.category === "scheduled" && r.hasOpenSession);
    if (missing) {
      const session = missing.sessions.find(s => s.outAt === null)!;
      const correction: Correction = { id: "check-1", batchId: "check", seq: seq + 1, kind: "Add missing clock-out", employeeId: missing.employeeId, date: missing.date, sessionId: session.id, before: null, after: missing.scheduledEnd!, reason: "Integrity check" };
      const corrected = buildEngine(engine.dataset, [...base, correction], engine.thresholds);
      const after = corrected.byKey.get(missing.key)!;
      const orgAfter = summarise(corrected.days.filter(r => inHistoricalPeriod(r, FULL)));
      check("A correction updates every affected figure", !after.hasOpenSession && after.workedMinutes === missing.workedMinutes + (missing.scheduledEnd! - session.inAt) && orgAfter.missingClockOuts === org.missingClockOuts - 1 && orgAfter.workedMinutes >= org.workedMinutes,
        `Missing clock-outs ${org.missingClockOuts} → ${orgAfter.missingClockOuts}; day worked ${missing.workedMinutes} → ${after.workedMinutes} min`);
      const incremental = buildEngine(engine.dataset, [...base, correction], engine.thresholds, engine);
      check("Incremental recalculation equals a full recalculation", JSON.stringify(summarise(incremental.days.filter(r => inHistoricalPeriod(r, FULL)))) === JSON.stringify(orgAfter) && JSON.stringify(incremental.byKey.get(missing.key)) === JSON.stringify(after),
        "Only the corrected employee was recalculated; totals identical");
      const undone = summarise(buildEngine(engine.dataset, base, engine.thresholds).days.filter(r => inHistoricalPeriod(r, FULL)));
      check("Undo restores the previous calculated state", JSON.stringify(undone) === JSON.stringify(org), "Summary identical after removing the correction");
    }
    // Excusing an absence removes it from Expected
    const absent = engine.days.find(r => r.historical && r.status === "Absent");
    if (absent) {
      const excused = buildEngine(engine.dataset, [...base, { id: "check-2", batchId: "check", seq: seq + 2, kind: "Excuse absence", employeeId: absent.employeeId, date: absent.date, reason: "Integrity check" }], engine.thresholds);
      const s = summarise(excused.days.filter(r => inHistoricalPeriod(r, FULL)));
      check("Excused absence leaves Expected and Absent together", s.expected === org.expected - 1 && s.absent === org.absent - 1 && s.excused === org.excused + 1 && s.expected === s.onTime + s.late + s.absent,
        `Expected ${org.expected} → ${s.expected}, Absent ${org.absent} → ${s.absent}`);
    }
    // Future shift changes never rewrite history
    const employee = employees.find(e => resolveSchedule(engine.index, e.id, DEMO_DATE).assigned)!;
    const plannerChange: Correction = { id: "check-3", batchId: "check", seq: seq + 3, kind: "Shift planner change", employeeId: employee.id, date: addDays(DEMO_DATE, 3), plannerBefore: null, plannerAfter: "night", reason: "Integrity check" };
    const planned = buildEngine(engine.dataset, [...base, plannerChange], engine.thresholds);
    const plannedSummary = summarise(planned.days.filter(r => inHistoricalPeriod(r, FULL)));
    check("Future shift changes never rewrite history", JSON.stringify(plannedSummary) === JSON.stringify(org) && planned.state.planner[`${employee.id}|${addDays(DEMO_DATE, 3)}`] === "night",
      "Historical summary identical after a planner change");
  }
  return results;
}

export type { ConceptDataset };
