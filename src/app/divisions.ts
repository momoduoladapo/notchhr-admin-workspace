import { employeeIdsWhere } from "./branches";
import { EMPLOYEES } from "./workforce";

export type DivisionRecord = {
  id: string;
  name: string;
  dateAdded: string;
  employeeIds: string[];
  /** The employee who leads it (the Head of …). Unset means not assigned. */
  headId?: string;
};

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const DATE_ADDED: Record<string, string> = {
  "Operations & Service": "Jun 17, 2019", Commercial: "Mar 11, 2019",
};

export const DEFAULT_DIVISIONS: DivisionRecord[] = [...new Set(EMPLOYEES.map(employee => employee.division))].sort().map(name => ({
  id: slug(name), name, employeeIds: employeeIdsWhere("division", name), dateAdded: DATE_ADDED[name] ?? "Feb 4, 2019",
}));
