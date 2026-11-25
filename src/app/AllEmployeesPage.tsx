import { useState, useRef, useEffect } from "react";
import {
  Search, ChevronDown, ChevronRight,
  ChevronLeft, MoreHorizontal, Eye, Download,
  Upload, Users, UserPlus, Building2, CreditCard,
  CheckCircle2, XCircle, FileSpreadsheet, Edit3, X,
  AlertTriangle, CheckCheck, DollarSign, FileText,
  LayoutList, LayoutGrid, Filter,
} from "lucide-react";
import { C, S, type ViewMode } from "./tokens";
import { TableSkeleton } from "@/components/ui/LoadingSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { EmployeeAvatar, employeePhoto } from "./components/EmployeeAvatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";

// ─── Dataset ──────────────────────────────────────────────────────────────────
const BASE_EMPLOYEES = [
  {
    id: 1,  firstName: "Esther",  lastName: "Sos",
    email: "kentjohn165+1@gmail.com",      type: "clocked",
    jobRole: "", team: "",
    cadre: "",                  state: "",        country: "Nigeria",
    status: "Active Employee",         terminationStatus: "Active",
    department: "No Department",              branch: "No Branch",
    annualSalary: "",         category: "",          createdAt: "Feb 3, 2025",
    profile: 100, salary: "*************", staffId: "No Staff ID",
    avatar: employeePhoto("Esther Sos"),
  },
  {
    id: 2,  firstName: "Chika",    lastName: "Oseni",
    email: "ooseni@atb.tech",          type: "clocked",
    jobRole: "Back-end Developer",     team: "",
    cadre: "",                         state: "",             country: "",
    status: "Active Employee",         terminationStatus: "Active",
    department: "MOBILE",              branch: "eeffff",
    annualSalary: "₦3,600,000.00",     category: "",          createdAt: "Apr 25, 2023",
    profile: 100, salary: "***************", staffId: "LAC/2025",
    avatar: employeePhoto("Chika Oseni"),
  },
  {
    id: 3,  firstName: "Sarah",    lastName: "NewOrg",
    email: "sarah@myxalary.com",       type: "clocked",
    jobRole: "",                       team: "",
    cadre: "consultant 1",             state: "",             country: "",
    status: "Inactive Employee",       terminationStatus: "Terminated",
    department: "MOBILE",              branch: "IKOYI BRANCH",
    annualSalary: "",                  category: "",          createdAt: "May 8, 2023",
    profile: 93,  salary: "*********",     staffId: "Testfghj",
    avatar: employeePhoto("Sarah NewOrg"),
  },
  {
    id: 4,  firstName: "Idris",    lastName: "Adeniji",
    email: "soyebola@atb.tech",        type: "clocked",
    jobRole: "Marketing Executive",    team: "",
    cadre: "",                         state: "Lagos",        country: "Norway",
    status: "Inactive Employee",       terminationStatus: "Terminated",
    department: "INTELLECTUAL P",      branch: "IKOYI BRANCH",
    annualSalary: "₦3,600,000.00",     category: "",          createdAt: "May 15, 2023",
    profile: 100, salary: "***************", staffId: "1",
    avatar: employeePhoto("Idris Adeniji"),
  },
  {
    id: 5,  firstName: "Ahmad",    lastName: "Adeniji",
    email: "idrisade@atbtechsoft.com", type: "clocked",
    jobRole: "Quality Manager",        team: "TEST TEAM 2026",
    cadre: "consultant 1",             state: "Lagos",        country: "Norway",
    status: "Active Employee",         terminationStatus: "Active",
    department: "SpaceX",              branch: "HYBRID",
    annualSalary: "₦7,200.00",         category: "",          createdAt: "May 15, 2023",
    profile: 100, salary: "***********", staffId: "2",
    avatar: employeePhoto("Ahmad Adeniji"),
  },
  {
    id: 6,  firstName: "Eyimofe",  lastName: "Adeniji",
    email: "bayp@gmail.com",           type: "clocked",
    jobRole: "",                       team: "FOOD PRODUCTION TEAM",
    cadre: "SUPREME",                  state: "Lagos",        country: "Norway",
    status: "Active Employee",         terminationStatus: "Active",
    department: "Simeon Group",        branch: "No Branch",
    annualSalary: "₦7,200.00",         category: "",          createdAt: "May 15, 2023",
    profile: 100, salary: "***********", staffId: "3",
    avatar: employeePhoto("Eyimofe Adeniji"),
  },
  {
    id: 7,  firstName: "Kenny",    lastName: "Adeniji",
    email: "deniji@atbtechsoft.com",   type: "clocked",
    jobRole: "Marketing Executive",    team: "Night Shift",
    cadre: "",                         state: "Lagos",        country: "Norway",
    status: "Active Employee",         terminationStatus: "Active",
    department: "MOBILE",              branch: "Adenuga Simeon Billionaire ti",
    annualSalary: "₦12,004,800.00",    category: "",          createdAt: "May 15, 2023",
    profile: 100, salary: "****************", staffId: "4",
    avatar: employeePhoto("Kenny Adeniji"),
  },
  {
    id: 8,  firstName: "Victoria", lastName: "Adeniji",
    email: "ooseni@atbtechsoft.com",   type: "clocked",
    jobRole: "",                       team: "Night Shift",
    cadre: "Bill.",                    state: "Lagos",        country: "Norway",
    status: "Active Employee",         terminationStatus: "Active",
    department: "SALES",               branch: "IKOYI BRANCH",
    annualSalary: "₦7,200.00",         category: "",          createdAt: "May 15, 2023",
    profile: 100, salary: "***********", staffId: "5",
    avatar: employeePhoto("Victoria Adeniji"),
  },
  {
    id: 9,  firstName: "Folashade",lastName: "Adeniji",
    email: "ooseni+2@atbtechsoft.com", type: "clocked",
    jobRole: "QA Engineer",            team: "Night Shift",
    cadre: "consultant 1",             state: "Lagos",        country: "Norway",
    status: "Active Employee",         terminationStatus: "Active",
    department: "SALES",               branch: "IKOYI BRANCH",
    annualSalary: "₦7,200.00",         category: "",          createdAt: "May 15, 2023",
    profile: 100, salary: "***********", staffId: "6",
    avatar: employeePhoto("Folashade Adeniji"),
  },
  {
    id: 10, firstName: "PETER",    lastName: "PETER",
    email: "soyebola+009@atb.tech",    type: "clocked",
    jobRole: "Budget Analyst",         team: "",
    cadre: "MFONMA",                   state: "",             country: "",
    status: "Inactive Employee",       terminationStatus: "Terminated",
    department: "Cinematography",      branch: "SpaceY",
    annualSalary: "₦1,000,000.00",     category: "",          createdAt: "Jun 1, 2023",
    profile: 100, salary: "**************", staffId: "TEST1234",
    avatar: employeePhoto("PETER PETER"),
  },
];
export type Employee = typeof BASE_EMPLOYEES[0] & { gender: string };

const GENERATED_FIRST_NAMES = ["Amina", "Chinedu", "Tolu", "Mariam", "Daniel", "Ifeoma", "Samuel", "Zainab", "David", "Grace", "Emeka", "Fatima"];
const GENERATED_LAST_NAMES = ["Adeyemi", "Okafor", "Bello", "Eze", "Johnson", "Olawale", "Ibrahim", "Nwosu", "Adebayo", "Danladi"];
const GENERATED_DEPARTMENTS = ["Engineering", "Finance", "People and Culture", "Sales", "Marketing", "Operations", "Customer Support", "Legal"];
const GENERATED_BRANCHES = ["Head Office", "IKOYI BRANCH", "ABUJA", "Port Harcourt", "HYBRID"];
const GENERATED_ROLES = ["Software Engineer", "HR Associate", "Accountant", "Sales Executive", "Product Designer", "Operations Analyst", "Customer Success Officer", "Legal Associate"];
const GENERATED_TEAMS = ["Core Platform", "Growth Team", "People Operations", "Finance Operations", "Customer Experience"];

const GENERATED_EMPLOYEES: Employee[] = Array.from({ length: 240 }, (_, index) => {
  const sequence = index + 11;
  const firstName = GENERATED_FIRST_NAMES[index % GENERATED_FIRST_NAMES.length];
  const lastName = GENERATED_LAST_NAMES[Math.floor(index / GENERATED_FIRST_NAMES.length) % GENERATED_LAST_NAMES.length];
  const active = index % 5 !== 0;
  const profile = index % 4 === 0 ? 92 : 100;

  return {
    id: sequence,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${sequence}@notchhr.demo`,
    type: index % 7 === 0 ? "remote" : "clocked",
    jobRole: GENERATED_ROLES[index % GENERATED_ROLES.length],
    team: GENERATED_TEAMS[index % GENERATED_TEAMS.length],
    cadre: `Level ${(index % 6) + 1}`,
    state: index % 3 === 0 ? "Abuja" : "Lagos",
    country: "Nigeria",
    status: active ? "Active Employee" : "Inactive Employee",
    terminationStatus: active ? "Active" : "Terminated",
    department: GENERATED_DEPARTMENTS[index % GENERATED_DEPARTMENTS.length],
    branch: GENERATED_BRANCHES[index % GENERATED_BRANCHES.length],
    annualSalary: `₦${(1_800_000 + (index % 12) * 350_000).toLocaleString()}.00`,
    category: index % 2 === 0 ? "Full Time" : "Contract",
    gender: index % 3 === 0 ? "Male" : index % 3 === 1 ? "Female" : "Not specified",
    createdAt: `Jun ${(index % 28) + 1}, 2025`,
    profile,
    salary: "***************",
    staffId: `NTH/${String(sequence).padStart(4, "0")}`,
    avatar: employeePhoto(`${firstName} ${lastName}`),
  };
});

const BASE_EMPLOYEES_WITH_GENDER: Employee[] = BASE_EMPLOYEES.map((employee, index) => ({
  ...employee,
  gender: index % 3 === 0 ? "Female" : index % 3 === 1 ? "Male" : "Not specified",
}));

export const EMPLOYEES: Employee[] = [...BASE_EMPLOYEES_WITH_GENDER, ...GENERATED_EMPLOYEES];

// ─── xlsx base64 (real OOXML zip) ─────────────────────────────────────────────
const XLSX_B64 = "UEsDBBQAAAAAAAAAAADZsRmVvAIAALwCAAATAAAAW0NvbnRlbnRfVHlwZXNdLnhtbDw/eG1sIHZlcnNpb249IjEuMCIgZW5jb2Rpbmc9IlVURi04IiBzdGFuZGFsb25lPSJ5ZXMiPz4KPFR5cGVzIHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvcGFja2FnZS8yMDA2L2NvbnRlbnQtdHlwZXMiPgo8RGVmYXVsdCBFeHRlbnNpb249InJlbHMiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtcGFja2FnZS5yZWxhdGlvbnNoaXBzK3htbCIvPgo8RGVmYXVsdCBFeHRlbnNpb249InhtbCIgQ29udGVudFR5cGU9ImFwcGxpY2F0aW9uL3htbCIvPgo8T3ZlcnJpZGUgUGFydE5hbWU9Ii94bC93b3JrYm9vay54bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtb2ZmaWNlZG9jdW1lbnQuc3ByZWFkc2hlZXRtbC5zaGVldC5tYWluK3htbCIvPgo8T3ZlcnJpZGUgUGFydE5hbWU9Ii94bC93b3Jrc2hlZXRzL3NoZWV0MS54bWwiIENvbnRlbnRUeXBlPSJhcHBsaWNhdGlvbi92bmQub3BlbnhtbGZvcm1hdHMtb2ZmaWNlZG9jdW1lbnQuc3ByZWFkc2hlZXRtbC53b3Jrc2hlZXQreG1sIi8+CjxPdmVycmlkZSBQYXJ0TmFtZT0iL3hsL3NoYXJlZFN0cmluZ3MueG1sIiBDb250ZW50VHlwZT0iYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LnNwcmVhZHNoZWV0bWwuc2hhcmVkU3RyaW5ncyt4bWwiLz4KPC9UeXBlcz5QSwMEFAAAAAAAAAAAAH5vwIUqAQAAKgEAAAsAAABfcmVscy8ucmVsczw/eG1sIHZlcnNpb249IjEuMCIgZW5jb2Rpbmc9IlVURi04IiBzdGFuZGFsb25lPSJ5ZXMiPz4KPFJlbGF0aW9uc2hpcHMgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9wYWNrYWdlLzIwMDYvcmVsYXRpb25zaGlwcyI+CjxSZWxhdGlvbnNoaXAgSWQ9InJJZDEiIFR5cGU9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMvb2ZmaWNlRG9jdW1lbnQiIFRhcmdldD0ieGwvd29ya2Jvb2sueG1sIi8+CjwvUmVsYXRpb25zaGlwcz5QSwMEFAAAAAAAAAAAAF2R7QMnAQAAJwEAAA8AAAB4bC93b3JrYm9vay54bWw8P3htbCB2ZXJzaW9uPSIxLjAiIGVuY29kaW5nPSJVVEYtOCIgc3RhbmRhbG9uZT0ieWVzIj8+Cjx3b3JrYm9vayB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3NwcmVhZHNoZWV0bWwvMjAwNi9tYWluIiB4bWxuczpyPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzIj4KPHNoZWV0cz48c2hlZXQgbmFtZT0iU2FsYXJ5IFRlbXBsYXRlIiBzaGVldElkPSIxIiByOmlkPSJySWQxIi8+PC9zaGVldHM+Cjwvd29ya2Jvb2s+UEsDBBQAAAAAAAAAAAAv048puQEAALkBAAAaAAAAeGwvX3JlbHMvd29ya2Jvb2sueG1sLnJlbHM8P3htbCB2ZXJzaW9uPSIxLjAiIGVuY29kaW5nPSJVVEYtOCIgc3RhbmRhbG9uZT0ieWVzIj8+CjxSZWxhdGlvbnNoaXBzIHhtbG5zPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvcGFja2FnZS8yMDA2L3JlbGF0aW9uc2hpcHMiPgo8UmVsYXRpb25zaGlwIElkPSJySWQxIiBUeXBlPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzL3dvcmtzaGVldCIgVGFyZ2V0PSJ3b3Jrc2hlZXRzL3NoZWV0MS54bWwiLz4KPFJlbGF0aW9uc2hpcCBJZD0icklkMiIgVHlwZT0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL29mZmljZURvY3VtZW50LzIwMDYvcmVsYXRpb25zaGlwcy9zaGFyZWRTdHJpbmdzIiBUYXJnZXQ9InNoYXJlZFN0cmluZ3MueG1sIi8+CjwvUmVsYXRpb25zaGlwcz5QSwMEFAAAAAAAAAAAAI4bRLFkAgAAZAIAABgAAAB4bC93b3Jrc2hlZXRzL3NoZWV0MS54bWw8P3htbCB2ZXJzaW9uPSIxLjAiIGVuY29kaW5nPSJVVEYtOCIgc3RhbmRhbG9uZT0ieWVzIj8+Cjx3b3Jrc2hlZXQgeG1sbnM9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9zcHJlYWRzaGVldG1sLzIwMDYvbWFpbiI+CjxzaGVldERhdGE+PHJvdyByPSIxIj48YyByPSJBMSIgdD0icyI+PHY+MDwvdj48L2M+PGMgcj0iQjEiIHQ9InMiPjx2PjE8L3Y+PC9jPjxjIHI9IkMxIiB0PSJzIj48dj4yPC92PjwvYz48YyByPSJEMSIgdD0icyI+PHY+Mzwvdj48L2M+PGMgcj0iRTEiIHQ9InMiPjx2PjQ8L3Y+PC9jPjxjIHI9IkYxIiB0PSJzIj48dj41PC92PjwvYz48YyByPSJHMSIgdD0icyI+PHY+Njwvdj48L2M+PGMgcj0iSDEiIHQ9InMiPjx2Pjc8L3Y+PC9jPjxjIHI9IkkxIiB0PSJzIj48dj44PC92PjwvYz48YyByPSJKMSIgdD0icyI+PHY+OTwvdj48L2M+PGMgcj0iSzEiIHQ9InMiPjx2PjEwPC92PjwvYz48YyByPSJMMSIgdD0icyI+PHY+MTE8L3Y+PC9jPjxjIHI9Ik0xIiB0PSJzIj48dj4xMjwvdj48L2M+PGMgcj0iTjEiIHQ9InMiPjx2PjEzPC92PjwvYz48YyByPSJPMSIgdD0icyI+PHY+MTQ8L3Y+PC9jPjwvcm93Pjwvc2hlZXREYXRhPgo8L3dvcmtzaGVldD5QSwMEFAAAAAAAAAAAACXIDvU6AgAAOgIAABQAAAB4bC9zaGFyZWRTdHJpbmdzLnhtbDw/eG1sIHZlcnNpb249IjEuMCIgZW5jb2Rpbmc9IlVURi04IiBzdGFuZGFsb25lPSJ5ZXMiPz4KPHNzdCB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3NwcmVhZHNoZWV0bWwvMjAwNi9tYWluIiBjb3VudD0iMTUiIHVuaXF1ZUNvdW50PSIxNSI+CjxzaT48dD5TdGFmZiBJRDwvdD48L3NpPjxzaT48dD5GaXJzdCBOYW1lPC90Pjwvc2k+PHNpPjx0Pkxhc3QgTmFtZTwvdD48L3NpPjxzaT48dD5EZXBhcnRtZW50PC90Pjwvc2k+PHNpPjx0PkJhc2ljIFNhbGFyeTwvdD48L3NpPjxzaT48dD5Ib3VzaW5nIEFsbG93YW5jZTwvdD48L3NpPjxzaT48dD5UcmFuc3BvcnQgQWxsb3dhbmNlPC90Pjwvc2k+PHNpPjx0Pk90aGVyIEFsbG93YW5jZXM8L3Q+PC9zaT48c2k+PHQ+RGVkdWN0aW9uczwvdD48L3NpPjxzaT48dD5OZXQgU2FsYXJ5PC90Pjwvc2k+PHNpPjx0Pk1vbnRoPC90Pjwvc2k+PHNpPjx0PlllYXI8L3Q+PC9zaT48c2k+PHQ+UGF5bWVudCBNZXRob2Q8L3Q+PC9zaT48c2k+PHQ+QmFuayBOYW1lPC90Pjwvc2k+PHNpPjx0PkFjY291bnQgTnVtYmVyPC90Pjwvc2k+Cjwvc3N0PlBLAQIUABQAAAAAAAAAAAAAANmxGZW8AgAAvAIAABMAAAAAAAAAAAAAAAAAAAAAAFtDb250ZW50X1R5cGVzXS54bWxQSwECFAAUAAAAAAAAAAAAAAB+b8CFKgEAACoBAAALAAAAAAAAAAAAAAAAAO0CAABfcmVscy8ucmVsc1BLAQIUABQAAAAAAAAAAAAAAF2R7QMnAQAAJwEAAA8AAAAAAAAAAAAAAAAAQAQAAHhsL3dvcmtib29rLnhtbFBLAQIUABQAAAAAAAAAAAAAAC/Tjym5AQAAuQEAABoAAAAAAAAAAAAAAAAAlAUAAHhsL19yZWxzL3dvcmtib29rLnhtbC5yZWxzUEsBAhQAFAAAAAAAAAAAAAAAjhtEsWQCAABkAgAAGAAAAAAAAAAAAAAAAACFBwAAeGwvd29ya3NoZWV0cy9zaGVldDEueG1sUEsBAhQAFAAAAAAAAAAAAAAAJcgO9ToCAAA6AgAAFAAAAAAAAAAAAAAAAAAfCgAAeGwvc2hhcmVkU3RyaW5ncy54bWxQSwUGAAAAAAYABgCTAQAAiwwAAAAA";

function b64ToBlob(b64: string, type: string) {
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return new Blob([buf], { type });
}

function downloadXlsx(filename: string) {
  const blob = b64ToBlob(XLSX_B64, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function exportEmployeesCSV(employees: Employee[]) {
  const headers = ["First Name","Last Name","Email","Type","Job Role","Team","Cadre","State","Country","Status","Termination Status","Department","Branch","Annual Salary","Category","Created At","Staff ID"];
  const rows = employees.map(e => [e.firstName, e.lastName, e.email, e.type, e.jobRole, e.team, e.cadre, e.state, e.country, e.status, e.terminationStatus, e.department, e.branch, e.annualSalary, e.category, e.createdAt, e.staffId]);
  const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "notchhr-employees.csv"; a.click();
  URL.revokeObjectURL(url);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const active = status === "Active Employee";
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap"
      style={{ background: active ? S.success50 : "var(--c-border-solid)", color: active ? S.success : C.tertiary400 }}>
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: active ? S.success : C.tertiary300 }} />
      {active ? "Active" : "Not Active"}
    </span>
  );
}

function TermBadge({ status }: { status: string }) {
  const active = status === "Active";
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap"
      style={{ background: active ? S.success50 : S.error50, color: active ? S.success : S.error }}>
      {status}
    </span>
  );
}

function ProfileBar({ pct }: { pct: number }) {
  const color = pct === 100 ? S.success : pct >= 80 ? C.purple : S.warning;
  return (
    <div className="flex items-center gap-2 min-w-[90px]">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--c-border-solid)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-[10px] font-semibold w-7 text-right tabular-nums" style={{ color }}>{pct}%</span>
    </div>
  );
}

function Cell({ value, mono = false }: { value: string; mono?: boolean }) {
  if (!value) return <span style={{ color: C.tertiary200 }}>—</span>;
  return <span className={mono ? "font-mono tracking-widest" : ""} style={{ color: mono ? C.tertiary300 : C.tertiary }}>{value}</span>;
}

// ─── Dropdown ─────────────────────────────────────────────────────────────────
type DItem = { label: string; group?: string; icon?: React.FC<{ size?: number; style?: React.CSSProperties }>; danger?: boolean; download?: boolean };

function Dropdown({ label, items, onSelect }:
  { label: string; items: DItem[]; onSelect: (item: DItem) => void }) {
  const [open, setOpen] = useState(false);
  const groups: { g: string; items: DItem[] }[] = [];
  items.forEach(item => {
    const g = item.group ?? "";
    const ex = groups.find(x => x.g === g);
    if (ex) ex.items.push(item); else groups.push({ g, items: [item] });
  });
  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-colors hover:opacity-90"
        style={{ background: C.purple100, color: C.purple, border: `1px solid ${C.purple200}` }}>
        {label} <ChevronDown size={12} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1.5 z-50 rounded-2xl border border-border shadow-xl py-1.5 min-w-[230px]"
            style={{ background: "var(--c-white)" }}>
            {groups.map(({ g, items: gi }, idx) => (
              <div key={idx}>
                {g && <div className="px-3 pt-2.5 pb-1 text-[9px] font-bold uppercase tracking-widest" style={{ color: C.tertiary300 }}>{g}</div>}
                {gi.map(item => (
                  <button key={item.label} onClick={() => { setOpen(false); onSelect(item); }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-left transition-colors hover:bg-muted"
                    style={{ color: item.danger ? S.error : C.tertiary }}>
                    {item.icon && <item.icon size={12} style={{ color: item.danger ? S.error : C.tertiary400 }} />}
                    <span className="flex-1">{item.label}</span>
                    {item.download && <Download size={10} style={{ color: C.tertiary300 }} />}
                  </button>
                ))}
                {idx < groups.length - 1 && <div className="my-1.5 border-t border-border" />}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Modal shell ──────────────────────────────────────────────────────────────
function Modal({ title, onClose, children, width = 480 }:
  { title: string; onClose: () => void; children: React.ReactNode; width?: number }) {
  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4" style={{ background: "var(--c-overlay)" }}>
      <div className="rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden"
        style={{ background: "var(--c-white)", width, maxHeight: "85vh" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <span className="text-[14px] font-bold" style={{ color: C.tertiary800 }}>{title}</span>
          <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center transition-colors hover:bg-muted">
            <X size={14} style={{ color: C.tertiary400 }} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

function MFooter({ onCancel, onConfirm, label = "Confirm", danger = false, loading = false }:
  { onCancel: () => void; onConfirm: () => void; label?: string; danger?: boolean; loading?: boolean }) {
  return (
    <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border flex-shrink-0">
      <button onClick={onCancel} className="px-4 py-1.5 rounded-xl text-[11px] font-semibold border border-border transition-colors hover:bg-muted" style={{ color: C.tertiary }}>Cancel</button>
      <button onClick={onConfirm} disabled={loading}
        className="px-4 py-1.5 rounded-xl text-[11px] font-semibold text-white transition-opacity"
        style={{ background: danger ? S.error : C.purple, opacity: loading ? 0.6 : 1 }}>
        {loading ? "Processing…" : label}
      </button>
    </div>
  );
}

function DropZone({ accept, hint, onFile }: { accept: string; hint: string; onFile: (f: File) => void }) {
  const [drag, setDrag] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const pick = (f: File) => { setFile(f); onFile(f); };
  return (
    <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) pick(f); }}
      onClick={() => ref.current?.click()}
      className="rounded-2xl border-2 border-dashed flex flex-col items-center gap-2 cursor-pointer transition-colors p-8"
      style={{ borderColor: drag ? C.purple : "var(--c-border-solid)", background: drag ? C.purple100 : "var(--c-bg)" }}>
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) pick(f); }} />
      <Upload size={22} style={{ color: C.purple }} />
      {file
        ? <span className="text-[11px] font-semibold" style={{ color: C.purple }}>{file.name}</span>
        : <>
            <span className="text-[12px] font-semibold" style={{ color: C.tertiary800 }}>Drop file here or click to browse</span>
            <span className="text-[10px]" style={{ color: C.tertiary400 }}>{hint}</span>
          </>
      }
    </div>
  );
}

function SuccessState({ msg, onClose }: { msg: string; onClose: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 px-8 py-10">
      <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: S.success50 }}>
        <CheckCircle2 size={28} style={{ color: S.success }} />
      </div>
      <div className="text-[13px] font-semibold text-center" style={{ color: C.tertiary800 }}>{msg}</div>
      <button onClick={onClose} className="px-6 py-2 rounded-xl text-[11px] font-semibold text-white" style={{ background: C.purple }}>Done</button>
    </div>
  );
}

// ─── Menu configs ──────────────────────────────────────────────────────────────
const BULK_ITEMS: DItem[] = [
  { label: "Add to branch",                          group: "Employee assignment",    icon: Building2       },
  { label: "Add to team",                            group: "Employee assignment",    icon: Users           },
  { label: "Add to salary scheme",                   group: "Employee assignment",    icon: DollarSign      },
  { label: "Assign license",                         group: "Employee administration",icon: CreditCard      },
  { label: "Verify bank accounts",                   group: "Employee administration",icon: CheckCheck      },
  { label: "Confirm employees",                      group: "Employee administration",icon: CheckCircle2    },
  { label: "Activate Employees",                     group: "Employee administration",icon: CheckCircle2    },
  { label: "Deactivate Employees",                   group: "Employee administration",icon: XCircle, danger: true },
  { label: "Validate RSA",                           group: "Employee administration",icon: FileText        },
  { label: "Custom salary template for nigeria",     group: "Salary templates",       icon: FileSpreadsheet, download: true },
  { label: "Custom salary template for ivory coast", group: "Salary templates",       icon: FileSpreadsheet, download: true },
];

const ACTION_ITEMS: DItem[] = [
  { label: "import data",          group: "Data",    icon: Upload   },
  { label: "Export data",          group: "Data",    icon: Download },
  { label: "Bulk edit",            group: "Editing", icon: Edit3    },
  { label: "upload custom salary", group: "Salary",  icon: DollarSign },
];

type ModalKind = "add-branch"|"add-team"|"add-salary"|"assign-license"|"verify-bank"|"confirm"|"activate"|"deactivate"|"validate-rsa"|"import"|"bulk-edit"|"upload-salary"|"success"|null;
type EmployeeFilterKey =
  | "status"
  | "gender"
  | "department"
  | "team"
  | "branch"
  | "jobRole"
  | "cadre"
  | "terminationStatus"
  | "type"
  | "category";
const EMPLOYEE_FILTER_META: Array<{ key: EmployeeFilterKey; label: string }> = [
  { key: "status", label: "Status" },
  { key: "gender", label: "Gender" },
  { key: "department", label: "Department" },
  { key: "team", label: "Team" },
  { key: "branch", label: "Branch" },
  { key: "jobRole", label: "Job Role" },
  { key: "cadre", label: "Cadre" },
  { key: "terminationStatus", label: "Termination Status" },
  { key: "type", label: "Type" },
  { key: "category", label: "Category" },
];
const EMPTY_EMPLOYEE_FILTERS: Record<EmployeeFilterKey, string> = {
  status: "All",
  gender: "All",
  department: "All",
  team: "All",
  branch: "All",
  jobRole: "All",
  cadre: "All",
  terminationStatus: "All",
  type: "All",
  category: "All",
};

// ─── Compact column width hints (px proportions for table-layout:fixed) ───────
const COMPACT_COL_W: Record<string, number> = {
  sel: 32, firstName: 108, lastName: 90, email: 152, type: 56,
  jobRole: 120, team: 88, cadre: 64, state: 58, country: 58,
  status: 80, termination: 84, department: 90, branch: 90,
  annualSalary: 90, category: 56, actions: 36,
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export function AllEmployeesPage({ onBack, onViewProfile, onAddEmployee, viewMode = "desktop", navigationControl, horizontalNavigation }: { onBack: () => void; onViewProfile?: (id: number) => void; onAddEmployee?: () => void; viewMode?: ViewMode; navigationControl?: React.ReactNode; horizontalNavigation?: React.ReactNode }) {
  const [search, setSearch]         = useState(() => sessionStorage.getItem("notchhr-all-employees-search") ?? "");
  const [selected, setSelected]     = useState<number[]>([]);
  const [rowMenu, setRowMenu]       = useState<number|null>(null);
  const [modal, setModal]           = useState<ModalKind>(null);
  const [modalMsg, setModalMsg]     = useState("");
  const [loading, setLoading]       = useState(false);
  const [filterOpen, setFO]         = useState(false);
  const [importFile, setImportFile] = useState<File|null>(null);
  const [salaryFile, setSalaryFile] = useState<File|null>(null);
  const [bulkDept, setBulkDept]     = useState("");
  const [bulkBranch, setBulkBranch] = useState("");
  const [noSelWarn, setNoSelWarn]   = useState(false);
  const [viewLayout, setViewLayout] = useState<"list"|"grid">(() => sessionStorage.getItem("notchhr-all-employees-layout") === "grid" ? "grid" : "list");
  const [gridSelectionMode, setGridSelectionMode] = useState(false);
  const [employeeFilters, setEmployeeFilters] = useState<Record<EmployeeFilterKey, string>>(() => {
    const storedStatus = sessionStorage.getItem("notchhr-all-employees-status");
    return {
      ...EMPTY_EMPLOYEE_FILTERS,
      status: storedStatus === "Active Employee" || storedStatus === "Inactive Employee" ? storedStatus : "All",
    };
  });

  // ── Pagination & sort ──────────────────────────────────────────────────────
  const [currentPage, setCurrentPage] = useState(() => {
    const stored = Number(sessionStorage.getItem("notchhr-all-employees-page"));
    return Number.isFinite(stored) && stored > 0 ? stored : 1;
  });
  const PAGE_SIZE = 10;
  const [sortKey, setSortKey]   = useState<string>("");
  const [sortDir, setSortDir]   = useState<"asc"|"desc">("asc");

  // ── Loading / error states ──────────────────────────────────────────────────
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [dataError, setDataError]         = useState<string|null>(null);
  const filtersHydrated = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingData(true);
    setDataError(null);
    const t = setTimeout(() => { if (!cancelled) setIsLoadingData(false); }, 500);
    return () => { cancelled = true; clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (!filtersHydrated.current) {
      filtersHydrated.current = true;
      return;
    }
    setCurrentPage(1);
  }, [search, employeeFilters]);
  useEffect(() => {
    sessionStorage.setItem("notchhr-all-employees-search", search);
    sessionStorage.setItem("notchhr-all-employees-status", employeeFilters.status);
    sessionStorage.setItem("notchhr-all-employees-layout", viewLayout);
    sessionStorage.setItem("notchhr-all-employees-page", String(currentPage));
  }, [search, employeeFilters.status, viewLayout, currentPage]);
  useEffect(() => {
    if (viewLayout !== "grid") setGridSelectionMode(false);
  }, [viewLayout]);

  // ── Table width mode with session persistence ──────────────────────────────
  const [tableWidth, setTableWidth] = useState<"compact"|"full">(() =>
    (sessionStorage.getItem("nthr-tw") as "compact"|"full") ?? "compact"
  );
  const setTW = (w: "compact"|"full") => { setTableWidth(w); sessionStorage.setItem("nthr-tw", w); };

  // ── Column resize (compact mode) ───────────────────────────────────────────
  const colW = useRef<Record<string, number>>({});
  const [, rerender] = useState(0);
  const getCW = (key: string) => colW.current[key] ?? COMPACT_COL_W[key] ?? 80;
  const startResize = (key: string, e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = getCW(key);
    const onMove = (mv: MouseEvent) => {
      colW.current[key] = Math.max(36, startW + mv.clientX - startX);
      rerender(n => n + 1);
    };
    const onUp = () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const filtered = EMPLOYEES.filter(e => {
    const q = search.toLowerCase();
    const matchQ = !q
      || e.firstName.toLowerCase().includes(q)
      || e.lastName.toLowerCase().includes(q)
      || e.email.toLowerCase().includes(q)
      || e.staffId.toLowerCase().includes(q)
      || e.jobRole.toLowerCase().includes(q)
      || e.department.toLowerCase().includes(q)
      || e.branch.toLowerCase().includes(q);
    const matchS = employeeFilters.status === "All" || e.status === employeeFilters.status;
    const matchAdditional = EMPLOYEE_FILTER_META.every(({ key }) =>
      employeeFilters[key] === "All" || e[key] === employeeFilters[key]
    );
    return matchQ && matchS && matchAdditional;
  });
  const employeeFilterOptions = EMPLOYEE_FILTER_META.reduce((options, { key }) => ({
    ...options,
    [key]: [...new Set(EMPLOYEES.map(employee => employee[key as keyof typeof employee]).filter(Boolean).map(String))].sort(),
  }), {} as Record<EmployeeFilterKey, string[]>);
  const activeEmployeeFilterCount = EMPLOYEE_FILTER_META.filter(({ key }) => employeeFilters[key] !== "All").length;

  // Sort
  const sorted = sortKey
    ? [...filtered].sort((a, b) => {
        const av = String(a[sortKey as keyof typeof a] ?? "").toLowerCase();
        const bv = String(b[sortKey as keyof typeof b] ?? "").toLowerCase();
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      })
    : filtered;

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage   = Math.min(currentPage, totalPages);
  const pageRows   = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const allSel = pageRows.length > 0 && pageRows.every(e => selected.includes(e.id));
  const toggleAll = () => allSel
    ? setSelected(s => s.filter(id => !pageRows.map(e => e.id).includes(id)))
    : setSelected(s => [...new Set([...s, ...pageRows.map(e => e.id)])]);
  const toggle = (id: number) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  const close = () => { setModal(null); setModalMsg(""); setLoading(false); setImportFile(null); setSalaryFile(null); setBulkDept(""); setBulkBranch(""); };
  const succeed = (msg: string) => { setLoading(false); setModal("success"); setModalMsg(msg); };
  const confirm = (msg: string) => { setLoading(true); setTimeout(() => succeed(msg), 900); };
  const needSel = () => { setNoSelWarn(true); setTimeout(() => setNoSelWarn(false), 2500); };

  const n = selected.length;
  const overallColumns = viewMode === "desktop"
    ? "repeat(4, minmax(0, 1fr))"
    : "repeat(2, minmax(0, 1fr))";
  const employeeStats = [
    { label: "Total Employees", value: EMPLOYEES.length, icon: Users, background: C.purple100, color: C.purple },
    { label: "Active Employees", value: EMPLOYEES.filter(employee => employee.status === "Active Employee").length, icon: CheckCircle2, background: S.success50, color: S.success },
    { label: "Inactive Employees", value: EMPLOYEES.filter(employee => employee.status === "Inactive Employee").length, icon: XCircle, background: S.error50, color: S.error },
    { label: "Complete Profiles", value: EMPLOYEES.filter(employee => employee.profile === 100).length, icon: CheckCheck, background: S.info50, color: S.info },
  ];

  const handleBulk = (item: DItem) => {
    if (item.label === "Custom salary template for nigeria")     { downloadXlsx("notchhr-salary-template-nigeria.xlsx"); return; }
    if (item.label === "Custom salary template for ivory coast") { downloadXlsx("notchhr-salary-template-ivory-coast.xlsx"); return; }
    if (n === 0) { needSel(); return; }
    const map: Record<string, ModalKind> = {
      "Add to branch": "add-branch", "Add to team": "add-team", "Add to salary scheme": "add-salary",
      "Assign license": "assign-license", "Verify bank accounts": "verify-bank", "Confirm employees": "confirm",
      "Activate Employees": "activate", "Deactivate Employees": "deactivate", "Validate RSA": "validate-rsa",
    };
    if (map[item.label]) setModal(map[item.label]);
  };

  const handleAction = (item: DItem) => {
    if (item.label === "Export data")          { exportEmployeesCSV(filtered); return; }
    if (item.label === "import data")          { setModal("import"); return; }
    if (item.label === "Bulk edit")            { if (n === 0) { needSel(); return; } setModal("bulk-edit"); return; }
    if (item.label === "upload custom salary") { setModal("upload-salary"); return; }
  };

  return (
    <div style={{ height: "100%", overflow: "hidden", background: "var(--c-bg)", display: "flex", flexDirection: "column" }}>

      {/* Header */}
      <div className={`flex-shrink-0 ${viewMode === "mobile" ? "px-3" : "px-6"} py-2`} style={{ background: "var(--c-white)", borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <button onClick={onBack} className="flex items-center gap-1 transition-opacity hover:opacity-60" style={{ color: C.tertiary400 }}>
              <span className="text-[10px] font-medium">Dashboard</span>
            </button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <button onClick={onBack} className="text-[13px] font-bold transition-opacity hover:opacity-60" style={{ color: C.tertiary800 }}>Employee</button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>All Employees</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className={`flex-1 flex flex-col ${viewMode === "mobile" ? "p-3" : "p-5"} gap-3 overflow-y-auto`}>

          <div className={`flex ${viewMode === "mobile" ? "flex-col" : "items-center justify-between"} gap-4 flex-shrink-0`}>
            <div className="min-w-0">
              <div className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary800 }}>All Employees</div>
              <p className="text-[11px] mt-1 leading-relaxed" style={{ color: C.tertiary400 }}>
                Review employee records, workforce status, and profile completion.
              </p>
            </div>
            <Button type="button" size="sm" onClick={onAddEmployee} className="h-8 text-[10px] flex-shrink-0">
              <UserPlus /> Add Employee
            </Button>
          </div>

          <section className="rounded-2xl border border-border p-3 mb-3 flex-shrink-0" style={{ background: C.white }}>
            <div className="text-[12px] font-bold mb-3" style={{ color: C.tertiary800 }}>Overall</div>
            <div className="grid gap-2.5" style={{ gridTemplateColumns: overallColumns }}>
              {employeeStats.map(stat => (
                <div key={stat.label} className="rounded-xl border border-border p-3 flex items-center gap-3" style={{ background: C.tertiary50 }}>
                  <div className="size-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: stat.background }}>
                    <stat.icon size={16} style={{ color: stat.color }} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[18px] font-bold leading-none mb-1.5" style={{ color: C.tertiary800 }}>{stat.value}</div>
                    <div className="text-[9px] font-medium leading-snug" style={{ color: C.tertiary400 }}>{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Toolbar */}
          <div className="flex items-center gap-2 flex-wrap flex-shrink-0 rounded-xl border border-border p-2" style={{ background: C.white }}>

            {/* Search */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border flex-1 min-w-[200px]" style={{ background: "var(--c-white)" }}>
              <Search size={13} style={{ color: C.tertiary300, flexShrink: 0 }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, staff ID, email, role, dept…"
                className="flex-1 text-[11px] bg-transparent outline-none min-w-0"
                style={{ color: C.tertiary, fontFamily: "Poppins" }} />
              {search && <button onClick={() => setSearch("")}><X size={11} style={{ color: C.tertiary300 }} /></button>}
            </div>

            <Button type="button" variant="soft" size="sm" onClick={() => setFO(open => !open)} aria-expanded={filterOpen}>
              <Filter /> Filter{activeEmployeeFilterCount ? ` (${activeEmployeeFilterCount})` : ""} <ChevronDown className={filterOpen ? "rotate-180" : ""} />
            </Button>

            <div className="flex-1" />

            {n > 0 && (
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg" style={{ background: C.tertiary100, color: C.tertiary400 }}>
                {n} selected
              </span>
            )}

            {viewLayout === "grid" && (
              gridSelectionMode ? (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-semibold" style={{ color: C.tertiary }}>
                    {n} selected
                  </span>
                  <Button type="button" variant="soft" size="sm" onClick={toggleAll}>
                    {allSel ? "Deselect All" : "Select All"}
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => {
                    setSelected([]);
                    setGridSelectionMode(false);
                  }}>
                    Cancel
                  </Button>
                  <Button type="button" variant="soft" size="sm" onClick={() => setGridSelectionMode(false)}>
                    Done
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="soft" size="sm" onClick={() => setGridSelectionMode(true)}>
                  <CheckCheck /> Select
                </Button>
              )
            )}

            {/* ── View toggle ── */}
            <div className="flex items-center rounded-xl border border-border overflow-hidden flex-shrink-0" style={{ background: "var(--c-white)" }}>
              <button
                onClick={() => setViewLayout("list")}
                className="w-8 h-8 flex items-center justify-center transition-colors"
                style={{ background: viewLayout === "list" ? C.tertiary100 : "transparent" }}
                title="List view"
              >
                <LayoutList size={14} style={{ color: C.tertiary400 }} />
              </button>
              <button
                onClick={() => setViewLayout("grid")}
                className="w-8 h-8 flex items-center justify-center transition-colors"
                style={{ background: viewLayout === "grid" ? C.tertiary100 : "transparent" }}
                title="Grid view"
              >
                <LayoutGrid size={14} style={{ color: C.tertiary400 }} />
              </button>
            </div>

            {viewLayout === "list" && (
              <div className="flex items-center rounded-xl border border-border overflow-hidden flex-shrink-0" style={{ background: "var(--c-white)" }}>
                <button onClick={() => setTW("compact")} className="px-3 h-8 text-[10px] font-semibold transition-colors whitespace-nowrap" style={{ background: tableWidth === "compact" ? C.tertiary100 : "transparent", color: C.tertiary400 }}>Compact</button>
                <div className="w-px h-4 flex-shrink-0" style={{ background: "var(--c-border-solid)" }} />
                <button onClick={() => setTW("full")} className="px-3 h-8 text-[10px] font-semibold transition-colors whitespace-nowrap" style={{ background: tableWidth === "full" ? C.tertiary100 : "transparent", color: C.tertiary400 }}>Full Width</button>
              </div>
            )}

            <Dropdown label="Bulk Actions" items={BULK_ITEMS} onSelect={handleBulk} />
            <Dropdown label="Actions" items={ACTION_ITEMS} onSelect={handleAction} />
          </div>

          {filterOpen && (
            <div className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-2 lg:grid-cols-4" style={{ background: C.white }}>
              {EMPLOYEE_FILTER_META.map(({ key, label }) => (
              <Select
                key={key}
                value={employeeFilters[key]}
                onValueChange={value => setEmployeeFilters(current => ({ ...current, [key]: value }))}
              >
                <SelectTrigger size="sm" className="w-full text-[10px]" aria-label={`Filter employees by ${label}`}>
                  <SelectValue placeholder={label} />
                </SelectTrigger>
                <SelectContent className="font-['Poppins']">
                  <SelectItem value="All">All {label}</SelectItem>
                  {employeeFilterOptions[key].map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                </SelectContent>
              </Select>
              ))}
              <div className="flex items-center gap-2 lg:col-span-4">
                <span className="text-[10px]" style={{ color: C.tertiary400 }}>
                  {activeEmployeeFilterCount ? `${activeEmployeeFilterCount} filters applied` : "Select one or more filters to refine the table."}
                </span>
                <Button type="button" variant="ghost" size="sm" className="ml-auto" disabled={!activeEmployeeFilterCount} onClick={() => setEmployeeFilters(EMPTY_EMPLOYEE_FILTERS)}>
                <X /> Clear filters ({activeEmployeeFilterCount})
              </Button>
              </div>
            </div>
          )}

          {/* ── Loading / Error states ── */}
          {dataError && (
            <ErrorState message={dataError} onRetry={() => { setDataError(null); setIsLoadingData(true); setTimeout(() => setIsLoadingData(false), 500); }} compact />
          )}

          {/* ── List view ── */}
          {viewLayout === "list" && (() => {
            const isC = tableWidth === "compact";
            const pad = isC ? "px-2 py-1.5" : "px-1.5 py-1.5";
            const thStyle = (key: string): React.CSSProperties => ({
              position: "relative",
              ...(isC ? { width: getCW(key), minWidth: getCW(key) } : {}),
            });
            const selBg = (isSel: boolean) => isSel ? "#440F7C0a" : "var(--c-white)";
            // Truncation style for compact cell content
            const trunc: React.CSSProperties = isC
              ? { overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }
              : { whiteSpace: "nowrap" };

            const SortIcon = ({ k }: { k: string }) => (
              <span className="ml-1 inline-flex flex-col" style={{ fontSize: 8, lineHeight: 1 }}>
                <span style={{ color: sortKey === k && sortDir === "asc" ? C.purple : C.tertiary200 }}>▲</span>
                <span style={{ color: sortKey === k && sortDir === "desc" ? C.purple : C.tertiary200 }}>▼</span>
              </span>
            );

            const Resizer = ({ k }: { k: string }) => isC ? (
              <div
                onMouseDown={e => startResize(k, e)}
                style={{ position: "absolute", right: 0, top: "20%", bottom: "20%", width: 3, cursor: "col-resize", borderRadius: 2, zIndex: 5 }}
                className="opacity-0 hover:opacity-100 transition-opacity"
                onMouseOver={e => (e.currentTarget.style.background = C.purple)}
                onMouseOut={e => (e.currentTarget.style.background = "transparent")}
              />
            ) : null;

            if (isC) {
              const compactHeaders = [
                { key: "firstName", label: "Employee", width: "20%" },
                { key: "email", label: "Email", width: "20%" },
                { key: "department", label: "Department", width: "12%" },
                { key: "jobRole", label: "Job Title", width: "14%" },
                { key: "type", label: "Employment Type", width: "11%" },
                { key: "branch", label: "Work Location", width: "11%" },
                { key: "status", label: "Status", width: "8%" },
                { key: "actions", label: "Actions", width: "4%" },
              ];

              return (
                <div className="rounded-2xl border border-border overflow-hidden flex-shrink-0" style={{ background: "var(--c-white)" }}>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse table-fixed" style={{ minWidth: 780 }}>
                      <colgroup>
                        {compactHeaders.map(header => <col key={header.key} style={{ width: header.width }} />)}
                      </colgroup>
                      <thead>
                        <tr className="border-b border-border" style={{ background: "var(--c-bg)" }}>
                          {compactHeaders.map(header => (
                            <th
                              key={header.key}
                              className={`px-3 py-2.5 text-[9px] font-bold uppercase tracking-wide whitespace-nowrap ${header.key === "actions" ? "text-right" : "text-left"} ${header.key === "actions" ? "" : "cursor-pointer select-none"}`}
                              style={{ color: C.tertiary300 }}
                              onClick={header.key === "actions" ? undefined : () => toggleSort(header.key)}
                            >
                              {header.key === "firstName" && (
                                <input
                                  type="checkbox"
                                  checked={allSel}
                                  onChange={toggleAll}
                                  onClick={event => event.stopPropagation()}
                                  className="w-3.5 h-3.5 rounded cursor-pointer align-middle mr-2"
                                  style={{ accentColor: C.purple }}
                                  aria-label="Select all employees on this page"
                                />
                              )}
                              {header.label}
                              {header.key !== "actions" && <SortIcon k={header.key} />}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingData ? (
                          <TableSkeleton rows={5} cols={8} />
                        ) : pageRows.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="px-4 py-12 text-center text-[12px]" style={{ color: C.tertiary300 }}>
                              No employees match your search.
                            </td>
                          </tr>
                        ) : pageRows.map((emp, index) => {
                          const isSelected = selected.includes(emp.id);
                          return (
                            <tr
                              key={emp.id}
                              tabIndex={0}
                              role="link"
                              aria-label={`Open ${emp.firstName} ${emp.lastName}'s profile`}
                              onClick={() => onViewProfile?.(emp.id)}
                              onKeyDown={event => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  onViewProfile?.(emp.id);
                                }
                              }}
                              className="cursor-pointer transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                              style={{
                                borderBottom: index < pageRows.length - 1 ? "1px solid var(--c-border-solid)" : "none",
                                background: isSelected ? "var(--c-purple-card-bg)" : "var(--c-white)",
                              }}
                            >
                              <td className="px-3 py-2.5">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggle(emp.id)}
                                    onClick={event => event.stopPropagation()}
                                    className="w-3.5 h-3.5 rounded cursor-pointer flex-shrink-0"
                                    style={{ accentColor: C.purple }}
                                    aria-label={`Select ${emp.firstName} ${emp.lastName}`}
                                  />
                                  <EmployeeAvatar name={`${emp.firstName} ${emp.lastName}`} src={emp.avatar} className="size-8 border border-border" />
                                  <div className="min-w-0">
                                    <div className="text-[11px] font-semibold truncate" style={{ color: C.tertiary800 }} title={`${emp.firstName} ${emp.lastName}`}>
                                      {emp.firstName} {emp.lastName}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-[10px]">
                                <div className="truncate" style={{ color: C.tertiary400 }} title={emp.email}>
                                  {emp.email}
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-[10px]">
                                <div className="truncate" style={{ color: C.tertiary }} title={emp.department || "—"}><Cell value={emp.department} /></div>
                              </td>
                              <td className="px-3 py-2.5 text-[10px]">
                                <div className="truncate" style={{ color: C.tertiary }} title={emp.jobRole || "—"}><Cell value={emp.jobRole} /></div>
                              </td>
                              <td className="px-3 py-2.5" onClick={event => event.stopPropagation()}>
                                <span className="inline-flex max-w-full px-2 py-0.5 rounded-md text-[9px] font-semibold truncate" style={{ background: C.purple100, color: C.purple }} title={emp.type}>
                                  {emp.type}
                                </span>
                              </td>
                              <td className="px-3 py-2.5 text-[10px]">
                                <div className="truncate" style={{ color: C.tertiary }} title={emp.branch || emp.state || "—"}>
                                  <Cell value={emp.branch || emp.state} />
                                </div>
                              </td>
                              <td className="px-3 py-2.5"><StatusBadge status={emp.status} /></td>
                              <td className="px-3 py-2.5" onClick={event => event.stopPropagation()}>
                                <div className="relative flex items-center justify-end">
                                  <button
                                    onClick={() => setRowMenu(rowMenu === emp.id ? null : emp.id)}
                                    className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-muted"
                                    aria-label={`Actions for ${emp.firstName} ${emp.lastName}`}
                                  >
                                    <MoreHorizontal size={14} style={{ color: C.tertiary300 }} />
                                  </button>
                                  {rowMenu === emp.id && (
                                    <>
                                      <div className="fixed inset-0 z-40" onClick={() => setRowMenu(null)} />
                                      <div className="absolute right-0 top-full mt-1 z-50 rounded-xl border border-border shadow-xl py-1 min-w-[150px]" style={{ background: "var(--c-white)" }}>
                                        <button
                                          className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-left transition-colors hover:bg-muted"
                                          style={{ color: C.tertiary }}
                                          onClick={() => { setRowMenu(null); onViewProfile?.(emp.id); }}
                                        >
                                          <Eye size={12} style={{ color: C.tertiary400 }} /> View Profile
                                        </button>
                                        <button
                                          className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-left transition-colors hover:bg-muted"
                                          style={{ color: C.tertiary }}
                                          onClick={() => setRowMenu(null)}
                                        >
                                          <Edit3 size={12} style={{ color: C.tertiary400 }} /> Edit Record
                                        </button>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                    <span className="text-[10px]" style={{ color: C.tertiary400 }}>
                      Showing {isLoadingData ? "…" : `${Math.min((safePage - 1) * PAGE_SIZE + 1, sorted.length)}–${Math.min(safePage * PAGE_SIZE, sorted.length)} of ${sorted.length}`} employees
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        disabled={safePage <= 1}
                        onClick={() => setCurrentPage(page => Math.max(1, page - 1))}
                        className="w-7 h-7 rounded-lg flex items-center justify-center border border-border transition-colors hover:bg-muted disabled:opacity-40"
                        aria-label="Previous employee page"
                      >
                        <ChevronLeft size={13} style={{ color: C.tertiary300 }} />
                      </button>
                      <span className="text-[11px] font-semibold px-2" style={{ color: C.tertiary }}>{safePage} of {totalPages}</span>
                      <button
                        disabled={safePage >= totalPages}
                        onClick={() => setCurrentPage(page => Math.min(totalPages, page + 1))}
                        className="w-7 h-7 rounded-lg flex items-center justify-center border border-border transition-colors hover:bg-muted disabled:opacity-40"
                        aria-label="Next employee page"
                      >
                        <ChevronRight size={13} style={{ color: C.tertiary300 }} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            const fullWidthColumns: Array<{ key: string; width?: number | string }> = [
              { key: "selection", width: 28 },
              { key: "firstName", width: 104 },
              { key: "lastName", width: 88 },
              { key: "email", width: 178 },
              { key: "type", width: 68 },
              { key: "jobRole", width: 176 },
              { key: "team", width: 120 },
              { key: "cadre", width: 88 },
              { key: "state", width: 72 },
              { key: "country", width: 80 },
              { key: "status", width: 112 },
              { key: "terminationStatus", width: 94 },
              { key: "department", width: 126 },
              { key: "branch", width: 118 },
              { key: "annualSalary", width: 108 },
              { key: "category", width: 78 },
              { key: "staffId", width: 94 },
              { key: "createdAt", width: 98 },
              { key: "actions", width: 40 },
            ];

            return (
              <div className="rounded-2xl border border-border overflow-hidden flex-shrink-0" style={{ background: "var(--c-white)" }}>
                <div className="overflow-x-auto">
                  <table className="border-collapse"
                    style={{
                      tableLayout: "auto",
                      width: "max-content",
                    }}
                  >
                    <colgroup>
                      {fullWidthColumns.map(column => <col key={column.key} style={{ width: column.width }} />)}
                    </colgroup>
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--c-border-solid)", background: "var(--c-bg)" }}>

                        {/* Checkbox — always sticky */}
                        <th className={`${pad} text-left sticky left-0 z-20`} style={{ ...thStyle("sel"), background: "var(--c-bg)" }}>
                          <input type="checkbox" checked={allSel} onChange={toggleAll} className="w-3.5 h-3.5 rounded cursor-pointer" style={{ accentColor: C.purple }} />
                          <Resizer k="sel" />
                        </th>

                        {/* First Name — sticky in full mode */}
                        <th className={`${pad} text-left text-[10px] font-bold uppercase tracking-normal whitespace-nowrap ${isC ? "" : "sticky z-20"}`}
                          style={{ ...thStyle("firstName"), color: C.tertiary300, ...(!isC ? { left: 28, background: "var(--c-bg)" } : {}) }}>
                          First Name
                          <Resizer k="firstName" />
                        </th>

                        {[
                          { k: "lastName",     label: "Last Name"     },
                          { k: "email",        label: "Email"         },
                          { k: "type",         label: "Type"          },
                          { k: "jobRole",      label: "Job Role"      },
                          { k: "team",         label: "Team"          },
                          { k: "cadre",        label: "Cadre"         },
                          { k: "state",        label: "State"         },
                          { k: "country",      label: "Country"       },
                          { k: "status",       label: "Status"        },
                          { k: "terminationStatus", label: "Termination" },
                          { k: "department",   label: "Department"    },
                          { k: "branch",       label: "Branch"        },
                          { k: "annualSalary", label: "Annual Salary" },
                          { k: "category",     label: "Category"      },
                          { k: "staffId",      label: "Employee ID"   },
                          { k: "createdAt",    label: "Date Joined"   },
                        ].map(({ k, label }) => (
                          <th key={k} className={`${pad} text-left text-[10px] font-bold uppercase tracking-normal whitespace-nowrap cursor-pointer select-none`}
                            style={{ ...thStyle(k), color: C.tertiary300 }}
                            onClick={() => toggleSort(k)}>
                            {label}<SortIcon k={k} />
                            <Resizer k={k} />
                          </th>
                        ))}

                        {/* Actions — sticky right in full mode */}
                        <th className={`${pad} text-right text-[10px] font-bold uppercase tracking-normal whitespace-nowrap`}
                          style={{ ...thStyle("actions"), color: C.tertiary300 }}>
                          Actions
                          <Resizer k="actions" />
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {isLoadingData ? (
                        <TableSkeleton rows={5} cols={19} />
                      ) : pageRows.length === 0 ? (
                        <tr><td colSpan={19} className="px-4 py-12 text-center text-[12px]" style={{ color: C.tertiary300 }}>No employees match your search.</td></tr>
                      ) : pageRows.map((emp, i) => {
                        const isSel = selected.includes(emp.id);
                        const rowBg = isSel ? "#440F7C0a" : "transparent";
                        return (
                          <tr
                            key={emp.id}
                            tabIndex={0}
                            role="link"
                            aria-label={`Open ${emp.firstName} ${emp.lastName}'s profile`}
                            onClick={() => onViewProfile?.(emp.id)}
                            onKeyDown={event => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                onViewProfile?.(emp.id);
                              }
                            }}
                            className="cursor-pointer transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                            style={{ borderBottom: i < pageRows.length - 1 ? "1px solid var(--c-border-solid)" : "none", background: rowBg }}
                          >

                            {/* Checkbox — sticky */}
                            <td className={`${pad} sticky left-0 z-10`} style={{ background: selBg(isSel) }} onClick={event => event.stopPropagation()}>
                              <input type="checkbox" checked={isSel} onChange={() => toggle(emp.id)} onClick={event => event.stopPropagation()} className="w-3.5 h-3.5 rounded cursor-pointer" style={{ accentColor: C.purple }} />
                            </td>

                            {/* First Name — sticky in full mode */}
                            <td className={`${pad} ${!isC ? "sticky z-10" : ""}`}
                              style={{ ...(!isC ? { left: 28, background: selBg(isSel) } : {}), ...trunc }}>
                              <div className="flex items-center gap-2">
                                <EmployeeAvatar name={`${emp.firstName} ${emp.lastName}`} src={emp.avatar} className="size-6 border border-accent" />
                                <span className="text-[11px] font-semibold" style={{ color: C.tertiary800, ...trunc }}
                                  title={emp.firstName}>{emp.firstName}</span>
                              </div>
                            </td>

                            <td className={`${pad} text-[11px]`} style={{ color: C.tertiary, ...trunc }} title={emp.lastName}>{emp.lastName}</td>
                            <td className={`${pad} text-[11px]`} style={{ color: C.tertiary400, ...trunc }} title={emp.email}>{emp.email}</td>
                            <td className={`${pad} text-[11px]`} style={trunc}>
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold" style={{ background: C.purple100, color: C.purple }}>{emp.type}</span>
                            </td>
                            <td className={`${pad} text-[11px]`} style={{ color: C.tertiary, ...trunc }} title={emp.jobRole || "—"}><Cell value={emp.jobRole} /></td>
                            <td className={`${pad} text-[11px]`} style={trunc} title={emp.team || "—"}><Cell value={emp.team} /></td>
                            <td className={`${pad} text-[11px]`} style={trunc} title={emp.cadre || "—"}><Cell value={emp.cadre} /></td>
                            <td className={`${pad} text-[11px]`} style={trunc} title={emp.state || "—"}><Cell value={emp.state} /></td>
                            <td className={`${pad} text-[11px]`} style={trunc} title={emp.country || "—"}><Cell value={emp.country} /></td>
                            <td className={`${pad}`} style={trunc}><StatusBadge status={emp.status} /></td>
                            <td className={`${pad}`} style={trunc}><TermBadge status={emp.terminationStatus} /></td>
                            <td className={`${pad} text-[11px]`} style={trunc} title={emp.department || "—"}><Cell value={emp.department} /></td>
                            <td className={`${pad} text-[11px]`} style={trunc} title={emp.branch || "—"}><Cell value={emp.branch} /></td>
                            <td className={`${pad} text-[11px] font-medium`} style={{ color: C.tertiary, ...trunc }} title={emp.annualSalary || "—"}><Cell value={emp.annualSalary} /></td>
                            <td className={`${pad} text-[11px]`} style={trunc} title={emp.category || "—"}><Cell value={emp.category} /></td>
                            <td className={`${pad} text-[11px]`} style={{ color: C.tertiary, ...trunc }}>{emp.staffId}</td>
                            <td className={`${pad} text-[11px]`} style={{ color: C.tertiary400, ...trunc }}>{emp.createdAt}</td>

                            {/* Actions */}
                            <td className={`${pad}`} onClick={event => event.stopPropagation()}>
                              <div className="relative flex items-center justify-end">
                                <button onClick={() => setRowMenu(rowMenu === emp.id ? null : emp.id)}
                                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-muted">
                                  <MoreHorizontal size={14} style={{ color: C.tertiary300 }} />
                                </button>
                                {rowMenu === emp.id && (
                                  <>
                                    <div className="fixed inset-0 z-40" onClick={() => setRowMenu(null)} />
                                    <div className="absolute right-0 top-full mt-1 z-50 rounded-xl border border-border shadow-xl py-1 min-w-[150px]" style={{ background: "var(--c-white)" }}>
                                      <button className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-left transition-colors hover:bg-muted" style={{ color: C.tertiary }}
                                        onClick={() => { setRowMenu(null); onViewProfile?.(emp.id); }}>
                                        <Eye size={12} style={{ color: C.tertiary400 }} /> View Profile
                                      </button>
                                      <button className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-left transition-colors hover:bg-muted" style={{ color: C.tertiary }}
                                        onClick={() => setRowMenu(null)}>
                                        <Edit3 size={12} style={{ color: C.tertiary400 }} /> Edit Record
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                  <span className="text-[10px]" style={{ color: C.tertiary400 }}>
                    Showing {isLoadingData ? "…" : `${Math.min((safePage - 1) * PAGE_SIZE + 1, sorted.length)}–${Math.min(safePage * PAGE_SIZE, sorted.length)} of ${sorted.length}`} employees
                  </span>
                  <div className="flex items-center gap-2">
                    <button disabled={safePage <= 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className="w-7 h-7 rounded-lg flex items-center justify-center border transition-colors disabled:opacity-40"
                      style={{ background: C.purple100, borderColor: C.purple200 }}>
                      <ChevronLeft size={13} style={{ color: C.purple }} />
                    </button>
                    <span className="text-[11px] font-semibold px-2" style={{ color: C.tertiary }}>{safePage} of {totalPages}</span>
                    <button disabled={safePage >= totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      className="w-7 h-7 rounded-lg flex items-center justify-center border transition-colors disabled:opacity-40"
                      style={{ background: C.purple100, borderColor: C.purple200 }}>
                      <ChevronRight size={13} style={{ color: C.purple }} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ── Grid view ── */}
          {viewLayout === "grid" && (
            <div>
              {isLoadingData ? (
                <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-border animate-pulse bg-gray-100" style={{ height: 200 }} />
                  ))}
                </div>
              ) : pageRows.length === 0 ? (
                <div className="rounded-2xl border border-border flex items-center justify-center py-16 text-[12px]" style={{ background: "var(--c-white)", color: C.tertiary300 }}>
                  No employees match your search.
                </div>
              ) : (
                <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
                  {pageRows.map(emp => {
                    const isSel = selected.includes(emp.id);
                    return (
                      <div key={emp.id}
                        tabIndex={gridSelectionMode ? -1 : 0}
                        role={gridSelectionMode ? undefined : "link"}
                        aria-label={gridSelectionMode ? undefined : `Open ${emp.firstName} ${emp.lastName}'s profile`}
                        onClick={() => {
                          if (!gridSelectionMode) onViewProfile?.(emp.id);
                        }}
                        onKeyDown={event => {
                          if (!gridSelectionMode && (event.key === "Enter" || event.key === " ")) {
                            event.preventDefault();
                            onViewProfile?.(emp.id);
                          }
                        }}
                        className={`rounded-2xl border flex flex-col overflow-hidden transition-all hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${gridSelectionMode ? "" : "cursor-pointer"}`}
                        style={{
                          background: "var(--c-white)",
                          borderColor: isSel ? C.purple : "var(--c-border-solid)",
                          boxShadow: isSel ? `0 0 0 2px ${C.purple}22` : undefined,
                        }}>

                        {/* Card header: avatar + selection + menu */}
                        <div className="flex items-start justify-between px-4 pt-4 pb-2">
                          <div className="flex items-center gap-2.5">
                            {gridSelectionMode && (
                              <div onClick={event => event.stopPropagation()}>
                              <Checkbox
                                checked={isSel}
                                onCheckedChange={() => toggle(emp.id)}
                                aria-label={`Select ${emp.firstName} ${emp.lastName}`}
                                className="mt-0.5"
                              />
                              </div>
                            )}
                            <EmployeeAvatar name={`${emp.firstName} ${emp.lastName}`} src={emp.avatar} className="size-10 border-2 border-border" />
                          </div>
                          <div className="relative" onClick={event => event.stopPropagation()}>
                            <button onClick={event => { event.stopPropagation(); setRowMenu(rowMenu === emp.id ? null : emp.id); }}
                              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-muted">
                              <MoreHorizontal size={14} style={{ color: C.tertiary300 }} />
                            </button>
                            {rowMenu === emp.id && (
                              <>
                                <div className="fixed inset-0 z-40" onClick={() => setRowMenu(null)} />
                                <div className="absolute right-0 top-full mt-1 z-50 rounded-xl border border-border shadow-xl py-1 min-w-[150px]" style={{ background: "var(--c-white)" }}>
                                  <button className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-left transition-colors hover:bg-muted" style={{ color: C.tertiary }} onClick={() => { setRowMenu(null); onViewProfile?.(emp.id); }}>
                                    <Eye size={12} style={{ color: C.tertiary400 }} /> View Profile
                                  </button>
                                  <button className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] text-left transition-colors hover:bg-muted" style={{ color: C.tertiary }} onClick={() => setRowMenu(null)}>
                                    <Edit3 size={12} style={{ color: C.tertiary400 }} /> Edit Record
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Name + status */}
                        <div className="px-4 pb-3 flex flex-col gap-1.5">
                          <span className="text-[12px] font-bold leading-tight" style={{ color: C.tertiary800 }}>
                            {emp.firstName} {emp.lastName}
                          </span>
                          <StatusBadge status={emp.status} />
                          {/* Profile bar */}
                          <div className="mt-1">
                            <ProfileBar pct={emp.profile} />
                          </div>
                        </div>

                        {/* Divider */}
                        <div className="border-t border-border mx-4" />

                        {/* Meta */}
                        <div className="px-4 py-3 flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[9px] font-semibold uppercase tracking-wide flex-shrink-0" style={{ color: C.tertiary300 }}>Monthly Salary</span>
                            <span className="text-[10px] font-mono tracking-widest" style={{ color: C.tertiary300 }}>{emp.salary}</span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[9px] font-semibold uppercase tracking-wide flex-shrink-0" style={{ color: C.tertiary300 }}>Staff ID</span>
                            <span className="text-[10px] font-medium" style={{ color: C.tertiary }}>{emp.staffId}</span>
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[9px] font-semibold uppercase tracking-wide flex-shrink-0 mt-0.5" style={{ color: C.tertiary300 }}>Email</span>
                            <span className="text-[9px] truncate text-right" style={{ color: C.tertiary400, maxWidth: "70%" }} title={emp.email}>{emp.email}</span>
                          </div>
                        </div>

                        {/* View Profile CTA */}
                        <div className="px-4 pb-4">
                          <button
                            onClick={event => { event.stopPropagation(); onViewProfile?.(emp.id); }}
                            className="w-full py-2 rounded-xl text-[11px] font-semibold transition-colors border"
                            style={{ background: C.purple100, color: C.purple, borderColor: `${C.purple}22` }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = C.purple; (e.currentTarget as HTMLButtonElement).style.color = "#fff"; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = C.purple100; (e.currentTarget as HTMLButtonElement).style.color = C.purple; }}
                          >
                            View Profile
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              <div className="flex items-center justify-between mt-3 px-1">
                <span className="text-[10px]" style={{ color: C.tertiary400 }}>
                  Showing {isLoadingData ? "…" : `${Math.min((safePage - 1) * PAGE_SIZE + 1, sorted.length)}–${Math.min(safePage * PAGE_SIZE, sorted.length)} of ${sorted.length}`} employees
                </span>
                <div className="flex items-center gap-2">
                  <button disabled={safePage <= 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="w-7 h-7 rounded-lg flex items-center justify-center border transition-colors disabled:opacity-40" style={{ background: C.purple100, borderColor: C.purple200 }}>
                    <ChevronLeft size={13} style={{ color: C.purple }} />
                  </button>
                  <span className="text-[11px] font-semibold px-2" style={{ color: C.tertiary }}>{safePage} of {totalPages}</span>
                  <button disabled={safePage >= totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="w-7 h-7 rounded-lg flex items-center justify-center border transition-colors disabled:opacity-40" style={{ background: C.purple100, borderColor: C.purple200 }}>
                    <ChevronRight size={13} style={{ color: C.purple }} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Modals ── */}
      {modal === "success" && (
        <Modal title="Done" onClose={close} width={380}><SuccessState msg={modalMsg} onClose={close} /></Modal>
      )}

      {modal === "add-branch" && (
        <Modal title="Add to Branch" onClose={close}>
          <div className="px-5 py-4 flex flex-col gap-4">
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>{n} employee(s) will be assigned to the selected branch.</p>
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary }}>Select Branch</span>
              <select className="px-3 py-2 rounded-xl border border-border text-[11px] outline-none" style={{ background: "var(--c-bg)", color: C.tertiary, fontFamily: "Poppins" }}>
                <option>Head Office — Lagos</option><option>Abuja Branch</option><option>Port Harcourt Branch</option>
              </select>
            </label>
          </div>
          <MFooter onCancel={close} onConfirm={() => confirm(`${n} employee(s) added to branch.`)} label="Assign" loading={loading} />
        </Modal>
      )}

      {modal === "add-team" && (
        <Modal title="Add to Team" onClose={close}>
          <div className="px-5 py-4 flex flex-col gap-4">
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>{n} employee(s) will be added to the selected team.</p>
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary }}>Select Team</span>
              <select className="px-3 py-2 rounded-xl border border-border text-[11px] outline-none" style={{ background: "var(--c-bg)", color: C.tertiary, fontFamily: "Poppins" }}>
                <option>Engineering Squad A</option><option>Design Team</option><option>Finance Team</option><option>HR Operations</option>
              </select>
            </label>
          </div>
          <MFooter onCancel={close} onConfirm={() => confirm(`${n} employee(s) added to team.`)} label="Add to Team" loading={loading} />
        </Modal>
      )}

      {modal === "add-salary" && (
        <Modal title="Add to Salary Scheme" onClose={close}>
          <div className="px-5 py-4 flex flex-col gap-4">
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>{n} employee(s) will be enrolled in the selected salary scheme.</p>
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary }}>Select Salary Scheme</span>
              <select className="px-3 py-2 rounded-xl border border-border text-[11px] outline-none" style={{ background: "var(--c-bg)", color: C.tertiary, fontFamily: "Poppins" }}>
                <option>Standard Grade A</option><option>Management Scale</option><option>Executive Package</option><option>Contract Staff</option>
              </select>
            </label>
          </div>
          <MFooter onCancel={close} onConfirm={() => confirm(`${n} employee(s) assigned to salary scheme.`)} label="Assign Scheme" loading={loading} />
        </Modal>
      )}

      {modal === "assign-license" && (
        <Modal title="Assign License" onClose={close}>
          <div className="px-5 py-4 flex flex-col gap-3">
            <div className="rounded-xl p-3 flex items-center gap-2" style={{ background: S.warning50, border: `1px solid ${S.warning100}` }}>
              <AlertTriangle size={14} style={{ color: S.warning, flexShrink: 0 }} />
              <span className="text-[10px]" style={{ color: S.warning }}>You have <strong>42 licenses</strong>. You need <strong>212 licenses</strong> for all employees.</span>
            </div>
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>Assign a license to {n} selected employee(s). This will consume {n} of your remaining licenses.</p>
          </div>
          <MFooter onCancel={close} onConfirm={() => confirm(`License assigned to ${n} employee(s).`)} label="Assign License" loading={loading} />
        </Modal>
      )}

      {modal === "verify-bank" && (
        <Modal title="Verify Bank Accounts" onClose={close}>
          <div className="px-5 py-4"><p className="text-[11px]" style={{ color: C.tertiary400 }}>Initiate bank account verification for {n} selected employee(s). They will receive a verification request via email.</p></div>
          <MFooter onCancel={close} onConfirm={() => confirm(`Verification initiated for ${n} employee(s).`)} label="Send Verification" loading={loading} />
        </Modal>
      )}

      {modal === "confirm" && (
        <Modal title="Confirm Employees" onClose={close}>
          <div className="px-5 py-4"><p className="text-[11px]" style={{ color: C.tertiary400 }}>Confirm {n} selected employee(s) in your organisation.</p></div>
          <MFooter onCancel={close} onConfirm={() => confirm(`${n} employee(s) confirmed.`)} label="Confirm" loading={loading} />
        </Modal>
      )}

      {modal === "activate" && (
        <Modal title="Activate Employees" onClose={close}>
          <div className="px-5 py-4"><p className="text-[11px]" style={{ color: C.tertiary400 }}>Activate {n} selected employee(s)? They will gain system access.</p></div>
          <MFooter onCancel={close} onConfirm={() => confirm(`${n} employee(s) activated.`)} label="Activate" loading={loading} />
        </Modal>
      )}

      {modal === "deactivate" && (
        <Modal title="Deactivate Employees" onClose={close}>
          <div className="px-5 py-4 flex flex-col gap-3">
            <div className="rounded-xl p-3 flex items-center gap-2" style={{ background: S.error50, border: `1px solid ${S.error100}` }}>
              <AlertTriangle size={14} style={{ color: S.error, flexShrink: 0 }} />
              <span className="text-[10px]" style={{ color: S.error }}>This will remove system access for the selected employees.</span>
            </div>
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>Deactivate {n} selected employee(s)?</p>
          </div>
          <MFooter onCancel={close} onConfirm={() => confirm(`${n} employee(s) deactivated.`)} label="Deactivate" danger loading={loading} />
        </Modal>
      )}

      {modal === "validate-rsa" && (
        <Modal title="Validate RSA" onClose={close}>
          <div className="px-5 py-4"><p className="text-[11px]" style={{ color: C.tertiary400 }}>Submit RSA validation request for {n} selected employee(s).</p></div>
          <MFooter onCancel={close} onConfirm={() => confirm(`RSA validation submitted for ${n} employee(s).`)} label="Validate" loading={loading} />
        </Modal>
      )}

      {modal === "import" && (
        <Modal title="Import Employee Data" onClose={close} width={500}>
          <div className="px-5 py-4 flex flex-col gap-4">
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>Upload a CSV or Excel file containing employee records.</p>
            <DropZone accept=".csv,.xlsx,.xls" hint="Accepted: .csv, .xlsx, .xls" onFile={f => setImportFile(f)} />
            {importFile && (
              <div className="rounded-xl px-3 py-2 flex items-center gap-2" style={{ background: S.success50, border: `1px solid ${S.success100}` }}>
                <FileSpreadsheet size={13} style={{ color: S.success }} />
                <span className="text-[11px] font-medium" style={{ color: S.success }}>{importFile.name} — ready to import</span>
              </div>
            )}
          </div>
          <MFooter onCancel={close} onConfirm={() => { if (!importFile) return; setLoading(true); setTimeout(() => succeed("Employee data imported successfully."), 1200); }} label="Import" loading={loading} />
        </Modal>
      )}

      {modal === "bulk-edit" && (
        <Modal title="Bulk Edit Employees" onClose={close}>
          <div className="px-5 py-4 flex flex-col gap-4">
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>Editing {n} selected employee(s). Only filled fields will be updated.</p>
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary }}>Department</span>
              <input value={bulkDept} onChange={e => setBulkDept(e.target.value)} placeholder="Leave blank to keep existing"
                className="px-3 py-2 rounded-xl border border-border text-[11px] outline-none" style={{ background: "var(--c-bg)", color: C.tertiary, fontFamily: "Poppins" }} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary }}>Branch</span>
              <input value={bulkBranch} onChange={e => setBulkBranch(e.target.value)} placeholder="Leave blank to keep existing"
                className="px-3 py-2 rounded-xl border border-border text-[11px] outline-none" style={{ background: "var(--c-bg)", color: C.tertiary, fontFamily: "Poppins" }} />
            </label>
          </div>
          <MFooter onCancel={close} onConfirm={() => confirm(`${n} employee(s) updated.`)} label="Apply Changes" loading={loading} />
        </Modal>
      )}

      {modal === "upload-salary" && (
        <Modal title="Upload Custom Salary" onClose={close} width={500}>
          <div className="px-5 py-4 flex flex-col gap-4">
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>Upload a custom salary file (.xlsx, .xls, .csv). Salary values are processed securely and will not be displayed.</p>
            <DropZone accept=".xlsx,.xls,.csv" hint="Accepted: .xlsx, .xls, .csv" onFile={f => setSalaryFile(f)} />
            {salaryFile && (
              <div className="rounded-xl px-3 py-2 flex items-center gap-2" style={{ background: S.success50, border: `1px solid ${S.success100}` }}>
                <FileSpreadsheet size={13} style={{ color: S.success }} />
                <span className="text-[11px] font-medium" style={{ color: S.success }}>{salaryFile.name} — ready to upload</span>
              </div>
            )}
          </div>
          <MFooter onCancel={close} onConfirm={() => { if (!salaryFile) return; setLoading(true); setTimeout(() => succeed("Salary file uploaded and queued for processing."), 1200); }} label="Upload" loading={loading} />
        </Modal>
      )}

      {/* No-selection warning */}
      {noSelWarn && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] rounded-2xl px-5 py-3 shadow-xl border border-border flex items-center gap-2"
          style={{ background: "var(--c-white)" }}>
          <AlertTriangle size={14} style={{ color: S.warning }} />
          <span className="text-[11px] font-medium" style={{ color: C.tertiary }}>Select employees to use this bulk action.</span>
        </div>
      )}
    </div>
  );
}
