import { employeeIdsWhere } from "./branches";
import { EMPLOYEES } from "./workforce";

export type TeamRecord = {
  id: string;
  name: string;
  dateAdded: string;
  employeeIds: string[];
  /** The employee who leads it (the Head of …). Unset means not assigned. */
  headId?: string;
};

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const DATE_ADDED: Record<string, string> = {
  "Mobile & Web": "Jan 13, 2020", "Growth Sales": "Sep 6, 2021", "Service Desk": "Mar 2, 2020", "Product Experience": "May 4, 2020", "Legal & Risk": "Sep 7, 2020", "Audit & Assurance": "Mar 1, 2021", "Sourcing & Vendors": "Jul 12, 2021",
};

/**
 * Swaps one of an employee's team memberships (`fromId`, may be empty) for another (`toId`).
 * Employees can belong to several teams, so their other memberships are left as they are.
 */
export function replaceTeamMembership(teams: TeamRecord[], employeeId: number, fromId: string, toId: string): TeamRecord[] {
  const id = String(employeeId);
  if (!toId || fromId === toId || !teams.some(team => team.id === toId)) return teams;
  return teams.map(team => {
    if (team.id === toId) return team.employeeIds.includes(id) ? team : { ...team, employeeIds: [...team.employeeIds, id] };
    if (team.id === fromId) return { ...team, employeeIds: team.employeeIds.filter(item => item !== id) };
    return team;
  });
}

export const DEFAULT_TEAMS: TeamRecord[] = [...new Set(EMPLOYEES.map(employee => employee.team))].sort().map(name => ({
  id: slug(name), name, employeeIds: employeeIdsWhere("team", name), dateAdded: DATE_ADDED[name] ?? "Feb 4, 2019",
}));
