// ─── NotchHR shared people layer (all Concepts) ───────────────────────────────
// Every Concept reads people and organisation units from the Employee Module's master data (workforce.ts) with the
// session's employee changes applied (employeeStore.ts). Module records refer to people by `employeeId` (the
// Employee Module's numeric id), so names, departments, branches and roles always match the employee directory, and
// every person shown in a module links to the real employee profile (/all-employees/:id).
import { useMemo } from "react";
import { useNavigate } from "react-router";
import { EmployeeAvatar } from "../components/EmployeeAvatar";
import { useAllEmployeeRecords, useEmployees } from "../employeeStore";
import { ALL_EMPLOYEES, BRANCH_SPECS, DEPARTMENT_SPECS, EMPLOYEES, fullName, type Employee } from "../workforce";
import { C } from "../tokens";

export type { Employee };
export const DEPARTMENTS = DEPARTMENT_SPECS.map(d => d.name);
export const BRANCHES = BRANCH_SPECS.map(b => b.name);
export const EMPLOYMENT_TYPES = ["Fulltime", "Outsourced"];

/** The real employee profile for an id. Modules link here; the profile's Back button returns to the module page. */
export const employeeProfilePath = (id: number) => `/all-employees/${id}`;

const BASE_BY_ID = new Map(ALL_EMPLOYEES.map(e => [e.id, e] as const));
/** Master record by id (no session changes): for deterministic seeding of module demo data. */
export const masterEmployee = (id: number) => BASE_BY_ID.get(id);
/** The current employees (master data, no session changes): for deterministic seeding of module demo data. */
export const SEED_EMPLOYEES: readonly Employee[] = EMPLOYEES;

/** Current employees with the session's changes, plus a lookup that also finds former employees. */
export function useDirectory() {
  const employees = useEmployees();
  const all = useAllEmployeeRecords();
  return useMemo(() => {
    const byId = new Map(all.map(e => [e.id, e] as const));
    return { employees, all, byId, get: (id: number) => byId.get(id), name: (id: number) => { const e = byId.get(id); return e ? fullName(e) : `Employee #${id}`; } };
  }, [employees, all]);
}
export type Directory = ReturnType<typeof useDirectory>;

/** A person in a module table or card: avatar, name, staff id and department; opens the employee profile. */
export function PersonCell({ employee, sub, link = true }: { employee: Employee | undefined; sub?: string; link?: boolean }) {
  const navigate = useNavigate();
  if (!employee) return <span className="text-[12px]" style={{ color: C.tertiary400 }}>Not on record</span>;
  const name = fullName(employee);
  const inner = (
    <span className="flex min-w-0 items-center gap-2">
      <EmployeeAvatar name={name} src={employee.avatar} className="size-8 flex-shrink-0" />
      <span className="min-w-0 text-left">
        <span className="block truncate text-[12px] font-semibold" style={{ color: C.tertiary400 }}>{name}</span>
        <span className="block truncate text-[11px]" style={{ color: C.tertiary400 }}>{sub ?? `${employee.staffId} · ${employee.department}`}</span>
      </span>
    </span>
  );
  if (!link) return inner;
  return (
    <button type="button" onClick={() => navigate(employeeProfilePath(employee.id))} aria-label={`Open ${name}'s employee profile`}
      className="min-w-0 max-w-full rounded-md text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{inner}</button>
  );
}

/** Inline name link to the employee profile. */
export function PersonLink({ employee }: { employee: Employee | undefined }) {
  const navigate = useNavigate();
  if (!employee) return <span>Not on record</span>;
  return (
    <button type="button" onClick={() => navigate(employeeProfilePath(employee.id))} className="rounded font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {fullName(employee)}
    </button>
  );
}

/** `?employee=<id>` on a module page narrows its list to that person (used by links from the employee profile). */
export function employeeFromSearch(search: string): number | null {
  const value = new URLSearchParams(search).get("employee");
  const id = value ? Number(value) : NaN;
  return Number.isFinite(id) && id > 0 ? id : null;
}
