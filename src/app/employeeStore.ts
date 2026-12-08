// Session changes made to employee records in the Admin Workspace (status, job role and other
// edits from Manage Employees). The master workforce data stays read-only; these changes are
// layered on top so every page shows the same, current record. Stored in this browser session,
// like the other Admin Workspace structure data.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { ALL_EMPLOYEES, EMPLOYEES, TODAY, statusOn, type Employee } from "./workforce";
import type { SalarySetup } from "./salarySetup";

export type EmployeeStatus = Employee["status"];
/** A job-role change made in Manage Employees. */
export type RoleChange = { date: string; fromRole: string; toRole: string; department: string; branch: string };
/** A department, team or salary change made in the Admin Workspace. Empty `from`/`to` = joined/left. */
export type HistoryEntry = { date: string; kind: "Department" | "Team" | "Salary"; from: string; to: string };
/** The employee's salary set up in Setup Salary (monthly amounts). */
export type SavedSalary = { basic: number; housing: number; transport: number; other: number; deductions: number; frequency: string; method: string; bank: string; accountNumber: string; setup?: SalarySetup };
export type EmployeeChange = {
  status?: EmployeeStatus;
  jobRole?: string;
  roleChanges?: RoleChange[];
  /** Other fields edited in Manage Employees, keyed by form field name. */
  details?: Record<string, string>;
  history?: HistoryEntry[];
  salary?: SavedSalary;
};

const STORAGE_KEY = "notchhr-employee-changes-v1";
const listeners = new Set<() => void>();

function load(): Record<number, EmployeeChange> {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
let changes: Record<number, EmployeeChange> = typeof sessionStorage === "undefined" ? {} : load();
let effectiveCache: Employee[] | null = null;
let allRecordsCache: Employee[] | null = null;

function commit(next: Record<number, EmployeeChange>) {
  changes = next;
  effectiveCache = null;
  allRecordsCache = null;
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(changes)); } catch { /* storage unavailable: changes last for this visit */ }
  listeners.forEach(listener => listener());
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
const snapshot = () => changes;

/** The employee record with any session changes applied. */
export function withChanges(employee: Employee, change: EmployeeChange | undefined = changes[employee.id]): Employee {
  if (!change) return employee;
  const details = change.details ?? {};
  return {
    ...employee,
    ...(change.status ? { status: change.status } : {}),
    ...(change.jobRole ? { jobRole: change.jobRole } : {}),
    ...(details.branchName ? { branch: details.branchName } : {}),
    ...(details.divisionName ? { division: details.divisionName } : {}),
    ...(details.businessUnitName ? { businessUnit: details.businessUnitName } : {}),
    // Set from the department and team records, so an empty value means the employee has none.
    ...("departmentName" in details ? { department: details.departmentName } : {}),
    ...("teamName" in details ? { team: details.teamName } : {}),
    ...(details.firstName ? { firstName: details.firstName } : {}),
    ...(details.lastName ? { lastName: details.lastName } : {}),
    ...(details.companyEmail ? { email: details.companyEmail } : {}),
    ...(details.staffId ? { staffId: details.staffId } : {}),
    ...(details.dateOfBirth ? { dateOfBirth: details.dateOfBirth } : {}),
    ...(details.gender === "Female" || details.gender === "Male" ? { gender: details.gender } : {}),
    ...(details.employmentDate ? { joinDate: details.employmentDate } : {}),
    ...(details.cadre ? { cadre: details.cadre } : {}),
    // Employment types stay Fulltime and Outsourced only.
    ...(details.employeeType === "Outsourced Employee" ? { category: "Outsourced" as const } : details.employeeType === "Full-time Employee" ? { category: "Fulltime" as const } : {}),
  };
}

/** Current employees with session changes applied. Re-renders when anything changes. */
export function useEmployees(): Employee[] {
  useSyncExternalStore(subscribe, snapshot, snapshot);
  if (!effectiveCache) effectiveCache = EMPLOYEES.map(employee => withChanges(employee));
  return effectiveCache;
}

/**
 * Every employee record, current and former, with session changes applied (status, department,
 * branch, team, cadre and other edits). Use with `statusWithChanges` for summary figures so
 * they follow deactivations, reactivations and transfers straight away. Re-renders on change.
 */
export function useAllEmployeeRecords(): Employee[] {
  useSyncExternalStore(subscribe, snapshot, snapshot);
  if (!allRecordsCache) allRecordsCache = ALL_EMPLOYEES.map(employee => withChanges(employee));
  return allRecordsCache;
}

/**
 * Active or Inactive on a date. A status changed in this session applies from today onwards;
 * earlier dates keep the recorded history, so past periods don't change.
 */
export function statusWithChanges(employee: Employee, date: string): "Active" | "Inactive" {
  const changed = changes[employee.id]?.status;
  if (changed && date >= TODAY) return changed === "Active Employee" ? "Active" : "Inactive";
  return statusOn(employee, date);
}

/** All session changes, for pages that need the history or edited details. */
export function useEmployeeChanges(): Record<number, EmployeeChange> {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** Whether an employee is active now, after session changes. */
const BY_ID = new Map(EMPLOYEES.map(employee => [employee.id, employee]));
export function isActiveEmployee(id: number | string): boolean {
  const employee = BY_ID.get(Number(id));
  if (!employee) return false;
  return (changes[employee.id]?.status ?? employee.status) === "Active Employee";
}

/**
 * The number of current employees among the given ids (duplicates counted once): everyone still employed,
 * Fulltime or Outsourced, whether active or temporarily inactive (leave of absence, suspension, secondment).
 * Employees who have left (FORMER_EMPLOYEES) are never counted. This is the rule for every "Total Employees" figure.
 */
export function currentCount(ids: ReadonlyArray<number | string>): number {
  return [...new Set(ids.map(Number))].filter(id => BY_ID.has(id)).length;
}

/** The number of active employees among the given ids (duplicates counted once). */
export function activeCount(ids: ReadonlyArray<number | string>): number {
  return [...new Set(ids.map(Number))].filter(isActiveEmployee).length;
}

export function setEmployeeStatus(ids: number[], status: EmployeeStatus) {
  const next = { ...changes };
  ids.forEach(id => {
    const original = BY_ID.get(id);
    if (!original) return;
    const change = { ...next[id] };
    if (status === original.status) delete change.status; else change.status = status;
    next[id] = change;
  });
  commit(next);
}

/** Saves a Manage Employees edit. A new job role is added to the employee's role history. */
export function updateEmployee(id: number, values: { jobRole?: string; details?: Record<string, string> }, context: { department: string; branch: string }) {
  const original = BY_ID.get(id);
  if (!original) return;
  const change: EmployeeChange = { ...changes[id] };
  const currentRole = change.jobRole ?? original.jobRole;
  const nextRole = values.jobRole?.trim();
  if (nextRole && nextRole !== currentRole) {
    change.roleChanges = [...(change.roleChanges ?? []), { date: TODAY, fromRole: currentRole, toRole: nextRole, department: context.department, branch: context.branch }];
    change.jobRole = nextRole;
  }
  if (values.details) change.details = { ...change.details, ...values.details };
  commit({ ...changes, [id]: change });
}

// A salary from Setup Salary (Gross) keeps its exact gross in the setup (Leave and Medical have no field of their own).
const monthlyGross = (salary: Pick<SavedSalary, "basic" | "housing" | "transport" | "other" | "setup">) =>
  salary.setup ? Number(BigInt(salary.setup.monthlyGrossKobo)) / 100 : salary.basic + salary.housing + salary.transport + salary.other;

/** Saves an employee's salary from Setup Salary. A change in monthly gross is added to Employee History. */
export function saveEmployeeSalary(id: number, salary: SavedSalary, previous: SavedSalary) {
  if (!BY_ID.has(id)) return;
  const change: EmployeeChange = { ...changes[id], salary };
  const before = monthlyGross(previous), after = monthlyGross(salary);
  if (Math.round(before * 100) !== Math.round(after * 100)) {
    change.history = [...(change.history ?? []), { date: TODAY, kind: "Salary", from: String(before), to: String(after) }];
  }
  commit({ ...changes, [id]: change });
}

/**
 * Records department or team membership changes in Employee History. Compares each update of the
 * records with the previous one, so moves made anywhere (bulk assignment, department or team pages)
 * are captured once. A move out of one record and into another is one entry. The employee's
 * current department or team is updated to match.
 */
export function useMembershipHistory<T extends { id: string; name: string }>(kind: "Department" | "Team", records: T[], memberIds: (record: T) => Array<number | string>) {
  const previous = useRef(records);
  useEffect(() => {
    const before = previous.current;
    previous.current = records;
    if (before === records) return;
    const membership = (list: T[]) => {
      const map = new Map<number, Map<string, string>>();
      list.forEach(record => memberIds(record).forEach(raw => {
        const id = Number(raw);
        if (!map.has(id)) map.set(id, new Map());
        map.get(id)!.set(record.id, record.name);
      }));
      return map;
    };
    const was = membership(before), now = membership(records);
    const next = { ...changes };
    let changed = false;
    new Set([...was.keys(), ...now.keys()]).forEach(id => {
      if (!BY_ID.has(id)) return;
      const left = [...(was.get(id) ?? new Map())].filter(([recordId]) => !now.get(id)?.has(recordId)).map(([, name]) => name);
      const joined = [...(now.get(id) ?? new Map())].filter(([recordId]) => !was.get(id)?.has(recordId)).map(([, name]) => name);
      if (!left.length && !joined.length) return;
      // Keep the employee record's department or team in step with the records.
      const field = kind === "Department" ? "departmentName" : "teamName";
      const current = [...(now.get(id)?.values() ?? [])];
      const details = { ...next[id]?.details, [field]: current.join(", ") };
      next[id] = { ...next[id], details, history: [...(next[id]?.history ?? []), { date: TODAY, kind, from: left.join(", "), to: joined.join(", ") }] };
      changed = true;
    });
    if (changed) commit(next);
    // memberIds is a stable accessor supplied by the caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, records]);
}

/** Employees in a cadre keep it when the cadre is renamed. Promotion history keeps the name used at the time. */
export function renameEmployeeCadre(fromName: string, toName: string) {
  if (!fromName || fromName === toName) return;
  const next = { ...changes };
  EMPLOYEES.forEach(employee => {
    if (withChanges(employee, changes[employee.id]).cadre !== fromName) return;
    next[employee.id] = { ...changes[employee.id], details: { ...changes[employee.id]?.details, cadre: toName } };
  });
  commit(next);
}

/** Employees on a cadre step keep it when the step is renamed. */
export function renameEmployeeCadreStep(cadreName: string, fromStep: string, toStep: string, toLevel: string) {
  if (!fromStep) return;
  const next = { ...changes };
  let changed = false;
  EMPLOYEES.forEach(employee => {
    const change = changes[employee.id];
    if (withChanges(employee, change).cadre !== cadreName || change?.details?.cadreStep !== fromStep) return;
    next[employee.id] = { ...change, details: { ...change!.details, cadreStep: toStep, cadreLevel: toLevel } };
    changed = true;
  });
  if (changed) commit(next);
}
