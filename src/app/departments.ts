import { DEPARTMENT_SPECS, EMPLOYEES, fullName } from "./workforce";

export type DepartmentRecord = {
  id: string;
  name: string;
  initials: string;
  employeeCount: number | null;
  manager: string | null;
  createdAt: string | null;
  description?: string;
  jobRoles?: string[];
  employeeIds?: number[];
  employeeAssignments?: Record<string, string>;
};

export function getDepartmentInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words.slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

// One record per department in the employee directory, with its real members.
export const DEFAULT_DEPARTMENTS: DepartmentRecord[] = DEPARTMENT_SPECS.map(spec => {
  const members = EMPLOYEES.filter(employee => employee.department === spec.name);
  const head = members.find(employee => employee.jobRole === spec.head);
  return {
    id: spec.id,
    name: spec.name,
    initials: getDepartmentInitials(spec.name.replace("& ", "")),
    employeeCount: members.length,
    manager: head ? fullName(head) : null,
    createdAt: `${spec.createdAt}T09:00:00.000Z`,
    jobRoles: [...new Set(members.map(employee => employee.jobRole))].sort(),
    employeeIds: members.map(employee => employee.id),
    employeeAssignments: Object.fromEntries(members.map(employee => [String(employee.id), employee.jobRole])),
  };
});
