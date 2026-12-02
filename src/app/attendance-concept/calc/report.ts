// ─── Employee Shift Report ────────────────────────────────────────────────────
// Built from the same DayRecords as every other screen. The summary metrics are
// totals of the table rows, and the CSV export writes exactly these rows.

import { SHIFT_TEMPLATES, shiftLabel } from "../data/shifts";
import type { DayRecord } from "../data/types";
import type { Engine } from "./engine";
import { MONTHS_LONG, formatClock, formatDate, formatDuration } from "./format";
import { DEMO_DATE, PERIOD_START, YESTERDAY } from "./schedule";

export type ReportRow = {
  number: number;
  record: DayRecord;
  shiftDate: string;
  scheduledShift: string;
  clockIn: string;
  clockOut: string;
  status: string;
  expectedMinutes: number;
  breakMinutes: number;
  actualMinutes: number;
  latenessMinutes: number;
  overtimeMinutes: number;
  undertimeMinutes: number;
  reportType: string;
  swapOrChange: boolean;
};

export type ShiftReport = {
  employeeId: number;
  year: number;
  monthIndex: number;
  rows: ReportRow[];
  shiftType: string;
  summary: { lateArrivals: number; earlyLeaves: number; absences: number; swapsChanges: number; undertimeMinutes: number; overtimeMinutes: number };
  emptyReason: string | null;
  coverageNote: string | null;
};

function reportType(record: DayRecord): string {
  switch (record.status) {
    case "On time": case "Late": return "Scheduled shift";
    case "Absent": return "Absence";
    case "Excused": return "Excused absence";
    case "On leave": return `Approved leave (${record.leaveType})`;
    case "Public holiday": return record.sessions.length ? "Holiday work" : "Public holiday";
    case "Rest day": return record.sessions.length ? "Rest-day work" : "Rest day";
    case "Unscheduled": return record.sessions.length ? "Unscheduled work" : "No shift assigned";
    default: return record.status;
  }
}

export function buildShiftReport(engine: Engine, employeeId: number, year: number, monthIndex: number): ShiftReport {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  const records = (engine.byEmployee.get(employeeId) ?? []).filter(record => record.date.startsWith(prefix) && record.historical && record.category !== "not-employed");
  const assignments = engine.dataset.assignments.filter(item => item.employeeId === employeeId);
  const changeStarts = new Set(assignments.filter(item => item.reason === "Shift change").map(item => item.from));
  const rows: ReportRow[] = records.map((record, index) => {
    const swapOrChange = Boolean(record.overridden) || changeStarts.has(record.date);
    const marker = record.overridden ? ` · ${record.overridden.kind}` : changeStarts.has(record.date) ? " · Shift change" : "";
    const measured = record.category === "scheduled" && record.status !== "Absent" && record.status !== "Excused";
    return {
      number: index + 1,
      record,
      shiftDate: record.date,
      scheduledShift: record.shift ? shiftLabel(record.shift) : "N/A",
      clockIn: record.firstIn === null ? "—" : formatClock(record.firstIn),
      clockOut: record.hasOpenSession ? "Missing" : record.lastOut === null ? "—" : formatClock(record.lastOut),
      status: record.status,
      expectedMinutes: record.expectedMinutes,
      breakMinutes: record.breakMinutes,
      actualMinutes: record.workedMinutes,
      latenessMinutes: measured ? record.lateMinutes : 0,
      overtimeMinutes: record.overtimeMinutes,
      undertimeMinutes: record.undertimeMinutes,
      reportType: reportType(record) + marker,
      swapOrChange,
    };
  });
  const current = assignments.filter(item => item.from <= `${prefix}-31` && (item.to === null || item.to >= `${prefix}-01`));
  const shiftType = current.length ? current.map(item => shiftLabel(SHIFT_TEMPLATES[item.templateId])).join(" → ") : "No shift assigned";
  const inRange = `${prefix}-01` <= DEMO_DATE && `${prefix}-31` >= PERIOD_START;
  return {
    employeeId, year, monthIndex, rows, shiftType,
    summary: {
      lateArrivals: rows.filter(row => row.status === "Late").length,
      earlyLeaves: rows.filter(row => row.record.flags.earlyDeparture).length,
      absences: rows.filter(row => row.status === "Absent").length,
      swapsChanges: rows.filter(row => row.swapOrChange).length,
      undertimeMinutes: rows.reduce((sum, row) => sum + row.undertimeMinutes, 0),
      overtimeMinutes: rows.reduce((sum, row) => sum + row.overtimeMinutes, 0),
    },
    emptyReason: !inRange
      ? `No attendance records for ${MONTHS_LONG[monthIndex]} ${year}. Records cover ${formatDate(PERIOD_START)} to ${formatDate(DEMO_DATE)}.`
      : rows.length === 0 ? "This employee was not employed during the selected month." : null,
    coverageNote: prefix === DEMO_DATE.slice(0, 7) ? `Covers completed days to ${formatDate(YESTERDAY)}. ${formatDate(DEMO_DATE)} is still in progress and appears on the Timeline.` : null,
  };
}

const csvCell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const REPORT_COLUMNS = ["#", "Shift Date", "Scheduled Shift", "Clock In", "Clock Out", "Status", "Expected Work Hours", "Break Time", "Actual Work Hours", "Lateness", "Over Time", "Under Time", "Report Type"];

/** The row exactly as the table shows it. */
export const reportCells = (row: ReportRow) => [
  row.number, formatDate(row.shiftDate), row.scheduledShift, row.clockIn, row.clockOut, row.status,
  formatDuration(row.expectedMinutes), formatDuration(row.breakMinutes), formatDuration(row.actualMinutes),
  row.latenessMinutes ? `${row.latenessMinutes} min` : "—", row.overtimeMinutes ? formatDuration(row.overtimeMinutes) : "—",
  row.undertimeMinutes ? formatDuration(row.undertimeMinutes) : "—", row.reportType,
];

export function reportToCsv(report: ShiftReport, employee: { name: string; department: string; staffId: string }): string {
  const s = report.summary;
  const lines: Array<Array<string | number>> = [
    ["NotchHR Attendance - Employee Shift Report"],
    ["Employee", employee.name], ["Staff ID", employee.staffId], ["Department", employee.department], ["Shift Type", report.shiftType],
    ["Month", MONTHS_LONG[report.monthIndex]], ["Year", report.year],
    ["Late Arrival Count", s.lateArrivals], ["Early Leaves Count", s.earlyLeaves], ["Absences Count", s.absences],
    ["Shift Swaps / Changes", s.swapsChanges], ["Undertime Hours", formatDuration(s.undertimeMinutes)], ["Overtime Hours", formatDuration(s.overtimeMinutes)],
    [],
    REPORT_COLUMNS,
    ...report.rows.map(reportCells),
  ];
  return lines.map(line => line.map(csvCell).join(",")).join("\r\n");
}
