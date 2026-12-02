import { createContext, useContext, useEffect, useState } from "react";
import { TODAY } from "../workforce";

// ─── Attendance Module data ──────────────────────────────────────────────────
// Attendance data is kept apart from the master employee records. The initial
// state reproduces the NotchHR test-environment reference exactly: two people on
// the attendance roster, and no attendance records, devices, shift templates,
// assignments or swap/change requests.

export type AttendanceEmployee = {
  id: string;
  name: string;
  department: string;
  jobRole: string;
  branch: string;
  team: string;
  availability: "Available" | "Unavailable";
  onLeave: boolean;
};

export type AttendanceRecord = {
  id: string;
  date: string; // YYYY-MM-DD
  employeeId: string;
  timeIn: string; // HH:MM
  timeOut: string | null;
  deviceId: string | null;
};

export type Device = { id: string; name: string; serialNumber: string; location: string; createdAt: string };

export type ShiftType = "Regular" | "Call-in";
export type ShiftFor = "Employees" | "Shift Block";
export type ShiftTemplate = {
  id: string;
  name: string;
  type: ShiftType;
  shiftFor: ShiftFor;
  categoryName: string; // a shift block name, or "" when none is chosen
  start: string; // HH:MM
  end: string; // HH:MM
  createdAt: string; // YYYY-MM-DD
};

export type ShiftAssignment = { id: string; date: string; employeeId: string; templateId: string };

export type SwapRequest = {
  id: string;
  employeeId: string;
  requestType: "Change" | "Swap";
  shiftDate: string;
  requestedShift: string;
  requestedOn: string;
  status: "Pending" | "Approved" | "Declined";
};

export type GeoLocation = { address: string; radius: number; accuracy: number };
export type BranchLocation = GeoLocation & { id: string; branch: string; enabled: boolean };
export type ShiftBlock = { id: string; name: string; employeeIds: string[] };

export type AttendanceSettings = {
  managerCanAssignShift: boolean;
  timezone: string | null;
  shiftBlockNames: string[];
  shiftBlocks: ShiftBlock[];
  allowMultipleDevices: boolean;
  geofencing: boolean;
  headOffice: GeoLocation | null;
  headOfficeEnabled: boolean;
  branchLocations: BranchLocation[];
};

export type AttendanceState = {
  roster: AttendanceEmployee[];
  records: AttendanceRecord[];
  devices: Device[];
  templates: ShiftTemplate[];
  assignments: ShiftAssignment[];
  swapRequests: SwapRequest[];
  settings: AttendanceSettings;
};

export const ORGANISATION_NAME = "CRE8NG DIGITAL INNOVATION";
export const NOT_ASSIGNED = "Not Assigned";

// Reference roster from the test environment. Names and values are kept exactly as supplied.
const REFERENCE_ROSTER: AttendanceEmployee[] = [
  { id: "att-emp-1", name: "John Adebayo", department: NOT_ASSIGNED, jobRole: NOT_ASSIGNED, branch: NOT_ASSIGNED, team: NOT_ASSIGNED, availability: "Available", onLeave: false },
  { id: "att-emp-2", name: "Esther Sos", department: NOT_ASSIGNED, jobRole: NOT_ASSIGNED, branch: NOT_ASSIGNED, team: NOT_ASSIGNED, availability: "Available", onLeave: false },
];

export const INITIAL_ATTENDANCE_STATE: AttendanceState = {
  roster: REFERENCE_ROSTER,
  records: [],
  devices: [],
  templates: [],
  assignments: [],
  swapRequests: [],
  settings: {
    managerCanAssignShift: false,
    timezone: null,
    shiftBlockNames: [],
    shiftBlocks: [],
    allowMultipleDevices: false,
    geofencing: false,
    headOffice: null,
    headOfficeEnabled: false,
    branchLocations: [],
  },
};

const STORAGE_KEY = "notchhr-attendance-prototype-v1";

function loadState(): AttendanceState {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_ATTENDANCE_STATE;
    const parsed = JSON.parse(saved) as Partial<AttendanceState>;
    return {
      ...INITIAL_ATTENDANCE_STATE,
      ...parsed,
      settings: { ...INITIAL_ATTENDANCE_STATE.settings, ...parsed.settings },
    };
  } catch {
    return INITIAL_ATTENDANCE_STATE;
  }
}

export function useAttendanceState() {
  const [state, setState] = useState<AttendanceState>(loadState);
  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);
  const update = <K extends keyof AttendanceState>(key: K, value: AttendanceState[K] | ((current: AttendanceState[K]) => AttendanceState[K])) =>
    setState(current => ({ ...current, [key]: typeof value === "function" ? (value as (c: AttendanceState[K]) => AttendanceState[K])(current[key]) : value }));
  const updateSettings = (patch: Partial<AttendanceSettings>) =>
    setState(current => ({ ...current, settings: { ...current.settings, ...patch } }));
  return { state, update, updateSettings };
}

export type AttendanceStore = ReturnType<typeof useAttendanceState>;
export const AttendanceContext = createContext<AttendanceStore | null>(null);
export function useAttendance() {
  const store = useContext(AttendanceContext);
  if (!store) throw new Error("useAttendance must be used inside the Attendance Module");
  return store;
}

// ─── Dates and times ─────────────────────────────────────────────────────────
export const ATTENDANCE_TODAY = TODAY;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTHS_SHORT = MONTHS.map(month => month.slice(0, 3));
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const todayParts = () => {
  const [year, month] = ATTENDANCE_TODAY.split("-").map(Number);
  return { year, monthIndex: month - 1 };
};
export const yearOptions = () => {
  const { year } = todayParts();
  return [year - 2, year - 1, year];
};
export const pad = (value: number) => String(value).padStart(2, "0");
export const isoDay = (year: number, monthIndex: number, day: number) => `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
export const daysInMonth = (year: number, monthIndex: number) => new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
export const localIsoToday = () => {
  const now = new Date();
  return isoDay(now.getFullYear(), now.getMonth(), now.getDate());
};
export const formatDay = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS_SHORT[month - 1]} ${day}, ${year}`;
};
export const formatWeekday = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()].slice(0, 3);
};
export const minutesOf = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};
export const formatTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${((hours + 11) % 12) + 1}:${pad(minutes)} ${suffix}`;
};
export const isOvernight = (template: Pick<ShiftTemplate, "start" | "end">) => minutesOf(template.end) <= minutesOf(template.start);
export const shiftLength = (template: Pick<ShiftTemplate, "start" | "end">) =>
  (minutesOf(template.end) - minutesOf(template.start) + (isOvernight(template) ? 24 * 60 : 0)) / 60;
export const workedHours = (record: AttendanceRecord) => {
  if (!record.timeOut) return 0;
  const diff = minutesOf(record.timeOut) - minutesOf(record.timeIn);
  return (diff < 0 ? diff + 24 * 60 : diff) / 60;
};
export const formatHours = (hours: number) => {
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  return `${whole}h ${pad(minutes)}m`;
};
export const round1 = (value: number) => Math.round(value * 10) / 10;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// ─── Derived figures ─────────────────────────────────────────────────────────
// Dashboard counts. "Available" means clocked in today; "Absent" is everyone else
// who is not on leave. This is why the dashboard can show 0 available while the
// Employee Attendance Rate table lists each person's own Availability status.
export function dashboardCounts(state: AttendanceState) {
  const total = state.roster.length;
  const onLeave = state.roster.filter(employee => employee.onLeave).length;
  const clockedIn = new Set(state.records.filter(record => record.date === ATTENDANCE_TODAY).map(record => record.employeeId));
  const available = state.roster.filter(employee => !employee.onLeave && clockedIn.has(employee.id)).length;
  return { total, onLeave, available, absent: Math.max(0, total - onLeave - available) };
}

export type PeriodAnalytics = { attendance: number; manHours: number; hoursPerDay: number; latenessHours: number };

// Attendance analytics for every record whose date starts with the given prefix ("2026" or "2026-11").
export function periodAnalytics(state: AttendanceState, prefix: string): PeriodAnalytics {
  const records = state.records.filter(record => record.date.startsWith(prefix));
  const scheduled = state.assignments.filter(assignment => assignment.date.startsWith(prefix));
  const templates = new Map(state.templates.map(template => [template.id, template]));
  const attended = scheduled.filter(assignment => records.some(record => record.employeeId === assignment.employeeId && record.date === assignment.date));
  const manHours = records.reduce((sum, record) => sum + workedHours(record), 0);
  const days = new Set(records.map(record => record.date)).size;
  const lateness = records.flatMap(record => {
    const assignment = scheduled.find(item => item.employeeId === record.employeeId && item.date === record.date);
    const template = assignment && templates.get(assignment.templateId);
    if (!template) return [];
    const late = minutesOf(record.timeIn) - minutesOf(template.start);
    return late > 0 ? [late / 60] : [];
  });
  return {
    attendance: scheduled.length ? Math.round((attended.length / scheduled.length) * 100) : 0,
    manHours: round1(manHours),
    hoursPerDay: days ? round1(manHours / days) : 0,
    latenessHours: lateness.length ? round1(lateness.reduce((a, b) => a + b, 0) / lateness.length) : 0,
  };
}

// Next scheduled shift for an employee, on or after today.
export function nextShift(state: AttendanceState, employeeId: string) {
  const assignment = state.assignments
    .filter(item => item.employeeId === employeeId && item.date >= ATTENDANCE_TODAY)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const template = assignment && state.templates.find(item => item.id === assignment.templateId);
  return assignment && template ? { assignment, template } : null;
}
