// An employee's history at the company, built only from recorded events. Nothing is inferred, generated or filled in.
//
// Sources:
// - Changes saved in the Admin Workspace and recorded when they were saved (employeeStore): department, team,
//   branch, division, business unit, job role, salary, employment status, cadre, employment type, name,
//   company email, staff ID and employment date. Each holds the app's date when it was saved (date only).
// - Records in the shared workforce data that the rest of the app already shows: the join date, completed
//   transfers (the Transfers page) and promotions (the Employee module's Promotions figure), and the exit date.
// No entry has a time, because no time is recorded for any of them.
import type { EmployeeChange, HistoryEntry } from "./employeeStore";
import { TRANSFERS, WORKFORCE_EVENTS, type Employee } from "./workforce";

export type HistoryChange = {
  /** Date of the change (ISO date, no time). */
  date: string;
  /** What changed, e.g. "Department", "Job Role", "Employment Status". */
  change: string;
  /** Previous value; empty when there was none (for example, added to a team). */
  from: string;
  /** New value; empty when the value was removed. */
  to: string;
  /** Salary changes: monthly gross amounts, shown masked until revealed. */
  salary?: { from: number; to: number };
  /** Extra context, e.g. the department and branch at the time of a job-role change, or a transfer reason. */
  note?: string;
  /** Where the entry comes from. */
  source: "saved" | "record";
};

const savedEntry = (item: HistoryEntry): HistoryChange => item.kind === "Salary"
  ? { date: item.date, change: "Salary", from: item.from, to: item.to, salary: { from: Number(item.from), to: Number(item.to) }, note: "Monthly gross salary", source: "saved" }
  : { date: item.date, change: item.kind, from: item.from, to: item.to, source: "saved" };

/**
 * Newest first. Same-day entries keep the order they were recorded in (newest first).
 * `masterEmployee` is the record before any session edits; `change` holds what was saved in the Admin Workspace.
 */
export function buildEmployeeHistory(masterEmployee: Employee, change: EmployeeChange | undefined): HistoryChange[] {
  const entries: HistoryChange[] = [];
  const transfers = TRANSFERS.filter(item => item.employeeId === masterEmployee.id && item.status === "Completed").sort((a, b) => a.date.localeCompare(b.date));
  const first = transfers[0]?.from ?? { role: masterEmployee.jobRole, department: masterEmployee.department, branch: masterEmployee.branch };
  entries.push({ date: masterEmployee.joinDate, change: "Joined the company", from: "", to: `${first.role} · ${first.department} · ${first.branch}`, source: "record" });

  transfers.forEach(item => {
    const parts: Array<[string, string, string]> = [
      ["Department", item.from.department, item.to.department],
      ["Branch", item.from.branch, item.to.branch],
      ["Job Role", item.from.role, item.to.role],
    ];
    parts.filter(([, from, to]) => from !== to).forEach(([what, from, to]) => {
      entries.push({ date: item.date, change: `${what} (transfer)`, from, to, ...(item.reason ? { note: `Reason: ${item.reason}` } : {}), source: "record" });
    });
  });

  WORKFORCE_EVENTS.filter(event => event.employeeId === masterEmployee.id && event.type === "Promotion").forEach(event => {
    const [from, to] = event.detail.split(" to ");
    entries.push({ date: event.date, change: "Cadre (promotion)", from: to ? from : "", to: to ?? event.detail, source: "record" });
  });

  (change?.roleChanges ?? []).forEach(item => {
    entries.push({ date: item.date, change: "Job Role", from: item.fromRole, to: item.toRole, note: `${item.department} · ${item.branch}`, source: "saved" });
  });
  (change?.history ?? []).forEach(item => entries.push(savedEntry(item)));

  if (masterEmployee.exitDate) entries.push({ date: masterEmployee.exitDate, change: "Left the company", from: "", to: masterEmployee.exitReason ?? "", source: "record" });

  return entries.map((entry, index) => ({ entry, index })).sort((a, b) => b.entry.date.localeCompare(a.entry.date) || b.index - a.index).map(item => item.entry);
}
