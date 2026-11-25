import { BRANCH_EMPLOYEES } from "./branches";

export type TeamRecord = {
  id: string;
  name: string;
  dateAdded: string;
  employeeIds: string[];
};

const employeeIds = BRANCH_EMPLOYEES.map(employee => employee.id);

export const DEFAULT_TEAMS: TeamRecord[] = [
  { id: "test-team-2026", name: "TEST TEAM 2026", employeeIds: employeeIds.slice(0, 2), dateAdded: "Apr 13, 2026" },
  { id: "night-shift", name: "Night Shift", employeeIds: employeeIds.slice(2, 5), dateAdded: "Jul 24, 2025" },
  { id: "food-production-team", name: "FOOD PRODUCTION TEAM", employeeIds: employeeIds.slice(5, 10), dateAdded: "Jun 13, 2025" },
  { id: "it-technical-support", name: "IT & TECHNICAL SUPPORT", employeeIds: employeeIds.slice(0, 4), dateAdded: "Jun 13, 2025" },
  { id: "logistics-supply-chain", name: "LOGISTICS & SUPPLY CHAIN", employeeIds: employeeIds.slice(2, 8), dateAdded: "Jun 13, 2025" },
  { id: "executive-management", name: "EXECUTIVE & MANAGEMENT", employeeIds: employeeIds.slice(7, 10), dateAdded: "Jun 13, 2025" },
];
