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

export const DEFAULT_TRANSFERS: TransferRecord[] = [
  {
    id: "transfer-1",
    employeeName: "OdunolaREAL Oseni",
    currentDepartment: "INTELLECTUAL P",
    currentBranch: "ABUJA",
    currentRole: "No Job Role",
    requestedDepartment: "INTERNAL CONTROL",
    requestedBranch: "IKOYI BRANCH",
    requestedRole: "Interior Designer",
    requestedBy: "admin",
    status: "Pending Approval",
    effectiveDate: "Dec 22, 2025",
    effectiveDateValue: "2025-12-22",
  },
  {
    id: "transfer-2",
    employeeName: "OdunolaREAL Oseni",
    currentDepartment: "INTELLECTUAL P",
    currentBranch: "ABUJA",
    currentRole: "No Job Role",
    requestedDepartment: "SALES",
    requestedBranch: "—",
    requestedRole: "No Job Role",
    requestedBy: "admin",
    status: "Pending Approval",
    effectiveDate: "Dec 22, 2025",
    effectiveDateValue: "2025-12-22",
  },
  {
    id: "transfer-3",
    employeeName: "Odunola Oseni",
    currentDepartment: "DEVELOPMENT",
    currentBranch: "Port Harcourt",
    currentRole: "No Job Role",
    requestedDepartment: "—",
    requestedBranch: "—",
    requestedRole: "No Job Role",
    requestedBy: "admin",
    status: "Pending Approval",
    effectiveDate: "Oct 30, 2025",
    effectiveDateValue: "2025-10-30",
  },
  {
    id: "transfer-4",
    employeeName: "OdunolaREAL Oseni",
    currentDepartment: "INTELLECTUAL P",
    currentBranch: "ABUJA",
    currentRole: "No Job Role",
    requestedDepartment: "SALES",
    requestedBranch: "Pendee Branch",
    requestedRole: "Media Buyer",
    requestedBy: "admin",
    status: "Pending Approval",
    effectiveDate: "Oct 30, 2025",
    effectiveDateValue: "2025-10-30",
  },
  {
    id: "transfer-5",
    employeeName: "Eyimofe Adeniji",
    currentDepartment: "MOBILE",
    currentBranch: "—",
    currentRole: "No Job Role",
    requestedDepartment: "DEVELOPMENT",
    requestedBranch: "—",
    requestedRole: "No Job Role",
    requestedBy: "admin",
    status: "Pending Approval",
    effectiveDate: "Oct 30, 2025",
    effectiveDateValue: "2025-10-30",
  },
  {
    id: "transfer-6",
    employeeName: "Odunola Oseni",
    currentDepartment: "INTELLECTUAL PROPERTY",
    currentBranch: "Port Harcourt",
    currentRole: "No Job Role",
    requestedDepartment: "DEVELOPMENT",
    requestedBranch: "—",
    requestedRole: "No Job Role",
    requestedBy: "admin",
    status: "Pending Approval",
    effectiveDate: "Oct 24, 2025",
    effectiveDateValue: "2025-10-24",
  },
  {
    id: "transfer-7",
    employeeName: "Samuel Owamara",
    currentDepartment: "ALL STARS",
    currentBranch: "ABUJA",
    currentRole: "Accounting Manager",
    requestedDepartment: "INTELLECTUAL P",
    requestedBranch: "Chioma Branchs",
    requestedRole: "Community Manager",
    requestedBy: "manager",
    status: "Pending Approval",
    effectiveDate: "Oct 23, 2025",
    effectiveDateValue: "2025-10-23",
  },
  {
    id: "transfer-8",
    employeeName: "Samuel Owamara",
    currentDepartment: "ALL STARS",
    currentBranch: "ABUJA",
    currentRole: "Accounting Manager",
    requestedDepartment: "MOBILE",
    requestedBranch: "Chioma Branchs",
    requestedRole: "Call Center Supervisor",
    requestedBy: "manager",
    status: "Pending Approval",
    effectiveDate: "Oct 23, 2025",
    effectiveDateValue: "2025-10-23",
  },
  {
    id: "transfer-9",
    employeeName: "OdunolaREAL Oseni",
    currentDepartment: "DEVELOPMENT",
    currentBranch: "ABUJA",
    currentRole: "Software Engineer",
    requestedDepartment: "INTELLECTUAL P",
    requestedBranch: "Simeon Branch",
    requestedRole: "Account CoordinatoRaa",
    requestedBy: "employee",
    status: "Pending Approval",
    effectiveDate: "Oct 23, 2025",
    effectiveDateValue: "2025-10-23",
  },
  {
    id: "transfer-10",
    employeeName: "Kingsley igbor",
    currentDepartment: "MOBILE",
    currentBranch: "HYBRID",
    currentRole: "Mobile Developer",
    requestedDepartment: "—",
    requestedBranch: "—",
    requestedRole: "No Job Role",
    requestedBy: "manager",
    status: "Pending Approval",
    effectiveDate: "Oct 23, 2025",
    effectiveDateValue: "2025-10-23",
  },
];
