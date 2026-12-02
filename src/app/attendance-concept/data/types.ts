// ─── Attendance Concept Prototype: data types ────────────────────────────────
// Everything in this folder is a frontend-only presentation prototype. The
// workforce comes from the read-only master data (workforce.ts); shift
// assignments, sessions, swaps and corrections are SIMULATED records.

export type ShiftTemplateId = "day8" | "day9" | "early" | "night" | "rota";

/** Times are minutes from midnight of the shift date. An overnight end is > 1440. */
export type ShiftTemplate = {
  id: ShiftTemplateId;
  name: string;
  code: string; // short label for grids, e.g. "D8"
  start: number;
  end: number;
  breakMinutes: number; // unpaid
  /** Working weekdays (0 = Sunday). Null for a rota. */
  days: number[] | null;
  /** 4 days on, 2 days off, counted from this anchor date plus the assignment's offset. */
  rota?: { on: number; off: number; anchor: string };
  description: string;
};

export type ShiftAssignment = {
  id: string;
  employeeId: number;
  templateId: ShiftTemplateId;
  from: string; // inclusive ISO date
  to: string | null; // inclusive, null = open-ended
  rotaOffset: number; // only used by the rota
  reason: "Initial assignment" | "Shift change";
};

/** A one-day change to the schedule: a swap with a colleague or an ad-hoc change. */
export type ShiftOverride = {
  id: string;
  employeeId: number;
  date: string;
  templateId: ShiftTemplateId | null; // null = day off
  kind: "Swap" | "Change";
  note: string;
};

export type SessionSource = "Web" | "Mobile app" | "Biometric terminal";

/** One clock-in / clock-out pair. Minutes are relative to midnight of `workDate`. */
export type Session = {
  id: string;
  employeeId: number;
  workDate: string;
  inAt: number;
  outAt: number | null; // null = still open
  source: SessionSource;
  simulatedCorrection?: boolean; // added by a prototype correction
};

export type BehaviourKind = "Steady" | "Often late" | "Leaves early" | "Works long hours" | "Forgets to clock out" | "Irregular";

export type BehaviourProfile = {
  kind: BehaviourKind;
  absentRate: number;
  lateRate: number;
  earlyRate: number;
  overtimeRate: number;
  forgetRate: number;
  workThroughBreakRate: number;
  restDayWorkRate: number;
};

export type DayCategory = "not-employed" | "unscheduled" | "holiday" | "rest" | "leave" | "scheduled";

export type DayStatus =
  | "Not employed"
  | "Unscheduled"
  | "Public holiday"
  | "Rest day"
  | "On leave"
  | "Excused"
  | "On time"
  | "Late"
  | "Absent"
  | "Not yet due"
  | "Not clocked in";

export type DayFlags = {
  late: boolean;
  earlyDeparture: boolean;
  missingClockOut: boolean;
  overtime: boolean;
  undertime: boolean;
  unscheduledWork: boolean;
  holidayWork: boolean;
  restDayWork: boolean;
};

/** One employee on one date, fully classified. Every screen reads these. */
export type DayRecord = {
  key: string; // `${employeeId}|${date}`
  employeeId: number;
  date: string;
  category: DayCategory;
  status: DayStatus;
  historical: boolean; // before the demonstration date
  isToday: boolean;
  /** Counts towards Expected (historical, scheduled, not leave/holiday/rest/excused). */
  expected: boolean;
  /** True once the day can no longer change (historical, or today after shift end with no open session). */
  final: boolean;
  shift: ShiftTemplate | null; // the shift for a scheduled or leave day; null on rest days, holidays and when unscheduled
  overridden: ShiftOverride | null;
  scheduledStart: number | null;
  scheduledEnd: number | null;
  expectedMinutes: number; // scheduled net minutes, 0 when no shift applies
  sessions: Session[];
  firstIn: number | null;
  lastOut: number | null; // last clock-out of the final session, null when it is open
  workedMinutes: number; // completed sessions only
  breakMinutes: number; // gaps between consecutive sessions
  hasOpenSession: boolean;
  lateMinutes: number;
  earlyMinutes: number;
  overtimeMinutes: number;
  undertimeMinutes: number;
  extraWorkMinutes: number; // work on holiday, rest day or while unscheduled
  flags: DayFlags;
  leaveType: string | null;
  holidayName: string | null;
  corrected: boolean; // a prototype correction touched this day
};

export type Thresholds = {
  graceMinutes: number;
  earlyDepartureMinutes: number;
  overtimeMinutes: number;
  undertimeMinutes: number;
  missingClockOutHours: number;
};

export type ExceptionType =
  | "Absence"
  | "Late arrival"
  | "Early departure"
  | "Missing clock-out"
  | "Overtime"
  | "Undertime"
  | "Unscheduled work"
  | "Shift conflict";

export type Severity = "High" | "Medium" | "Low";

export type AttendanceException = {
  key: string; // `${type}|${employeeId}|${date}`
  type: ExceptionType;
  severity: Severity;
  employeeId: number;
  date: string;
  minutes: number; // the size of the difference, where one applies
  detail: string;
  acknowledged: boolean;
};

export type CorrectionKind =
  | "Add missing clock-out"
  | "Adjust clock-in"
  | "Adjust clock-out"
  | "Add attendance session"
  | "Excuse absence"
  | "Acknowledge exception"
  | "Shift planner change";

export type Correction = {
  id: string;
  batchId: string;
  seq: number;
  kind: CorrectionKind;
  employeeId: number;
  date: string;
  sessionId?: string;
  before?: number | null;
  after?: number | null;
  session?: Session; // for "Add attendance session"
  exceptionKey?: string; // for "Acknowledge exception"
  plannerBefore?: ShiftTemplateId | "off" | null; // null = no planner change before
  plannerAfter?: ShiftTemplateId | "off" | null;
  reason: string;
};

/** Future planned shifts keyed by `${employeeId}|${date}`; "off" = day off. */
export type PlannerChanges = Record<string, ShiftTemplateId | "off">;

export type ConceptEmployee = {
  id: number;
  name: string;
  firstName: string;
  lastName: string;
  staffId: string;
  avatar: string;
  department: string;
  branch: string;
  team: string;
  jobRole: string;
  category: "Fulltime" | "Outsourced";
  workArrangement: string;
  joinDate: string;
  exitDate: string | null;
  inactiveSince: string | null;
};

export type ConceptDataset = {
  employees: ConceptEmployee[];
  assignments: ShiftAssignment[];
  overrides: ShiftOverride[];
  sessions: Session[];
  behaviour: Record<number, BehaviourProfile>;
  leave: Array<{ employeeId: number; start: string; end: string; type: string }>;
  holidays: Array<{ date: string; name: string }>;
};
