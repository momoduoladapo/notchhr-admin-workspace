import { BRANCH_EMPLOYEES } from "./branches";

export type DivisionRecord = {
  id: string;
  name: string;
  dateAdded: string;
  employeeIds: string[];
};

const employeeIds = BRANCH_EMPLOYEES.map(employee => employee.id);

export const DEFAULT_DIVISIONS: DivisionRecord[] = [
  { id: "prometheus", name: "Prometheus", employeeIds: employeeIds.slice(0, 2), dateAdded: "Oct 17, 2024" },
  { id: "testing", name: "TESTING", employeeIds: employeeIds.slice(1, 7), dateAdded: "Dec 20, 2023" },
  { id: "test2", name: "TEST2", employeeIds: [employeeIds[7]], dateAdded: "Dec 20, 2023" },
  { id: "test", name: "TEST", employeeIds: employeeIds.slice(8, 10), dateAdded: "Dec 19, 2023" },
  { id: "barrack-boys-division-22", name: "Barrack Boys Division 22", employeeIds: employeeIds.slice(0, 5), dateAdded: "Dec 17, 2023" },
  { id: "barrack-boys-division", name: "Barrack Boys Division", employeeIds, dateAdded: "Dec 17, 2023" },
];
