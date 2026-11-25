import { BRANCH_EMPLOYEES } from "./branches";

export type BusinessUnitRecord = {
  id: string;
  name: string;
  dateAdded: string;
  employeeIds: string[];
};

const employeeIds = BRANCH_EMPLOYEES.map(employee => employee.id);

export const DEFAULT_BUSINESS_UNITS: BusinessUnitRecord[] = [
  { id: "prometheus", name: "Prometheus", employeeIds: employeeIds.slice(0, 3), dateAdded: "Oct 17, 2024" },
  { id: "sss", name: "sss", employeeIds: [], dateAdded: "Dec 20, 2023" },
  { id: "b", name: "B", employeeIds: employeeIds.slice(3, 5), dateAdded: "Dec 20, 2023" },
  { id: "unit2", name: "UNIT2", employeeIds: employeeIds.slice(5, 9), dateAdded: "Dec 20, 2023" },
  { id: "hello", name: "HELLO", employeeIds: [employeeIds[0], employeeIds[5], employeeIds[9]], dateAdded: "Dec 19, 2023" },
  { id: "nothing", name: "Nothing", employeeIds: [], dateAdded: "Dec 19, 2023" },
  { id: "acadeic-unit", name: "Acadeic Unit", employeeIds: employeeIds.slice(1, 7), dateAdded: "Dec 16, 2023" },
  { id: "simeon-business-unitss", name: "Simeon Business Unitss", employeeIds: employeeIds.slice(3, 10), dateAdded: "Dec 16, 2023" },
];
