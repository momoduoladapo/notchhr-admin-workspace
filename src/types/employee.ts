// ─── Employee types ────────────────────────────────────────────────────────────
import type { SortDirection } from "./api";

/** Termination status values. */
export type TerminationStatus = "Active" | "Terminated";

/** Employment status values. */
export type EmploymentStatus = "Active Employee" | "Inactive Employee";

/** Compact employee record used in list views. */
export interface EmployeeListItem {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  type: string;
  jobRole: string;
  team: string;
  cadre: string;
  state: string;
  country: string;
  status: EmploymentStatus;
  terminationStatus: TerminationStatus;
  department: string;
  branch: string;
  annualSalary: string;
  category: string;
  createdAt: string;
  profile: number;
  salary: string;
  staffId: string;
  avatar: string;
}

/** Parameters for the employee list endpoint. */
export interface EmployeeListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: EmploymentStatus | "All";
  sortKey?: keyof EmployeeListItem;
  sortDir?: SortDirection;
}

/** Full employee profile (used in the detail view). */
export interface EmployeeProfile extends EmployeeListItem {
  phone?: string;
  address?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  maritalStatus?: string;
  nextOfKin?: string;
  bankName?: string;
  accountNumber?: string;
}
