// An employee's history at the company, built only from recorded events: the join date,
// completed transfers, promotions, and the job-role, department, team and salary changes
// saved in the Admin Workspace. Nothing is inferred or filled in.
import type { EmployeeChange } from "./employeeStore";
import { TRANSFERS, WORKFORCE_EVENTS, type Employee } from "./workforce";

export type HistoryCategory = "Job Roles" | "Departments" | "Teams" | "Salary" | "Promotions" | "Transfers";
export const HISTORY_CATEGORIES: readonly HistoryCategory[] = ["Job Roles", "Departments", "Teams", "Salary", "Promotions", "Transfers"];

export type HistoryEvent = {
  /** Effective date (ISO). */
  date: string;
  title: string;
  /** Plain-text detail lines. */
  details: string[];
  /** Salary amounts, shown masked until revealed. */
  salary?: { from: number; to: number };
  categories: HistoryCategory[];
};

const joinedOrLeft = (from: string, to: string, noun: string) =>
  from && to ? `Moved from ${from} to ${to}` : to ? `Added to ${to}` : `Removed from ${from}${noun ? ` ${noun}` : ""}`;

/** Newest first. `masterEmployee` is the record before any session edits. */
export function buildEmployeeHistory(masterEmployee: Employee, change: EmployeeChange | undefined): HistoryEvent[] {
  const transfers = TRANSFERS.filter(item => item.employeeId === masterEmployee.id && item.status === "Completed").sort((a, b) => a.date.localeCompare(b.date));
  const first = transfers[0]?.from ?? { role: masterEmployee.jobRole, department: masterEmployee.department, branch: masterEmployee.branch };
  const events: HistoryEvent[] = [{
    date: masterEmployee.joinDate,
    title: "Joined the company",
    details: [`${first.role} · ${first.department} · ${first.branch}`],
    categories: ["Job Roles", "Departments"],
  }];

  transfers.forEach(item => {
    const departmentChanged = item.from.department !== item.to.department;
    const branchChanged = item.from.branch !== item.to.branch;
    const roleChanged = item.from.role !== item.to.role;
    events.push({
      date: item.date,
      title: "Transfer completed",
      details: [
        ...(departmentChanged ? [`Department: ${item.from.department} to ${item.to.department}`] : []),
        ...(branchChanged ? [`Branch: ${item.from.branch} to ${item.to.branch}`] : []),
        ...(roleChanged ? [`Job role: ${item.from.role} to ${item.to.role}`] : []),
        ...(item.reason ? [`Reason: ${item.reason}`] : []),
      ],
      categories: ["Transfers", ...(departmentChanged ? ["Departments" as const] : []), ...(roleChanged ? ["Job Roles" as const] : [])],
    });
  });

  WORKFORCE_EVENTS.filter(event => event.employeeId === masterEmployee.id && event.type === "Promotion").forEach(event => {
    events.push({ date: event.date, title: "Promoted", details: [`Cadre: ${event.detail}`], categories: ["Promotions"] });
  });

  (change?.roleChanges ?? []).forEach(item => {
    events.push({ date: item.date, title: "Job role changed", details: [`${item.fromRole} to ${item.toRole}`, `${item.department} · ${item.branch}`], categories: ["Job Roles"] });
  });

  (change?.history ?? []).forEach(item => {
    if (item.kind === "Salary") {
      events.push({ date: item.date, title: "Salary changed", details: ["Monthly gross salary"], salary: { from: Number(item.from), to: Number(item.to) }, categories: ["Salary"] });
    } else {
      const category = item.kind === "Department" ? "Departments" : "Teams";
      events.push({ date: item.date, title: `${item.kind} changed`, details: [joinedOrLeft(item.from, item.to, item.kind.toLowerCase())], categories: [category] });
    }
  });

  if (masterEmployee.exitDate) events.push({ date: masterEmployee.exitDate, title: "Left the company", details: masterEmployee.exitReason ? [masterEmployee.exitReason] : [], categories: [] });

  // Stable newest-first order: later dates first; same-day events keep the order they were recorded in, newest first.
  return events.map((event, index) => ({ event, index })).sort((a, b) => b.event.date.localeCompare(a.event.date) || b.index - a.index).map(item => item.event);
}

// ─── Employee History list (profile) ──────────────────────────────────────────
// One list of job-role and salary progression, oldest first. The first eight entries are SAMPLE entries for
// demonstration: generated from the employee's own record (join date, current job role, current salary) so they
// end at where the employee is today, but they are not recorded events. Job-role and salary changes actually
// saved in the Admin Workspace are added after them. buildEmployeeHistory above is unchanged and still holds
// every recorded event (transfers, departments, teams).

export type ProgressionEntry = {
  /** ISO date and time (local, no time zone). */
  dateTime: string;
  /** False when the record holds only a date: the entry then shows the date alone, with no time. */
  hasTime: boolean;
  jobRole: string;
  /** Annual salary in naira, or null when the employee is not on company payroll (outsourced). */
  annualSalary: number | null;
  sample: boolean;
};

const LEADERSHIP = /\b(Head|Director|Chief|Manager|Lead|Officer of|President|Controller)\b/;
/** Three job roles ending at the current one. */
function roleLadder(role: string, department: string): [string, string, string] {
  if (role.startsWith("Senior ")) { const base = role.slice(7); return [`Junior ${base}`, base, role]; }
  if (role.startsWith("Junior ")) { const base = role.slice(7); return [`Graduate Trainee, ${department}`, `Trainee ${base}`, role]; }
  if (role.startsWith("Trainee ") || role.startsWith("Graduate Trainee")) return [`Intern, ${department}`, `Graduate Intern, ${department}`, role];
  if (LEADERSHIP.test(role)) return [`Senior ${department} Officer`, `Deputy ${role}`, role];
  return [`Graduate Trainee, ${department}`, `Junior ${role}`, role];
}

const addDaysIso = (iso: string, days: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
const daysApart = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
/** Moves weekend dates to the following Monday. */
const weekday = (iso: string) => { const day = new Date(`${iso}T00:00:00Z`).getUTCDay(); return day === 6 ? addDaysIso(iso, 2) : day === 0 ? addDaysIso(iso, 1) : iso; };

export function buildProgressionHistory(masterEmployee: Employee, change: EmployeeChange | undefined, today: string): ProgressionEntry[] {
  const [first, middle, current] = roleLadder(masterEmployee.jobRole, masterEmployee.department);
  // Entry i: [job role, salary growth from the previous entry]. Appointment, salary adjustment, promotion,
  // salary adjustments, promotion to the current role, salary adjustments.
  const plan: Array<[string, number]> = [[first, 1], [first, 1.1], [middle, 1.25], [middle, 1.08], [middle, 1.06], [current, 1.22], [current, 1.07], [current, 1.05]];
  const finalSalary = masterEmployee.annualPay > 0 ? masterEmployee.annualPay : null;
  const growth = plan.slice(1).reduce((product, [, factor]) => product * factor, 1);
  const span = Math.max(daysApart(masterEmployee.joinDate, today) - 14, plan.length * 7);
  let salary = finalSalary === null ? null : finalSalary / growth;
  const entries: ProgressionEntry[] = plan.map(([jobRole, factor], index) => {
    if (salary !== null && index > 0) salary *= factor;
    const date = index === 0 ? masterEmployee.joinDate : weekday(addDaysIso(masterEmployee.joinDate, Math.round((span * index) / (plan.length - 1))));
    const minutes = 9 * 60 + ((masterEmployee.id * 37 + index * 113) % (8 * 60)); // between 09:00 and 16:59
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}:00`;
    const amount = salary === null ? null : index === plan.length - 1 ? finalSalary : Math.round(salary / 1000) * 1000;
    return { dateTime: `${date}T${time}`, jobRole, annualSalary: amount, sample: true, hasTime: true };
  });

  // Recorded changes saved in the Admin Workspace, in the order they were saved.
  let role = masterEmployee.jobRole;
  let annual = finalSalary;
  const recorded: Array<{ date: string; order: number; apply: () => void }> = [
    ...(change?.roleChanges ?? []).map((item, order) => ({ date: item.date, order, apply: () => { role = item.toRole; } })),
    ...(change?.history ?? []).filter(item => item.kind === "Salary").map((item, order) => ({ date: item.date, order: 1000 + order, apply: () => { annual = Number(item.to) * 12; } })),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
  recorded.forEach(item => {
    item.apply();
    // Recorded changes store a date only; no time is added to them.
    entries.push({ dateTime: item.date.length > 10 ? item.date : `${item.date}T00:00:00`, hasTime: item.date.length > 10, jobRole: role, annualSalary: annual, sample: false });
  });
  return entries;
}
