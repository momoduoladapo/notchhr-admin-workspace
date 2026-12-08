import { employeeIdsWhere } from "./branches";
import { EMPLOYEES } from "./workforce";

export type BusinessUnitRecord = {
  id: string;
  name: string;
  dateAdded: string;
  employeeIds: string[];
  /** The employee who leads it (the Head of …). Unset means not assigned. */
  headId?: string;
};

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const DATE_ADDED: Record<string, string> = {
  "Digital Products": "May 4, 2020", "Enterprise Sales": "Mar 11, 2019", "Service Delivery": "Jun 17, 2019",
};

export const DEFAULT_BUSINESS_UNITS: BusinessUnitRecord[] = [...new Set(EMPLOYEES.map(employee => employee.businessUnit))].sort().map(name => ({
  id: slug(name), name, employeeIds: employeeIdsWhere("businessUnit", name), dateAdded: DATE_ADDED[name] ?? "Feb 4, 2019",
}));
