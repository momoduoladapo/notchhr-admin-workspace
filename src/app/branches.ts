import { BRANCH_SPECS, EMPLOYEES, formatDate } from "./workforce";

export type BranchEmployee = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  jobRole: string;
};

export type BranchRecord = {
  id: string;
  name: string;
  dateAdded: string;
  employeeIds: string[];
  /** The employee who leads it (the Head of …). Unset means not assigned. */
  headId?: string;
};

// Structure pages (branch, division, team, business unit) list the same people as the directory.
export const BRANCH_EMPLOYEES: BranchEmployee[] = EMPLOYEES.map(({ id, firstName, lastName, email, jobRole }) => ({
  id: String(id), firstName, lastName, email, jobRole,
}));

export const employeeIdsWhere = (field: "branch" | "division" | "team" | "businessUnit", value: string) =>
  EMPLOYEES.filter(employee => employee[field] === value).map(employee => String(employee.id));

export const DEFAULT_BRANCHES: BranchRecord[] = [...BRANCH_SPECS]
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  .map(branch => ({ id: branch.id, name: branch.name, employeeIds: employeeIdsWhere("branch", branch.name), dateAdded: formatDate(branch.createdAt) }));

/** Moves one employee into a single branch, division, business unit or team record (and out of the others of that kind). */
export function moveEmployeeTo<T extends { id: string; employeeIds: string[] }>(records: T[], employeeId: number, targetId: string): T[] {
  const id = String(employeeId);
  if (!targetId || !records.some(record => record.id === targetId)) return records;
  return records.map(record => {
    const has = record.employeeIds.includes(id);
    if (record.id === targetId) return has ? record : { ...record, employeeIds: [...record.employeeIds, id] };
    return has ? { ...record, employeeIds: record.employeeIds.filter(item => item !== id) } : record;
  });
}
