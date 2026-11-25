import { TRANSFERS, employeeById, formatDate, fullName } from "./workforce";

export type TransferStatus = "Pending Approval" | "Approved" | "Declined" | "Completed";

export type TransferRecord = {
  id: string;
  employeeName: string;
  currentDepartment: string;
  currentBranch: string;
  currentRole: string;
  requestedDepartment: string;
  requestedBranch: string;
  requestedRole: string;
  requestedBy: string;
  status: TransferStatus;
  effectiveDate: string;
  effectiveDateValue: string;
  allowDecline?: boolean;
  reason?: string;
  supportingDocument?: string;
};

// Newest first. Built from the same transfer events the Overview counts.
export const DEFAULT_TRANSFERS: TransferRecord[] = [...TRANSFERS]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(transfer => ({
    id: transfer.id,
    employeeName: fullName(employeeById(transfer.employeeId)!),
    currentDepartment: transfer.from.department,
    currentBranch: transfer.from.branch,
    currentRole: transfer.from.role,
    requestedDepartment: transfer.to.department,
    requestedBranch: transfer.to.branch,
    requestedRole: transfer.to.role,
    requestedBy: transfer.requestedBy,
    status: transfer.status,
    effectiveDate: formatDate(transfer.date),
    effectiveDateValue: transfer.date,
    reason: transfer.reason,
  }));
