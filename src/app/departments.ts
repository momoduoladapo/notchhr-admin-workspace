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

/** A department's member ids (older records without ids fall back to the directory's department name). */
export function departmentEmployeeIds(department: DepartmentRecord): number[] {
  return department.employeeIds ?? EMPLOYEES.filter(employee => employee.department.toLowerCase() === department.name.toLowerCase()).map(employee => employee.id);
}

/**
 * Moves employees into one department. An employee belongs to a single department, so they are
 * removed from any other department; their job-role assignment moves with them.
 */
export function assignEmployeesToDepartment(departments: DepartmentRecord[], employeeIds: number[], departmentId: string): DepartmentRecord[] {
  const moving = new Set(employeeIds);
  const roleOf = (id: number) => departments.map(department => department.employeeAssignments?.[String(id)]).find(Boolean) ?? EMPLOYEES.find(employee => employee.id === id)?.jobRole ?? "";
  return departments.map(department => {
    const current = departmentEmployeeIds(department);
    const assignments = { ...department.employeeAssignments };
    let ids: number[];
    if (department.id === departmentId) {
      ids = [...new Set([...current, ...employeeIds])];
      employeeIds.forEach(id => { if (!assignments[String(id)]) assignments[String(id)] = roleOf(id); });
    } else {
      ids = current.filter(id => !moving.has(id));
      if (ids.length === current.length) return department;
      employeeIds.forEach(id => { delete assignments[String(id)]; });
      if (department.manager && employeeIds.some(id => { const e = EMPLOYEES.find(item => item.id === id); return e && fullName(e) === department.manager; })) {
        return { ...department, employeeIds: ids, employeeCount: ids.length, employeeAssignments: assignments, manager: null };
      }
    }
    return { ...department, employeeIds: ids, employeeCount: ids.length, employeeAssignments: assignments };
  });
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

/** Each person has one department: saving a department takes anyone in it out of every other department. */
export function assignDepartmentEmployees(departments: DepartmentRecord[], departmentId: string, employeeIds: number[]): DepartmentRecord[] {
  const chosen = new Set(employeeIds);
  const withIds = (department: DepartmentRecord, ids: number[]): DepartmentRecord => {
    const unique = [...new Set(ids)];
    return { ...department, employeeIds: unique, employeeCount: unique.length };
  };
  // Set this department's exact list, then let assignEmployeesToDepartment move people out of their old
  // departments (it also tidies their job-role assignments and clears a Head of Department who moved).
  const exact = departments.map(item => item.id === departmentId ? withIds(item, employeeIds) : item);
  return chosen.size ? assignEmployeesToDepartment(exact, employeeIds, departmentId) : exact;
}

/** Picker note for people already in another department. */
export function departmentNote(departments: DepartmentRecord[], currentId?: string): (employee: { id: number }) => string | undefined {
  const elsewhere = new Map<number, string>();
  departments.forEach(item => { if (item.id !== currentId) departmentEmployeeIds(item).forEach(id => elsewhere.set(id, item.name)); });
  return employee => { const other = elsewhere.get(employee.id); return other ? `Now in ${other} · moves here when you save` : undefined; };
}
