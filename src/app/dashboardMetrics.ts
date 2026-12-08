// Figures for the main Dashboard, all derived from the shared workforce records.
import { C } from "./tokens";
import {
  ALL_EMPLOYEES, COURSES, EMPLOYEES, GOALS, LEAVE_RECORDS, PENDING_APPROVALS, TODAY,
  addDays, attendanceBetween, earlier, employeeById, employeesOnLeave, formatDate, fullName, headcountOn, joinedBetween,
  leaveOn, leftBetween, monthEnd, monthStart, payrollFor, statusOn, surveyResult, type ApprovalType, type Employee,
} from "./workforce";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const CURRENT_YEAR = Number(TODAY.slice(0, 4));
export const CURRENT_MONTH = Number(TODAY.slice(5, 7)) - 1;
export const isFutureMonth = (year: number, month: number) => year > CURRENT_YEAR || (year === CURRENT_YEAR && month > CURRENT_MONTH);

export type PeriodView = "monthly" | "yearly";
export type DashboardPeriod = { view: PeriodView; year: number; month: number; from: string; to: string; label: string };
export function dashboardPeriod(view: PeriodView, month: number, year: number): DashboardPeriod {
  const lastMonth = isFutureMonth(year, month) ? CURRENT_MONTH : month;
  const from = view === "monthly" ? monthStart(year, lastMonth) : monthStart(year, 0);
  const to = earlier(view === "monthly" ? monthEnd(year, lastMonth) : monthEnd(year, 11), TODAY);
  return { view, year, month: lastMonth, from, to, label: view === "monthly" ? `${MONTHS[lastMonth]} ${year}` : `${year}` };
}

export const formatNaira = (amount: number) => `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const signed = (value: number, suffix = "") => `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value)}${suffix}`;
const changePercent = (current: number, previous: number) => (previous ? Math.round(((current - previous) / previous) * 1000) / 10 : 0);

/** Whole percentages that always add up to 100. */
export function percentages(values: readonly number[]): number[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (!total) return values.map(() => 0);
  const exact = values.map(value => (value / total) * 100);
  const result = exact.map(Math.floor);
  const order = exact.map((value, index) => ({ index, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest);
  const missing = 100 - result.reduce((sum, value) => sum + value, 0);
  order.slice(0, missing).forEach(({ index }) => { result[index] += 1; });
  return result;
}
export type Slice = { name: string; value: number; percent: number; color: string };
const slices = (entries: ReadonlyArray<readonly [string, number, string]>): Slice[] => {
  const shares = percentages(entries.map(([, value]) => value));
  return entries.map(([name, value, color], index) => ({ name, value, percent: shares[index], color }));
};
const PALETTE = [C.purple, C.magenta, C.purple300, C.tertiary400, C.tertiary, C.purple200, C.magenta200, C.tertiary200];

// ─── KPI cards: current month against the month before ────────────────────────
const LAST_12 = Array.from({ length: 12 }, (_, index) => {
  const serial = CURRENT_YEAR * 12 + CURRENT_MONTH - 11 + index;
  const year = Math.floor(serial / 12), month = serial % 12;
  return { label: `${MONTHS[month]} '${String(year).slice(-2)}`, from: monthStart(year, month), to: earlier(monthEnd(year, month), TODAY) };
});
export const SPARK_LABELS = LAST_12.map(month => month.label);
const monthly = (count: (month: (typeof LAST_12)[number]) => number) => LAST_12.map(count);
const delta = (series: number[], back = 1) => series[11] - series[11 - back];
/** Who was Active on a date. Pass the session-aware `statusWithChanges` from employeeStore for live figures. */
export type StatusOnDate = (employee: Employee, date: string) => "Active" | "Inactive";
/**
 * The five Dashboard KPIs, counted from the employee records passed in (current and former).
 * Total Employees = everyone on record (still employed, active or inactive); Active Employees =
 * those whose status on that date is Active; people who have left are in neither.
 */
export function dashboardKpis(people: readonly Employee[] = ALL_EMPLOYEES, status: StatusOnDate = statusOn) {
const headcount = monthly(month => headcountOn(month.to, people).length);
const active = monthly(month => headcountOn(month.to, people).filter(employee => status(employee, month.to) === "Active").length);
const departments = monthly(month => new Set(headcountOn(month.to, people).map(employee => employee.department).filter(Boolean)).size);
const hires = monthly(month => people.filter(employee => joinedBetween(employee, month.from, month.to)).length);
const exits = monthly(month => people.filter(employee => leftBetween(employee, month.from, month.to)).length);
return [
  { label: "Total Employees", value: headcount[11], trend: signed(changePercent(headcount[11], headcount[10]), "%"), compare: "vs last month", good: delta(headcount) >= 0, spark: headcount, unit: "employees" },
  { label: "Active Employees", value: active[11], trend: signed(changePercent(active[11], active[10]), "%"), compare: "vs last month", good: delta(active) >= 0, spark: active, unit: "active" },
  { label: "Total Departments", value: departments[11], trend: delta(departments, 3) ? signed(delta(departments, 3)) : "No change", compare: "this quarter", good: true, spark: departments, unit: "departments" },
  { label: "New Hires", value: hires[11], trend: signed(delta(hires)) || "0", compare: "vs last month", good: delta(hires) >= 0, spark: hires, unit: "new hires" },
  { label: "Exits", value: exits[11], trend: signed(delta(exits)) || "0", compare: "vs last month", good: delta(exits) <= 0, spark: exits, unit: "exits" },
];
}

// ─── Workforce cards ──────────────────────────────────────────────────────────
export function growthData(period: DashboardPeriod) {
  const months = period.view === "monthly"
    ? Array.from({ length: 6 }, (_, index) => period.year * 12 + period.month - 5 + index)
    : Array.from({ length: 12 }, (_, index) => period.year * 12 + index);
  return months.filter(serial => !isFutureMonth(Math.floor(serial / 12), serial % 12)).map(serial => {
    const year = Math.floor(serial / 12), month = serial % 12;
    return { month: `${MONTHS[month]} ${String(year).slice(-2)}`, employees: headcountOn(earlier(monthEnd(year, month), TODAY)).length };
  });
}

const countBy = (people: readonly Employee[], valueOf: (employee: Employee) => string) => {
  const counts = new Map<string, number>();
  people.forEach(employee => counts.set(valueOf(employee), (counts.get(valueOf(employee)) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
};
export function departmentData(period: DashboardPeriod, records: readonly Employee[] = ALL_EMPLOYEES) {
  const people = headcountOn(period.to, records);
  const all = countBy(people, employee => employee.department);
  const rest = all.slice(5);
  return {
    total: people.length, departments: all.length, others: rest,
    slices: slices([
      ...all.slice(0, 5).map(([name, value], index) => [name, value, PALETTE[index]] as const),
      [`${rest.length} others`, rest.reduce((sum, [, value]) => sum + value, 0), PALETTE[5]],
    ]),
  };
}

export type DemographicKey = "gender" | "age" | "location" | "employment";
const AGE_BANDS = ["18–25", "26–35", "36–45", "46+"];
const ageBand = (employee: Employee, date: string) => {
  const age = Number(date.slice(0, 4)) - Number(employee.dateOfBirth.slice(0, 4)) - (date.slice(5) < employee.dateOfBirth.slice(5) ? 1 : 0);
  return AGE_BANDS[age <= 25 ? 0 : age <= 35 ? 1 : age <= 45 ? 2 : 3];
};
export function demographicData(period: DashboardPeriod, key: DemographicKey, records: readonly Employee[] = ALL_EMPLOYEES) {
  const people = headcountOn(period.to, records);
  const entries = key === "gender" ? countBy(people, employee => employee.gender)
    : key === "location" ? countBy(people, employee => employee.branch)
      : key === "employment" ? countBy(people, employee => employee.category)
        : AGE_BANDS.map(band => [band, people.filter(employee => ageBand(employee, period.to) === band).length] as [string, number]);
  return {
    total: people.length,
    departments: new Set(people.map(employee => employee.department)).size,
    locations: new Set(people.map(employee => employee.branch)).size,
    slices: slices(entries.map(([name, value], index) => [name, value, key === "gender" ? [C.purple, C.magenta][index] : PALETTE[index]] as const)),
  };
}

export function attendanceData(period: DashboardPeriod) {
  const summary = attendanceBetween(period.from, period.to);
  const attended = summary.expected - summary.absent;
  const lateArrivals = summary.late + summary.veryLate;
  const parts = slices([["Present", summary.present, "#22c55e"], ["Late", summary.late, "#f59e0b"], ["Very Late", summary.veryLate, "#d97706"], ["Absent", summary.absent, "#ef4444"]]);
  return {
    slices: parts, expected: summary.expected,
    metrics: [
      { label: "Total Man Hours", value: `${Math.round(summary.hours).toLocaleString()} hrs` },
      { label: "Average Hours Per Day", value: attended ? `${(summary.hours / attended).toFixed(1)} hrs` : "0 hrs" },
      { label: "Average Lateness", value: lateArrivals ? `${Math.round(summary.lateMinutes / lateArrivals)} mins` : "0 mins" },
      { label: period.view === "monthly" ? "Staff Late This Month" : "Staff Late This Year", value: summary.staffLate.toLocaleString() },
    ],
  };
}

export function leaveData(period: DashboardPeriod) {
  const current = period.to === TODAY;
  const requested = LEAVE_RECORDS.filter(record => record.requestedOn <= period.to);
  const approved = requested.filter(record => record.status === "Approved");
  return slices([
    ["Leave Taken", approved.filter(record => record.end >= period.from && record.end < period.to).length, C.purpleAccent],
    ["On Leave", employeesOnLeave(period.to).length, C.magenta],
    // Only open requests are still pending, so past periods show none.
    ["Pending Request", current ? requested.filter(record => record.status === "Pending").length : 0, C.purple300],
    ["Upcoming Leave", approved.filter(record => record.start > period.to).length, C.tertiary300],
  ]);
}
export const CURRENTLY_ON_LEAVE = employeesOnLeave(TODAY)
  .map(employee => ({ employee, leave: leaveOn(employee, TODAY)! }))
  .sort((a, b) => a.leave.end.localeCompare(b.leave.end));

// ─── Payroll ──────────────────────────────────────────────────────────────────
const monthsOf = (year: number, count: number) => Array.from({ length: count }, (_, month) => payrollFor(year, month));
const sumOf = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0);
export function payrollData(period: DashboardPeriod) {
  const nextMonth = (period.view === "monthly" ? period.month : period.year === CURRENT_YEAR ? CURRENT_MONTH : 11) + 1;
  const upcoming = `${MONTHS[nextMonth % 12]} ${period.year + Math.floor(nextMonth / 12)}`;
  if (period.view === "monthly") {
    const now = payrollFor(period.year, period.month);
    const hasPrevious = period.year > 2024 || period.month > 0;
    const before = hasPrevious ? payrollFor(period.month ? period.year : period.year - 1, (period.month + 11) % 12) : null;
    return { total: now.total, trend: before ? changePercent(now.total, before.total) : null, note: "vs last month", paid: now.paid, payees: now.payees, failed: now.failed, upcoming, runs: now.runs };
  }
  const count = period.year === CURRENT_YEAR ? CURRENT_MONTH + 1 : 12;
  const now = monthsOf(period.year, count);
  const before = period.year > 2024 ? monthsOf(period.year - 1, count) : null;
  const latest = now[now.length - 1];
  return {
    total: sumOf(now.map(month => month.total)), trend: before ? changePercent(sumOf(now.map(month => month.total)), sumOf(before.map(month => month.total))) : null,
    note: "vs same months last year", paid: latest.paid, payees: latest.payees, failed: sumOf(now.map(month => month.failed)), upcoming, runs: sumOf(now.map(month => month.runs)),
  };
}
// The wallet holds the next payroll plus a 25% reserve.
export const WALLET_BALANCE = Math.ceil(payrollFor(CURRENT_YEAR, CURRENT_MONTH).total * 1.25 / 1_000_000) * 1_000_000;

// ─── Approvals, performance, learning and engagement ──────────────────────────
export const APPROVAL_GROUPS = (["Leave Requests", "Transfer Requests", "Promotion Requests", "Payroll Changes", "Exit Requests", "Requisitions"] as ApprovalType[])
  .map(type => ({ type, count: PENDING_APPROVALS.filter(record => record.type === type).length }));
export const APPROVAL_TOTAL = PENDING_APPROVALS.length;

const goalsWith = (status: (typeof GOALS)[number]["status"]) => GOALS.filter(goal => goal.status === status).length;
export const PERFORMANCE = {
  stage: "Q4 2026 review cycle", due: "Dec 15, 2026",
  total: GOALS.length, onTrack: goalsWith("On Track"), behind: goalsWith("Behind"), done: goalsWith("Done"),
  departments: ["Engineering", "Operations", "Sales"].map((name, index) => {
    const goals = GOALS.filter(goal => goal.department === name);
    return { label: name, pct: Math.round(sumOf(goals.map(goal => goal.progress)) / goals.length), color: [C.purple, C.magenta, C.purple300][index] };
  }),
};
export const LEARNING = COURSES.map(course => {
  const progress = Math.round((course.completed / course.enrolled) * 100);
  return { ...course, progress, status: progress === 100 ? "Completed" : "In Progress" };
});
const survey = surveyResult("2026-Q4", TODAY);
const previousSurvey = surveyResult("2026-Q3", "2026-08-31");
export const ENPS = {
  ...survey, change: survey.score - previousSurvey.score,
  category: survey.score >= 50 ? "Excellent" : survey.score >= 20 ? "Favourable" : survey.score >= 0 ? "Good" : "Needs attention",
};

export const DIRECTORY_PREVIEW = [...EMPLOYEES].sort((a, b) => b.joinDate.localeCompare(a.joinDate)).slice(0, 6);
const pendingLeave = PENDING_APPROVALS.filter(record => record.type === "Leave Requests").length;
const newestOnboarded = [...EMPLOYEES].filter(employee => employee.onboardingCompletedOn <= TODAY).sort((a, b) => b.onboardingCompletedOn.localeCompare(a.onboardingCompletedOn))[0];
export const NOTIFICATION_TEXT = {
  leave: `${pendingLeave} leave requests are awaiting your approval.`,
  payroll: `December payroll closes on ${formatDate("2026-12-18")}. ${payrollFor(CURRENT_YEAR, CURRENT_MONTH).payees} employees are on payroll.`,
  onboarded: `${fullName(newestOnboarded)} completed onboarding on ${formatDate(newestOnboarded.onboardingCompletedOn)}.`,
  expense: `${fullName(employeeById(5)!)} submitted an expense claim of ₦45,000.00 for review.`,
  maintenance: `Planned downtime on ${formatDate(addDays(TODAY, 4))}, 1:00–3:00 AM WAT. Save your work beforehand.`,
};
