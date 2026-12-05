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
