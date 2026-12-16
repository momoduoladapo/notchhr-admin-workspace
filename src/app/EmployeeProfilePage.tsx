import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { BackButton } from "./components/BackButton";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Circle,
  ClipboardCheck,
  CreditCard,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Facebook,
  FileText,
  CheckCircle2,
  Instagram,
  Linkedin,
  MessageCircle,
  MoreHorizontal,
  Music2,
  Plus,
  Send,
  Target,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
  AtSign,
} from "lucide-react";
import { Button } from "./components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { Input } from "./components/ui/input";
import { Checkbox } from "./components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
import { Textarea } from "./components/ui/textarea";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { CADRE_NAMES, EMPLOYEES, employeeById, formatDate, leaveOn, onboardingStage } from "./workforce";
import { saveEmployeeSalary, updateEmployee, useEmployeeChanges, withChanges } from "./employeeStore";
import { buildEmployeeHistory, type HistoryChange } from "./employeeHistory";
import { AddEmployeePage, type EmployeeFormValues } from "./AddEmployeePage";
import type { BranchRecord } from "./branches";
import { departmentEmployeeIds, type DepartmentRecord } from "./departments";
import type { TeamRecord } from "./teams";
import type { BusinessUnitRecord } from "./businessUnits";
import type { DivisionRecord } from "./divisions";
import { NOT_RECORDED, UNCLASSIFIED, employmentTypeOf } from "./employmentType";
import { toast } from "./lib/toast";
import {
  readEmployeeProfileReference,
  type EmployeeProfileReference,
} from "./employeeProfileNavigation";
import { createEmployeeProfileData, type ProfileLoan } from "./employeeProfileData";
import { ProfileCompensationRecords } from "./CompensationRecords";
import { stepLabel, type CadreRecord } from "./cadres";
import { SetupSalaryPage, type SalarySetupResult } from "./SetupSalaryDialog";
import { EmployeeProfileSubpage, type ProfileSubpage } from "./EmployeeProfileSubpages";
import type { SalarySetup } from "./salarySetup";
import { formatKobo, nairaToKobo } from "./money";
import { AcrossNotchHR } from "./concept-shared/AcrossNotchHR";
import { C, S, type ViewMode } from "./tokens";
import { useScreenViewMode } from "./attendance-concept/ui/kit";

type SocialField = "linkedin" | "facebook" | "instagram" | "tiktok" | "x";
type Biodata = {
  phone: string;
  email: string;
  birthday: string;
  address: string;
  gender: string;
  linkedin: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  x: string;
};
type Competency = { id: number; competency: string; proficiency: string; experience: string };
type Academic = { id: number; institution: string; qualification: string; course: string; year: string };
type Work = { id: number; organisation: string; jobRole: string; period: string; supplied?: boolean };
type EditorKind = "competency" | "academic" | "work";
type EditorState = { kind: EditorKind; index?: number } | null;
type DeleteState = { kind: "competency" | "academic" | "work"; index: number; label: string } | null;
type ActionItem = { label: string; icon: React.ElementType; onSelect: () => void; danger?: boolean };
// Every profile shows the same tabs. Outsourced employees are paid by their
// vendor, so these tabs state that instead of showing company payroll figures.
const FULLTIME_ONLY_TABS: readonly CompensationTab[] = ["salary", "tax", "pension", "taxRelief"];
const VENDOR_PAID_ROWS: Record<string, readonly string[]> = {
  salary: ["Monthly Gross Salary", "Gross Salary", "Payment Frequency", "Payment Method"],
  tax: ["PAYE Tax", "Annual Tax"],
  pension: ["Pension Contribution", "Pension Fund Administrator"],
  taxRelief: ["Tax Relief"],
};
const COMPENSATION_TABS: ReadonlyArray<{ value: CompensationTab; label: string }> = [
  { value: "salary", label: "Salary" },
  { value: "tax", label: "Tax" },
  { value: "pension", label: "Pension" },
  { value: "loans", label: "Loans" },
  { value: "benefits", label: "Benefits" },
  { value: "bonuses", label: "Bonuses" },
  { value: "deductions", label: "Deductions" },
  { value: "taxRelief", label: "Tax Relief" },
];
type CompensationTab = "salary" | "tax" | "pension" | "loans" | "benefits" | "bonuses" | "deductions" | "taxRelief";
type LoanRecord = ProfileLoan;
type SalaryConfiguration = {
  basic: number;
  housing: number;
  transport: number;
  other: number;
  deductions: number;
  frequency: string;
  method: string;
  bank: string;
  accountNumber: string;
  setup?: SalarySetup;
};
type ChatMessage = { id: number; direction: "incoming" | "outgoing"; text: string; sentAt: string };
type RelationshipEmployee = { id: number; name: string; role: string; department: string };
type TeamAction = "assign-manager" | "remove-manager" | "assign-subordinates" | "remove-subordinates" | null;

const EMPTY_LOAN_DRAFT = {
  loanType: "Personal Loan",
  loanAmount: "",
  repaymentAmount: "",
  outstandingBalance: "",
  startDate: "",
  status: "Active" as ProfileLoan["status"],
};

// Salary inputs accept two decimal places, so prefilled amounts are rounded to the kobo.
const kobo = (value: number) => String(Math.round(value * 100) / 100);
/** "25 Nov 2026" — history records hold a date only (read as a local date, so it never shifts a day). */
const formatHistoryDate = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
/** A history value for display: dates read as dates; nothing recorded reads as "None". */
const historyValue = (entry: HistoryChange, value: string) => !value ? "None" : entry.change === "Employment Date" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatHistoryDate(value) : value;
const formatNaira = (value: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 2 }).format(value);

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SOCIAL_PROFILES: ReadonlyArray<{ field: SocialField; label: string; icon: React.ElementType }> = [
  { field: "linkedin", label: "LinkedIn", icon: Linkedin },
  { field: "facebook", label: "Facebook", icon: Facebook },
  { field: "instagram", label: "Instagram", icon: Instagram },
  { field: "tiktok", label: "TikTok", icon: Music2 },
  { field: "x", label: "X", icon: AtSign },
];

const LEAVE_COLORS = [C.magenta, C.purple, S.success];

function isSafeSocialUrl(value: string) {
  if (!value.trim()) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

const EMPLOYEE_ACTIVITIES = [
  ["Profile updated", "Employee biodata was reviewed"],
  ["Training enrolled", "Workplace Safety"],
  ["Leave request", "Casual Leave submitted"],
  ["Document acknowledged", "Workplace Policy"],
];

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-border p-4 ${className}`} style={{ background: C.white }}>{children}</section>;
}

function SectionHead({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <h2 className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>{title}</h2>
      </div>
      {action}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-border py-2.5 last:border-0">
      <span className="flex-shrink-0 text-[10px] font-semibold" style={{ color: C.tertiary300 }}>{label}</span>
      <span className="min-w-0 text-right text-[11px] font-medium" style={{ color: C.tertiary400 }}>{value}</span>
    </div>
  );
}

function InlineInfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 border-b border-border py-2.5 last:border-0">
      <span className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>{label}:</span>
      <span className="break-words text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{value}</span>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-border py-2.5">
      <div className="flex-shrink-0 text-[10px] font-semibold" style={{ color: C.tertiary300 }}>{label}</div>
      <div className="min-w-0 break-words text-right text-[11px] font-medium" style={{ color: C.tertiary400 }}>{value}</div>
    </div>
  );
}

function Status({ value }: { value: string }) {
  const approved = ["Approved", "Processed", "Completed", "Present", "Active", "Resolved", "Paid", "Repaid", "Remitted", "Assigned", "Issued", "Applied"].includes(value);
  const pending = ["Pending", "In Progress", "Scheduled", "Pending Remittance"].includes(value);
  return (
    <span className="inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold" style={{
      background: approved ? S.success50 : pending ? S.warning50 : S.error50,
      color: approved ? S.success : pending ? S.warning : S.error,
    }}>{value}</span>
  );
}

function Modal({ title, children, onClose, width = 620 }: { title: string; children: ReactNode; onClose: () => void; width?: number }) {
  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4" style={{ background: "var(--c-overlay)" }}>
      <div className="light-surface flex max-h-[88vh] w-full flex-col overflow-hidden rounded-2xl border border-border shadow-2xl" style={{ background: C.white, maxWidth: width }}>
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="text-[14px] font-bold" style={{ color: C.tertiary400 }}>{title}</h3>
          <Button type="button" variant="ghost" size="icon" className="size-7" onClick={onClose} aria-label="Close"><X /></Button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function DataTable({
  columns,
  rows,
  fullWidth = false,
  fitContainer = false,
  allowWidthToggle = true,
}: {
  columns: readonly string[];
  rows: readonly (readonly ReactNode[])[];
  fullWidth?: boolean;
  fitContainer?: boolean;
  allowWidthToggle?: boolean;
}) {
  const [widthMode, setWidthMode] = useState<"compact" | "full">(fullWidth ? "full" : "compact");
  const minimumWidth = columns.length >= 7 ? "min-w-[1120px]" : columns.length >= 5 ? "min-w-[900px]" : "min-w-[720px]";
  const expanded = allowWidthToggle && widthMode === "full";
  const compactMinimum = columns.length >= 7 ? "@max-[719px]:min-w-[720px]" : columns.length >= 5 ? "@max-[559px]:min-w-[560px]" : "";

  return (
    <div>
      {allowWidthToggle && <div className="mb-2 flex justify-end">
        <div className="flex items-center overflow-hidden rounded-lg border border-border" style={{ background: C.white }}>
          <Button type="button" variant={widthMode === "compact" ? "soft" : "ghost"} size="sm" className="h-7 rounded-none text-[9px]" onClick={() => setWidthMode("compact")}>Compact</Button>
          <Button type="button" variant={widthMode === "full" ? "soft" : "ghost"} size="sm" className="h-7 rounded-none text-[9px]" onClick={() => setWidthMode("full")}>Full Width</Button>
        </div>
      </div>}
      {/* Compact fits the table to its card. In a narrow card (a phone or tablet) that squeezed 5+ columns until the
          headings overlapped, so below the width the columns need, Compact keeps that width and scrolls sideways.
          Wider cards (every desktop table) are unchanged. */}
      <div className={`${fitContainer && !expanded ? "overflow-visible" : "@container overflow-x-auto"} rounded-xl border border-border`}>
        <table className={`${fitContainer && !expanded ? "w-full table-fixed" : expanded ? `w-full ${minimumWidth} table-auto` : `w-full table-fixed ${compactMinimum}`} border-collapse`}>
          <thead><tr style={{ background: C.tertiary50 }}>{columns.map(column => <th key={column} className={`px-3 py-2.5 text-left text-[10px] font-bold uppercase tracking-wide ${expanded ? "whitespace-nowrap" : ""}`} style={{ color: C.tertiary400 }}>{column}</th>)}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={index} className="border-t border-border">{row.map((cell, cellIndex) => <td key={cellIndex} className={`px-3 py-2.5 text-[11px] ${expanded ? "whitespace-nowrap" : "overflow-hidden text-ellipsis"}`} style={{ color: C.tertiary }}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function TablePagination({
  page,
  pages,
  onChange,
  label,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  label: string;
}) {
  return (
    <nav className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2" aria-label={`${label} pagination`}>
      <span className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>Page {page} of {pages}</span>
      <div className="flex items-center gap-1">
        <Button type="button" variant="soft" size="sm" className="h-7 text-[9px]" disabled={page <= 1} onClick={() => onChange(Math.max(1, page - 1))}><ChevronLeft /> Previous</Button>
        <Button type="button" variant="soft" size="sm" className="h-7 text-[9px]" disabled={page >= pages} onClick={() => onChange(Math.min(pages, page + 1))}>Next <ChevronRight /></Button>
      </div>
    </nav>
  );
}

function ActionDropdown({ label = "Actions", items }: { label?: string; items: ActionItem[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-[76px] overflow-hidden px-2"
          aria-label={label}
        >
          <MoreHorizontal className="flex-shrink-0" />
          <span className="max-w-12 overflow-hidden text-[10px] font-semibold">Actions</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {items.map(item => (
          <DropdownMenuItem key={item.label} variant={item.danger ? "destructive" : "default"} onSelect={item.onSelect}>
            <item.icon /> {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TabHeader({
  tabs,
  value,
  onChange,
  action,
  cardHeader = false,
}: {
  tabs: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  action?: ReactNode;
  cardHeader?: boolean;
}) {
  return (
    <div
      role="tablist"
      className={`flex min-h-[45px] items-end overflow-x-auto border-b border-border px-2 ${
        cardHeader ? "-mx-4 -mt-4 mb-2" : "mb-3"
      }`}
    >
      {tabs.map(tab => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className="flex-shrink-0 border-b-2 px-4 py-2.5 text-[11px] font-semibold"
          style={{ borderColor: value === tab.value ? C.magenta : "transparent", color: value === tab.value ? C.magenta : C.tertiary400 }}
        >
          {tab.label}
        </button>
      ))}
      {action && <div className="ml-auto flex-shrink-0 self-center">{action}</div>}
    </div>
  );
}

function TaxPensionTabs({
  value,
  onChange,
  action,
  cardHeader = false,
}: {
  value: "tax" | "pension";
  onChange: (value: "tax" | "pension") => void;
  action?: ReactNode;
  cardHeader?: boolean;
}) {
  return (
    <TabHeader
      tabs={[{ value: "tax", label: "Tax" }, { value: "pension", label: "Pension" }]}
      value={value}
      onChange={tab => onChange(tab as "tax" | "pension")}
      action={action}
      cardHeader={cardHeader}
    />
  );
}

function AttendanceBarChart({ values }: { values: readonly number[] }) {
  return (
    <div className="flex min-h-[280px] flex-1 gap-2" aria-label="Attendance hours from Monday to Sunday">
      <div className="flex w-6 flex-col justify-between pb-6 text-right text-[8px] font-medium" style={{ color: C.tertiary400 }}>
        {Array.from({ length: 10 }, (_, index) => (1 - index / 10).toFixed(1)).map(tick => <span key={tick}>{tick}</span>)}
      </div>
      <div className="relative min-w-0 flex-1">
        <div
          className="absolute inset-x-0 bottom-6 top-0 rounded-lg"
          style={{
            backgroundImage: "repeating-linear-gradient(to bottom, var(--c-border-solid) 0, var(--c-border-solid) 1px, transparent 1px, transparent 10%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-6 top-0 flex items-end gap-2 px-2">
          {values.map((value, index) => (
            <div key={WEEKDAYS[index]} className="flex h-full min-w-0 flex-1 items-end justify-center">
              <div
                className="w-full max-w-7 rounded-t-md transition-[height] duration-300"
                style={{
                  height: `${value * 100}%`,
                  minHeight: 4,
                  background: `linear-gradient(180deg, ${C.magenta}, ${C.purple})`,
                  boxShadow: "0 4px 10px rgba(68,15,124,0.14)",
                }}
                title={`${WEEKDAYS[index]}: ${value.toFixed(1)} hours`}
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex gap-2 px-2">
          {WEEKDAYS.map(day => <span key={day} className="min-w-0 flex-1 text-center text-[8px] font-semibold" style={{ color: C.tertiary400 }}>{day}</span>)}
        </div>
      </div>
    </div>
  );
}

function AnnualLeaveChart({ balances }: { balances: ReadonlyArray<{ type: string; used: number; total: number }> }) {
  const leaveDays = 20;
  const daysInYear = 365;
  const leaveAngle = (leaveDays / daysInYear) * 360;

  return (
    <div>
      <div className="flex min-h-[190px] flex-col items-center justify-center gap-5 sm:flex-row">
        <div
          className="relative flex size-[142px] flex-shrink-0 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(${C.magenta} 0deg ${leaveAngle}deg, ${C.purple100} ${leaveAngle}deg 360deg)`,
            boxShadow: "inset 0 0 0 1px var(--c-border-solid), 0 8px 24px rgba(68,15,124,0.08)",
          }}
          role="img"
          aria-label="20 leave days out of 365 days in the year"
        >
          <div className="flex size-[102px] flex-col items-center justify-center rounded-full border border-border" style={{ background: C.white }}>
            <strong className="text-[25px] leading-none" style={{ color: C.purple }}>20</strong>
            <span className="mt-1 text-[9px] font-semibold" style={{ color: C.tertiary400 }}>leave days</span>
          </div>
        </div>
        <div className="grid min-w-[132px] gap-3">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full" style={{ background: C.magenta }} />
            <div>
              <div className="text-[11px] font-bold" style={{ color: C.tertiary400 }}>20 days</div>
              <div className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>Leave days</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full" style={{ background: C.purple100, border: "1px solid var(--c-purple200)" }} />
            <div>
              <div className="text-[11px] font-bold" style={{ color: C.tertiary400 }}>365 days</div>
              <div className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>Days in a year</div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid gap-3 border-t border-border pt-4">
        {balances.map((balance, index) => {
          const item = { ...balance, color: LEAVE_COLORS[index % LEAVE_COLORS.length] };
          const remaining = item.total - item.used;
          const usedPercentage = item.total === 0 ? 0 : (item.used / item.total) * 100;
          return (
            <div key={item.type}>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full" style={{ background: item.color }} />
                  <span className="text-[9px] font-semibold" style={{ color: C.tertiary400 }}>{item.type}</span>
                </div>
                <span className="text-[8px] font-medium" style={{ color: C.tertiary400 }}>
                  {item.used} used · {remaining} remaining
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full" style={{ background: C.tertiary100 }}>
                <div className="h-full rounded-full" style={{ width: `${usedPercentage}%`, background: item.color }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


export function EmployeeProfilePage({ employeeId, managing = false, settingUpSalary = false, onSetupSalary, onAllEmployees, subpage, onOpenSubpage, onEmployeeHome, onProfilePage, manageFocus, onManage, onCloseManage, onBack, onViewEmployee, branches = [], divisions = [], businessUnits = [], departments = [], teams = [], cadres, onAssignStructures, viewMode: previewMode = "desktop", navigationControl, horizontalNavigation }: { employeeId: number; managing?: boolean; /** Setup Salary is a full page within the profile flow. */ settingUpSalary?: boolean; onSetupSalary?: () => void; onAllEmployees?: () => void; /** Goals, Assessment and Documents pages in the profile flow. */ subpage?: ProfileSubpage; onOpenSubpage?: (page: ProfileSubpage) => void; onEmployeeHome?: () => void; onProfilePage?: () => void; /** Manage License opens the edit form at the licence field. */ manageFocus?: "license"; onManage: (focus?: "license") => void; onCloseManage: () => void; onBack: () => void; onViewEmployee?: (employee: EmployeeProfileReference) => void; branches?: BranchRecord[]; divisions?: DivisionRecord[]; businessUnits?: BusinessUnitRecord[]; departments?: DepartmentRecord[]; teams?: TeamRecord[]; cadres?: CadreRecord[]; onAssignStructures?: (employeeId: number, ids: { branch?: string; division?: string; businessUnit?: string; department?: string; team?: { from: string; to: string } }) => void; viewMode?: ViewMode; navigationControl?: React.ReactNode; horizontalNavigation?: React.ReactNode }) {
  // Like the Employee Module page: the preview toggle can force tablet/phone, and in desktop preview the layout follows
  // the real window width, so a real phone or tablet gets the stacked layout (and a working Actions menu).
  const viewMode = useScreenViewMode(previewMode);
  // The profile always opens in the HR view (the HR View pill was removed).
  const [profileMode] = useState<"hr" | "manager">("hr");
  const [leaveTablePage, setLeaveTablePage] = useState(1);
  const [trainingTablePage, setTrainingTablePage] = useState(1);
  const storedReference = readEmployeeProfileReference(employeeId);
  const referenceNames = storedReference?.name.trim().split(/\s+/) ?? [];
  // The current record, with any changes saved in this session (status, job role).
  const employeeChanges = useEmployeeChanges();
  const masterRecord = employeeById(employeeId);
  const record = masterRecord ? withChanges(masterRecord, employeeChanges[employeeId]) : undefined;
  // Employee History: recorded changes only, newest first, four entries per page (Team Information pagination pattern).
  const employeeHistory = masterRecord ? buildEmployeeHistory(masterRecord, employeeChanges[employeeId]) : [];
  const savedHistoryCount = employeeHistory.filter(entry => entry.source === "saved").length;
  const historyPageSize = 4;
  const [historyPage, setHistoryPage] = useState(1);
  const historyPages = Math.max(1, Math.ceil(employeeHistory.length / historyPageSize));
  const safeHistoryPage = Math.min(historyPage, historyPages);
  const visibleHistory = employeeHistory.slice((safeHistoryPage - 1) * historyPageSize, safeHistoryPage * historyPageSize);
  const [historySalaryVisible, setHistorySalaryVisible] = useState(false);
  const employee = record ?? {
    id: employeeId,
    firstName: referenceNames[0] || "Employee",
    lastName: referenceNames.slice(1).join(" "),
    email: storedReference?.email || "Not supplied",
    type: "employee",
    jobRole: storedReference?.jobRole || "",
    team: "",
    cadre: "",
    state: "",
    country: "",
    status: storedReference?.status || "Active Employee",
    terminationStatus: "Active",
    department: storedReference?.department || "No Department",
    branch: storedReference?.branch || "No Branch",
    annualSalary: "",
    category: "",
    createdAt: "Not supplied",
    profile: 0,
    salary: "***************",
    staffId: storedReference?.staffId || "No Staff ID",
    avatar: storedReference?.avatar,
  };
  const employeeName = `${employee.firstName} ${employee.lastName}`;
  const isPrimaryFixture = employee.id === 1;
  const workArrangement = record?.workArrangement ?? NOT_RECORDED;
  const employmentType = employmentTypeOf(employee.category);
  const employmentTypeText = employmentType === UNCLASSIFIED && employee.category ? `${UNCLASSIFIED} (recorded as ${employee.category})` : employmentType;
  const isOutsourced = employmentType === "Outsourced";
  const compensationTabs = COMPENSATION_TABS;
  const profileData = useMemo(() => createEmployeeProfileData(employee), [employee.id]);
  const profileActivities = isPrimaryFixture ? EMPLOYEE_ACTIVITIES : [
    ["Directory record", `Employee record created ${employee.createdAt}`],
    ["Employment status", employee.status],
    ["Current assignment", `${employee.jobRole || "Operations Associate"} · ${employee.department}`],
  ];
  const [activeTab, setActiveTab] = useState<"biodata" | "history">("biodata");
  const [biodata, setBiodata] = useState<Biodata>(profileData.biodata);
  const [competencies, setCompetencies] = useState<Competency[]>(profileData.competencies);
  const [academics, setAcademics] = useState<Academic[]>(profileData.academics);
  const [workHistory, setWorkHistory] = useState<Work[]>(profileData.workHistory);
  const [editor, setEditor] = useState<EditorState>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [deleteState, setDeleteState] = useState<DeleteState>(null);
  const [detail, setDetail] = useState<{ title: string; rows: [string, string][] } | null>(null);
  const [taxTab, setTaxTab] = useState<"tax" | "pension">("tax");
  const [compensationTab, setCompensationTab] = useState<CompensationTab>("salary");
  const vendorPaidTab = isOutsourced && FULLTIME_ONLY_TABS.includes(compensationTab);
  const [taxHistoryOpen, setTaxHistoryOpen] = useState(false);
  const [historyView, setHistoryView] = useState(false);
  const [attendancePeriod, setAttendancePeriod] = useState<"week" | "month" | "year">("week");
  const [attendanceDate, setAttendanceDate] = useState("2026-11-02");
  const [leaveHistoryOpen, setLeaveHistoryOpen] = useState(false);
  const [leaveYear, setLeaveYear] = useState("All");
  const [trainingYear, setTrainingYear] = useState("2026");
  const [trainingDetail, setTrainingDetail] = useState<{ training: string; date: string; duration: number; status: string } | null>(null);
  const [teamPage, setTeamPage] = useState(1);
  const [disciplineSearch, setDisciplineSearch] = useState("");
  const [disciplinePage, setDisciplinePage] = useState(1);
  const [disciplineDetail, setDisciplineDetail] = useState<{ type: string; reference: string; issued: string; category: string; penalty: string; description: string } | null>(null);
  const [quickPanel, setQuickPanel] = useState<"team" | "cadre" | "promotion" | "bonus" | "deduction" | "taxRelief" | "benefits" | null>(null);
  const [employeeAction, setEmployeeAction] = useState<"confirm" | "terminate" | null>(null);
  const [confirmationStatus, setConfirmationStatus] = useState(profileData.probation === "Confirmed" ? "Confirmed" : profileData.probation === "Not applicable" ? "Not applicable" : "Unconfirmed");
  const [workStatus, setWorkStatus] = useState(employee.status === "Active Employee" ? "Available" : "Unavailable");
  const [, setEmploymentStatus] = useState(employee.terminationStatus);
  const [inviteSent, setInviteSent] = useState(false);
  const [currentCadre, setCurrentCadre] = useState(employee.cadre || "No Cadre");
  const [suggestedCadre, setSuggestedCadre] = useState(profileData.suggestedCadre);
  // Cadre options come from the Cadre module when available; the cadre saved on the record follows edits made in Manage Employee.
  const cadreNames = cadres ? [...cadres].sort((a, b) => a.level - b.level).map(cadre => cadre.name) : CADRE_NAMES;
  const savedStep = employeeChanges[employeeId]?.details?.cadreStep ?? "";
  const savedStepRecord = cadres?.find(cadre => cadre.name === employee.cadre)?.steps.find(step => step.name === savedStep);
  const currentStepText = savedStepRecord ? stepLabel(savedStepRecord) : savedStep;
  useEffect(() => { if (employee.cadre) setCurrentCadre(employee.cadre); }, [employee.cadre]);
  const [cadreSelection, setCadreSelection] = useState(CADRE_NAMES.includes(employee.cadre) ? employee.cadre : CADRE_NAMES[CADRE_NAMES.length - 1]);
  const [promotionSelection, setPromotionSelection] = useState(CADRE_NAMES.includes(profileData.suggestedCadre) ? profileData.suggestedCadre : CADRE_NAMES[0]);
  const [salaryActionStatus, setSalaryActionStatus] = useState<Record<string, string>>({});
  const [visibleSalaryFields, setVisibleSalaryFields] = useState({ monthly: false, gross: false });
  const [salaryConfigurations, setSalaryConfigurations] = useState<Record<number, SalaryConfiguration>>({
    [employee.id]: employeeChanges[employee.id]?.salary ?? {
      basic: profileData.salary.monthly * 0.65,
      housing: profileData.salary.monthly * 0.15,
      transport: profileData.salary.monthly * 0.1,
      other: profileData.salary.monthly * 0.1,
      deductions: profileData.salary.monthly * 0.05,
      frequency: "Monthly",
      method: "Bank Transfer",
      bank: "Access Bank",
      accountNumber: "0123456789",
    },
  });
  const [chatRecipient, setChatRecipient] = useState<{ name: string; role: string } | null>(null);
  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({});
  const [messageDraft, setMessageDraft] = useState("");
  const [manager, setManager] = useState<RelationshipEmployee | null>(profileData.manager && { id: -1, ...profileData.manager });
  const [subordinates, setSubordinates] = useState<RelationshipEmployee[]>(
    profileData.subordinates.map((item, index) => ({ id: -(index + 2), ...item }))
  );
  const [teamAction, setTeamAction] = useState<TeamAction>(null);
  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [selectedRelationshipIds, setSelectedRelationshipIds] = useState<number[]>([]);
  const [loans, setLoans] = useState<LoanRecord[]>(profileData.loans);
  const [loanDraft, setLoanDraft] = useState(EMPTY_LOAN_DRAFT);
  const [addLoanOpen, setAddLoanOpen] = useState(false);
  const [viewingLoan, setViewingLoan] = useState<LoanRecord | null>(null);

  const openEditor = (kind: EditorKind, index?: number) => {
    if (kind === "competency") setDraft(index === undefined ? { competency: "", proficiency: "Intermediate", experience: "" } : { ...competencies[index] } as unknown as Record<string, string>);
    if (kind === "academic") setDraft(index === undefined ? { institution: "", qualification: "", course: "", year: "" } : { ...academics[index] } as unknown as Record<string, string>);
    if (kind === "work") setDraft(index === undefined ? { organisation: "", jobRole: "", period: "" } : { ...workHistory[index] } as unknown as Record<string, string>);
    setEditor({ kind, index });
  };

  const saveEditor = (event: FormEvent) => {
    event.preventDefault();
    if (!editor) return;
    if (editor.kind === "competency") {
      const item = { id: editor.index === undefined ? Date.now() : competencies[editor.index].id, competency: draft.competency, proficiency: draft.proficiency, experience: draft.experience };
      setCompetencies(current => editor.index === undefined ? [...current, item] : current.map((entry, index) => index === editor.index ? item : entry));
    }
    if (editor.kind === "academic") {
      const item = { id: editor.index === undefined ? Date.now() : academics[editor.index].id, institution: draft.institution, qualification: draft.qualification, course: draft.course, year: draft.year };
      setAcademics(current => editor.index === undefined ? [...current, item] : current.map((entry, index) => index === editor.index ? item : entry));
    }
    if (editor.kind === "work") {
      const item = { id: editor.index === undefined ? Date.now() : workHistory[editor.index].id, organisation: draft.organisation, jobRole: draft.jobRole, period: draft.period, supplied: workHistory[editor.index ?? -1]?.supplied };
      setWorkHistory(current => editor.index === undefined ? [...current, item] : current.map((entry, index) => index === editor.index ? item : entry));
    }
    setEditor(null);
  };

  const confirmDelete = () => {
    if (!deleteState) return;
    if (deleteState.kind === "competency") setCompetencies(current => current.filter((_, index) => index !== deleteState.index));
    if (deleteState.kind === "academic") setAcademics(current => current.filter((_, index) => index !== deleteState.index));
    if (deleteState.kind === "work") setWorkHistory(current => current.filter((_, index) => index !== deleteState.index));
    setDeleteState(null);
  };

  const resendInvite = () => {
    setInviteSent(true);
    window.setTimeout(() => setInviteSent(false), 2500);
  };

  const downloadPayslips = () => {
    const blob = new Blob([
      `NotchHR Payslip Summary\nEmployee: ${employeeName}\nSalary values remain restricted and masked.\n`,
    ], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${employeeName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-payslip-summary.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openChat = (name: string, role: string) => {
    setConversations(current => current[name] ? current : {
      ...current,
      [name]: [
        { id: 1, direction: "incoming", text: `Hi, this is ${name}. Is now a good time to discuss the team update?`, sentAt: "09:42" },
        { id: 2, direction: "outgoing", text: "Yes, please share the latest details when you are ready.", sentAt: "09:44" },
        { id: 3, direction: "incoming", text: "Great. I have updated the employee notes and will send the summary shortly.", sentAt: "09:46" },
      ],
    });
    setMessageDraft("");
    setChatRecipient({ name, role });
  };

  const openSalarySetup = () => onSetupSalary?.();

  // Setup Salary saves into the same salary record as before; the full setup is kept alongside it.
  const saveSalarySetup = (result: SalarySetupResult) => {
    const previous = currentSalary;
    const configuration: SalaryConfiguration = {
      ...previous,
      ...result.monthly,
      method: result.payment.method,
      bank: result.payment.bank,
      accountNumber: result.payment.accountNumber,
      setup: result.setup,
    };
    saveEmployeeSalary(employee.id, configuration, previous);
    setSalaryConfigurations(current => ({ ...current, [employee.id]: configuration }));
    onCloseManage();
    toast.success(`Salary saved for ${employeeName}.`);
  };

  const sendMessage = () => {
    if (!chatRecipient || !messageDraft.trim()) return;
    const nextMessage: ChatMessage = {
      id: Date.now(),
      direction: "outgoing",
      text: messageDraft.trim(),
      sentAt: new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
    };
    setConversations(current => ({ ...current, [chatRecipient.name]: [...(current[chatRecipient.name] ?? []), nextMessage] }));
    setMessageDraft("");
  };

  const attendancePeriodLabel = useMemo(() => {
    const selected = new Date(`${attendanceDate}T00:00:00`);
    if (attendancePeriod === "year") return selected.getFullYear().toString();
    if (attendancePeriod === "month") return new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(selected);
    const day = selected.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const monday = new Date(selected);
    monday.setDate(selected.getDate() + mondayOffset);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const format = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
    return `${format.format(monday)} – ${format.format(sunday)}, ${sunday.getFullYear()}`;
  }, [attendanceDate, attendancePeriod]);
  const trainingProgress = trainingYear === "2026"
    ? [
        { label: "Training Applied", count: 8, detail: "Requests submitted" },
        { label: "Training Approved", count: 2, detail: "Approved, awaiting start" },
        { label: "Training Taken", count: 2, detail: "Completed programmes" },
        { label: "Training Pending", count: 2, detail: "Awaiting review" },
        { label: "Training Not Taken", count: 2, detail: "Approved but unattended" },
      ]
    : [
        { label: "Training Applied", count: 5, detail: "Requests submitted" },
        { label: "Training Approved", count: 1, detail: "Approved, awaiting start" },
        { label: "Training Taken", count: 2, detail: "Completed programmes" },
        { label: "Training Pending", count: 1, detail: "Awaiting review" },
        { label: "Training Not Taken", count: 1, detail: "Approved but unattended" },
      ];
  const trainingRecords = trainingYear === "2026"
    ? [
        { employee: employeeName, programme: "Leadership Essentials", requested: "Jan 08, 2026", trainingDate: "Jan 22, 2026", hours: 6, status: "Completed" },
        { employee: "Amina Bello", programme: "Data Protection", requested: "Jan 14, 2026", trainingDate: "Feb 03, 2026", hours: 4, status: "Completed" },
        { employee: "David Okafor", programme: "Advanced Excel", requested: "Feb 01, 2026", trainingDate: "Mar 18, 2026", hours: 8, status: "Approved" },
        { employee: "Mariam Adeyemi", programme: "People Management", requested: "Feb 11, 2026", trainingDate: "Apr 09, 2026", hours: 6, status: "Approved" },
        { employee: "Tolu Johnson", programme: "Workplace Safety", requested: "Mar 03, 2026", trainingDate: "Pending", hours: 3, status: "Pending" },
        { employee: "Grace Okafor", programme: "Customer Experience", requested: "Mar 12, 2026", trainingDate: "Pending", hours: 5, status: "Pending" },
        { employee: "Ahmad Bako", programme: "Risk Awareness", requested: "Jan 20, 2026", trainingDate: "Feb 14, 2026", hours: 3, status: "Not Taken" },
        { employee: "Eyimofe Dada", programme: "Inclusive Leadership", requested: "Feb 22, 2026", trainingDate: "Mar 21, 2026", hours: 5, status: "Not Taken" },
      ]
    : [
        { employee: employeeName, programme: "Business Communication", requested: "Feb 05, 2025", trainingDate: "Feb 20, 2025", hours: 4, status: "Completed" },
        { employee: "Chika Onwudi", programme: "Cloud Fundamentals", requested: "Mar 11, 2025", trainingDate: "Apr 04, 2025", hours: 8, status: "Completed" },
        { employee: "Sarah Nwachukwu", programme: "Project Planning", requested: "Apr 18, 2025", trainingDate: "May 09, 2025", hours: 6, status: "Approved" },
        { employee: "Idris Lawal", programme: "Digital Marketing", requested: "May 02, 2025", trainingDate: "Pending", hours: 5, status: "Pending" },
        { employee: "Amina Bello", programme: "Information Security", requested: "May 17, 2025", trainingDate: "Jun 07, 2025", hours: 4, status: "Not Taken" },
      ];
  const displayedCompletedTrainings = trainingRecords.filter(item => item.status === "Completed").length;
  const displayedTrainingHours = trainingRecords.filter(item => item.status === "Completed").reduce((sum, item) => sum + item.hours, 0);
  const displayedTrainingCompletion = trainingRecords.length === 0 ? 0 : Math.round((displayedCompletedTrainings / trainingRecords.length) * 100);
  const profileTablePageSize = 3;
  const leaveTablePages = Math.max(1, Math.ceil(profileData.leaves.length / profileTablePageSize));
  const safeLeaveTablePage = Math.min(leaveTablePage, leaveTablePages);
  const pagedLeaves = profileData.leaves.slice((safeLeaveTablePage - 1) * profileTablePageSize, safeLeaveTablePage * profileTablePageSize);
  const trainingTablePages = Math.max(1, Math.ceil(trainingRecords.length / profileTablePageSize));
  const safeTrainingTablePage = Math.min(trainingTablePage, trainingTablePages);
  const pagedTrainings = trainingRecords.slice((safeTrainingTablePage - 1) * profileTablePageSize, safeTrainingTablePage * profileTablePageSize);
  const currentSalary = salaryConfigurations[employee.id] ?? {
    basic: profileData.salary.monthly * 0.65,
    housing: profileData.salary.monthly * 0.15,
    transport: profileData.salary.monthly * 0.1,
    other: profileData.salary.monthly * 0.1,
    deductions: profileData.salary.monthly * 0.05,
    frequency: "Monthly",
    method: "Bank Transfer",
    bank: "Access Bank",
    accountNumber: "",
  };
  const currentMonthlyGross = currentSalary.basic + currentSalary.housing + currentSalary.transport + currentSalary.other;
  // Other Allowances from the salary before Setup Salary (Gross). It was counted in the gross, so Setup Salary keeps it
  // as a separate line and counts it once. Setups saved before this was kept already folded it away, so they have none.
  const legacyOtherKobo = currentSalary.setup
    ? (currentSalary.setup.legacyOtherMonthlyKobo !== undefined ? BigInt(currentSalary.setup.legacyOtherMonthlyKobo) : 0n)
    : nairaToKobo(currentSalary.other);
  const annualSalary = currentSalary.setup ? formatKobo(BigInt(currentSalary.setup.annualGrossKobo)) : formatNaira(currentMonthlyGross * 12);
  const monthlySalary = currentSalary.setup ? formatKobo(BigInt(currentSalary.setup.monthlyGrossKobo)) : formatNaira(currentMonthlyGross);
  // Team Members are colleagues in the same team; direct reports are managed separately.
  const profileSubordinates = profileData.teammates;
  const teamPageSize = 8;
  const teamPages = Math.max(1, Math.ceil(profileSubordinates.length / teamPageSize));
  const safeTeamPage = Math.min(teamPage, teamPages);
  const visibleSubordinates = profileSubordinates.slice((safeTeamPage - 1) * teamPageSize, safeTeamPage * teamPageSize);
  const relationshipCandidates: RelationshipEmployee[] = EMPLOYEES
    .filter(item => item.id !== employee.id)
    .map(item => ({
      id: item.id,
      name: `${item.firstName} ${item.lastName}`,
      role: item.jobRole || "No job role",
      department: item.department || "No Department",
    }));
  const assignableSubordinates = relationshipCandidates.filter(candidate =>
    candidate.id !== manager?.id && !subordinates.some(subordinate => subordinate.name === candidate.name)
  );
  const leaveYears = [...new Set(profileData.leaves.map(item => String(new Date(item.start).getFullYear())))].sort((a, b) => b.localeCompare(a));
  const visibleLeaveHistory = leaveYear === "All"
    ? profileData.leaves
    : profileData.leaves.filter(item => String(new Date(item.start).getFullYear()) === leaveYear);
  const visibleDeductions = profileData.deductions.filter(item => !isOutsourced || item.type !== "Pension Contribution");
  const profileDiscipline = [...profileData.discipline, ...profileData.grievances];
  const filteredDiscipline = profileDiscipline.filter(item => Object.values(item).join(" ").toLowerCase().includes(disciplineSearch.toLowerCase()));
  const disciplinePages = Math.max(1, Math.ceil(filteredDiscipline.length / 2));
  const disciplineRows = filteredDiscipline.slice((disciplinePage - 1) * 2, disciplinePage * 2);
  const addLoan = (event: FormEvent) => {
    event.preventDefault();
    const loanAmount = Number(loanDraft.loanAmount);
    const repaymentAmount = Number(loanDraft.repaymentAmount);
    const outstandingBalance = Number(loanDraft.outstandingBalance);
    if (![loanAmount, repaymentAmount, outstandingBalance].every(Number.isFinite)) return;
    setLoans(current => [...current, {
      reference: `LN-${employee.id}-${String(current.length + 1).padStart(3, "0")}`,
      loanType: loanDraft.loanType,
      loanAmount,
      repaymentAmount,
      outstandingBalance,
      startDate: loanDraft.startDate,
      status: loanDraft.status,
    }]);
    setLoanDraft(EMPTY_LOAN_DRAFT);
    setAddLoanOpen(false);
  };

  const renderCompetencies = (compact = false) => (
    <div className="divide-y divide-border">
      {competencies.map((item, index) => (
        <div key={item.id} className="flex items-center gap-3 py-3">
          <div className="flex min-w-0 flex-1 items-start justify-between gap-4">
            <div className="text-[10px] font-semibold" style={{ color: C.tertiary400 }}>{item.competency}</div>
            <div className="text-right text-[9px]" style={{ color: C.tertiary400 }}>{item.proficiency} · {item.experience}</div>
          </div>
          {!compact && <ActionDropdown label={`${item.competency} actions`} items={[
            { label: "Edit", icon: Edit3, onSelect: () => openEditor("competency", index) },
            { label: "Delete", icon: Trash2, danger: true, onSelect: () => setDeleteState({ kind: "competency", index, label: item.competency }) },
          ]} />}
        </div>
      ))}
    </div>
  );

  const renderAcademics = (compact = false) => (
    <div className="divide-y divide-border">
      {academics.map((item, index) => (
        <div key={item.id} className="flex items-start gap-3 py-3">
          <div className="min-w-0 flex-1"><div className="text-[10px] font-semibold" style={{ color: C.tertiary400 }}>{item.institution}</div><div className="mt-1 text-[9px]" style={{ color: C.tertiary400 }}>{item.qualification} · {item.course} · {item.year}</div></div>
          {!compact && <ActionDropdown label={`${item.institution} actions`} items={[
            { label: "Edit", icon: Edit3, onSelect: () => openEditor("academic", index) },
            { label: "Delete", icon: Trash2, danger: true, onSelect: () => setDeleteState({ kind: "academic", index, label: item.institution }) },
          ]} />}
        </div>
      ))}
    </div>
  );

  const renderWork = (compact = false) => (
    <div className="divide-y divide-border">
      {workHistory.map((item, index) => (
        <div key={item.id} className="flex items-start gap-3 py-3">
          <div className="min-w-0 flex-1"><div className="flex items-center gap-2 text-[10px] font-semibold" style={{ color: C.tertiary400 }}>{item.organisation}{item.supplied && <span className="text-[8px]" style={{ color: S.success }}>Supplied record</span>}</div><div className="mt-1 text-[9px]" style={{ color: C.tertiary400 }}>{item.jobRole} · {item.period}</div></div>
          {!compact && <ActionDropdown label={`${item.organisation} actions`} items={[
            { label: "Edit", icon: Edit3, onSelect: () => openEditor("work", index) },
            { label: "Delete", icon: Trash2, danger: true, onSelect: () => setDeleteState({ kind: "work", index, label: item.organisation }) },
          ]} />}
        </div>
      ))}
    </div>
  );

  // Manage Employee / Edit Record: the Add Employee form in Edit mode, prefilled with everything held for this employee.
  // Rendered in place of the profile so unsaved in-session profile changes are kept.
  if (managing) {
    const idOf = (records: Array<{ id: string; name: string }>, name?: string) => records.find(item => item.name === name)?.id ?? "";
    const payment = salaryConfigurations[employee.id];
    const known: EmployeeFormValues = {
      employeeType: isOutsourced ? "Outsourced Employee" : "Full-time Employee",
      firstName: employee.firstName,
      lastName: employee.lastName,
      companyEmail: biodata.email || employee.email,
      phone: biodata.phone,
      gender: biodata.gender,
      dateOfBirth: record?.dateOfBirth ?? "",
      address: biodata.address,
      linkedin: biodata.linkedin, facebook: biodata.facebook, instagram: biodata.instagram, tiktok: biodata.tiktok, x: biodata.x,
      employmentDate: record?.joinDate ?? "",
      staffId: employee.staffId && employee.staffId !== "No Staff ID" ? employee.staffId : "",
      jobRole: employee.jobRole,
      branch: idOf(branches, employee.branch),
      division: idOf(divisions, record?.division),
      businessUnit: idOf(businessUnits, record?.businessUnit),
      ...(isOutsourced ? {} : { cadre: employee.cadre, annualSalary: String(profileData.salary.annual), pfa: profileData.pension.pfa, rsaId: profileData.pension.rsaId }),
      bankName: payment?.bank ?? "",
      accountNumber: payment?.accountNumber ?? "",
    };
    // Values saved earlier in this session take precedence; unchanged fields keep their existing values.
    // Department and team come from the current department and team records.
    const departmentId = departments.find(item => departmentEmployeeIds(item).includes(employeeId))?.id ?? "";
    const teamId = teams.find(item => item.employeeIds.includes(String(employeeId)))?.id ?? "";
    const values = { ...Object.fromEntries(Object.entries(known).filter(([, value]) => value)), ...employeeChanges[employeeId]?.details, department: departmentId, team: teamId };
    return (
      <AddEmployeePage
        branches={branches}
        divisions={divisions}
        businessUnits={businessUnits}
        departments={departments}
        teams={teams}
        cadres={cadres}
        viewMode={viewMode}
        navigationControl={navigationControl}
        horizontalNavigation={horizontalNavigation}
        onCancel={onCloseManage}
        onComplete={onCloseManage}
        edit={{
          employeeName,
          values,
          focus: manageFocus,
          otherTeams: teams.filter(item => item.id !== teamId && item.employeeIds.includes(String(employeeId))).map(item => item.name),
          onSave: saved => {
            if (record) {
              // Department and team names are kept in step by the department and team records themselves.
              const { departmentName: _department, teamName: _team, ...details } = saved;
              updateEmployee(employeeId, { jobRole: saved.jobRole, details }, { department: record.department, branch: saved.branchName || record.branch });
              onAssignStructures?.(employeeId, {
                branch: saved.branch, division: saved.division, businessUnit: saved.businessUnit,
                ...(saved.department && saved.department !== departmentId ? { department: saved.department } : {}),
                ...(saved.team && saved.team !== teamId ? { team: { from: teamId, to: saved.team } } : {}),
              });
            }
            setBiodata(current => ({
              ...current,
              email: saved.companyEmail || current.email,
              phone: saved.phone || current.phone,
              gender: saved.gender || current.gender,
              address: saved.address ?? current.address,
              birthday: saved.dateOfBirth ? formatDate(saved.dateOfBirth) : current.birthday,
              linkedin: saved.linkedin ?? "", facebook: saved.facebook ?? "", instagram: saved.instagram ?? "", tiktok: saved.tiktok ?? "", x: saved.x ?? "",
            }));
            if ((saved.bankName || saved.accountNumber) && payment) {
              const updated = { ...payment, bank: saved.bankName || payment.bank, accountNumber: saved.accountNumber || payment.accountNumber };
              saveEmployeeSalary(employee.id, updated, payment);
              setSalaryConfigurations(current => ({ ...current, [employee.id]: updated }));
            }
          },
        }}
      />
    );
  }

  // Goals, Assessment and Documents: pages in the profile flow, as in NotchHR Test.
  if (subpage) {
    return (
      <EmployeeProfileSubpage
        page={subpage}
        firstName={employee.firstName}
        employees={EMPLOYEES.filter(item => item.id !== employee.id).map(item => `${item.firstName} ${item.lastName}`)}
        onBack={onCloseManage}
        onProfile={() => onProfilePage?.()}
        onAllEmployees={() => onAllEmployees?.()}
        onEmployeeHome={() => onEmployeeHome?.()}
        onNavigate={page => onOpenSubpage?.(page)}
        viewMode={viewMode}
        navigationControl={navigationControl}
        horizontalNavigation={horizontalNavigation}
      />
    );
  }

  // Setup Salary: a full page in the profile flow (Back and Cancel return to the profile).
  if (settingUpSalary) {
    return (
      <SetupSalaryPage
        employeeName={employeeName}
        setup={currentSalary.setup}
        fallback={{ basic: kobo(currentSalary.basic), housing: kobo(currentSalary.housing), transport: kobo(currentSalary.transport) }}
        legacyOtherKobo={legacyOtherKobo}
        payment={{ method: currentSalary.method, bank: currentSalary.bank, accountNumber: currentSalary.accountNumber }}
        onCancel={onCloseManage}
        onSave={saveSalarySetup}
        onAllEmployees={onAllEmployees}
        viewMode={viewMode}
        navigationControl={navigationControl}
        horizontalNavigation={horizontalNavigation}
      />
    );
  }

  return (
    <div className="h-full overflow-y-auto" style={{ background: C.bg, color: C.tertiary400 }}>
      <div className={`${viewMode === "mobile" ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <button onClick={onBack} className="text-[10px] font-medium" style={{ color: C.tertiary400 }}>All Employees</button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="truncate text-[13px] font-bold" style={{ color: C.tertiary400 }}>{employee.firstName}</span>
          </div>
          <div className="flex items-center gap-2">
            {navigationControl}
          </div>
        </div>
        {horizontalNavigation}
      </div>

      <main className={`${viewMode === "mobile" ? "p-3" : "p-5"} mx-auto max-w-[1440px]`}>
        <div className={`flex gap-4 ${viewMode === "desktop" ? "items-stretch" : "flex-col"}`}>
        <section className="min-w-0 flex-1 rounded-2xl border border-border p-4" style={{ background: C.white }}>
          <div className="grid items-center gap-x-3 gap-y-1" style={{ gridTemplateColumns: "auto minmax(0, 1fr) auto" }}>
            <EmployeeAvatar name={employeeName} src={employee.avatar} className="row-span-2 size-16 border-2 border-accent" />
            <div className="row-span-2 min-w-0 self-center">
              <h1 className="truncate text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>{employeeName}</h1>
              <p className="mt-0.5 truncate text-[12px] leading-tight" style={{ color: C.tertiary }}>{employee.jobRole || "No job role"}</p>
            </div>
            <div className="justify-self-end">
              <ActionDropdown
                items={[
                  { label: "Manage License", icon: CreditCard, onSelect: () => onManage("license") },
                ]}
              />
            </div>
            <Button type="button" variant="soft" size="sm" onClick={resendInvite}>
              {inviteSent ? <CheckCircle2 /> : <Send />} {inviteSent ? "Invite Sent" : "Resend Invite"}
            </Button>
            <div className="col-span-3 mt-2 flex flex-wrap justify-end gap-2 border-t border-border pt-3">
              <Button type="button" variant="soft" size="sm" onClick={() => onOpenSubpage?.("goals")}><Target /> Goals</Button>
              <Button type="button" variant="soft" size="sm" onClick={() => onOpenSubpage?.("assessment")}><ClipboardCheck /> Assessment</Button>
              <Button type="button" variant="soft" size="sm" onClick={() => onOpenSubpage?.("documents")}><FileText /> Documents</Button>
            </div>
          </div>
          <div className="mt-8 divide-y divide-border border-y border-border">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>Confirmation Status</span>
              <span className="rounded-full px-2 py-0.5 text-[9px] font-semibold" style={{ background: confirmationStatus === "Confirmed" ? S.success50 : S.warning50, color: confirmationStatus === "Confirmed" ? S.success : S.warning }}>{confirmationStatus}</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>Current Work Status</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold" style={{ color: workStatus === "Available" ? S.success : S.error }}><Circle size={7} fill="currentColor" /> {workStatus.toLowerCase()}</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>Department</span>
              <span className="text-right text-[10px] font-medium" style={{ color: C.tertiary400 }}>{employee.department || "No Department"}</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>STAFF ID</span>
              <span className="text-right text-[10px] font-medium" style={{ color: C.tertiary400 }}>{employee.staffId || "No Staff ID"}</span>
            </div>
            {record && ([["Division", record.division], ["Documents", record.documentStatus]] as const).map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>{label}</span>
                <span className="text-right text-[10px] font-medium" style={{ color: C.tertiary400 }}>{value}</span>
              </div>
            ))}
            <div className="py-3">
              <span className="mb-2 block text-[10px] font-semibold" style={{ color: C.tertiary300 }}>Manager</span>
              {manager ? (
                <div
                  role="link"
                  tabIndex={0}
                  onClick={() => onViewEmployee?.({ name: manager.name, jobRole: manager.role, department: manager.department })}
                  onKeyDown={event => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onViewEmployee?.({ name: manager.name, jobRole: manager.role, department: manager.department });
                    }
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-lg transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <EmployeeAvatar name={manager.name} className="size-9" />
                  <div className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-[10px] font-semibold">{manager.name}</span>
                    <span className="block truncate text-[9px]" style={{ color: C.tertiary400 }}>{manager.role} · {manager.department}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="size-7" onClick={event => { event.stopPropagation(); openChat(manager.name, manager.role); }} aria-label={`Chat with ${manager.name}`}><MessageCircle /></Button>
                </div>
              ) : <span className="text-[10px]" style={{ color: C.tertiary400 }}>No manager assigned</span>}
            </div>
          </div>
        </section>

        <Card className="min-w-0 flex-1">
          <TabHeader
            tabs={[
              { value: "biodata", label: "Employee Biodata" },
              { value: "history", label: "Employee History" },
            ]}
            value={activeTab}
            onChange={tab => setActiveTab(tab as "biodata" | "history")}
            cardHeader
            action={<ActionDropdown
              label="Profile actions"
              items={[
                { label: "Confirm Employee", icon: UserCheck, onSelect: () => setEmployeeAction("confirm") },
                { label: "Terminate Employee", icon: UserX, danger: true, onSelect: () => setEmployeeAction("terminate") },
              ]}
            />}
          />
          {activeTab === "biodata" && (
            <div className="mt-2">
              <div className="flex items-center justify-between gap-3 pb-1">
                <span className="text-[9px] font-semibold" style={{ color: C.tertiary300 }}>Personal and employment details</span>
                <Button type="button" size="sm" className="h-7 text-[9px]" onClick={() => onManage()}><Edit3 /> Manage Employee</Button>
              </div>
              <ProfileField label="Employment Type" value={employmentTypeText} />
              <ProfileField label="Work Arrangement" value={workArrangement} />
              <ProfileField label="Phone" value={biodata.phone} />
              <ProfileField label="Birthday" value={biodata.birthday} />
              <ProfileField label="Email" value={biodata.email} />
              <ProfileField label="Address" value={biodata.address} />
              <ProfileField label="Gender" value={biodata.gender} />
              <div className="pt-2">
                <span className="mb-1 block text-[9px] font-semibold" style={{ color: C.tertiary300 }}>Social profiles</span>
                <div className="grid grid-cols-2 gap-2">
                  {SOCIAL_PROFILES.map(({ field, label, icon: Icon }) => {
                    const profileUrl = biodata[field];
                    const available = isSafeSocialUrl(profileUrl);
                    return available ? (
                      <Button
                        key={field}
                        type="button"
                        variant="soft"
                        size="sm"
                        className="h-9 min-w-0 justify-start gap-2 px-2 text-[8px]"
                        onClick={() => window.open(profileUrl, "_blank", "noopener,noreferrer")}
                        aria-label={`Open ${employeeName}'s ${label} profile in a new tab`}
                        title={profileUrl}
                      >
                        <Icon className="size-3 flex-shrink-0" />
                        <span className="min-w-0 text-left">
                          <span className="block font-semibold">{label}</span>
                          <span className="block truncate font-normal" style={{ color: C.tertiary400 }}>{profileUrl.replace(/^https?:\/\//, "")}</span>
                        </span>
                      </Button>
                    ) : (
                      <span
                        key={field}
                        className="flex h-9 min-w-0 items-center justify-start gap-2 rounded-md border border-border px-2 text-[8px] opacity-50"
                        aria-label={`${label} profile not provided`}
                        title={`${label} not provided`}
                      >
                        <Icon className="size-3 flex-shrink-0" />
                        <span className="min-w-0 text-left"><span className="block font-semibold">{label}</span><span className="block truncate">Not provided</span></span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          {activeTab === "history" && (
            <div className="mt-2">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px]" style={{ color: C.tertiary400 }}>
                  {/* Recorded entries only (employeeHistory.ts): saved changes, plus the join date, completed transfers, promotions and exit from the workforce records. */}
                  Recorded changes, newest first.{savedHistoryCount === 0 ? " No changes have been saved for this employee yet." : ""}
                </p>
                {employeeHistory.some(entry => entry.salary) && (
                  <button type="button" onClick={() => setHistorySalaryVisible(value => !value)} className="inline-flex items-center gap-1 text-[10px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded" style={{ color: C.tertiary400 }} aria-pressed={historySalaryVisible}>
                    {historySalaryVisible ? <EyeOff className="size-3" /> : <Eye className="size-3" />} {historySalaryVisible ? "Hide salary amounts" : "Show salary amounts"}
                  </button>
                )}
              </div>
              {employeeHistory.length === 0 ? (
                <p className="py-4 text-[11px]" style={{ color: C.tertiary400 }}>No history is recorded for this employee.</p>
              ) : (
                <ol className="grid gap-2" aria-label="Employee history">
                  {visibleHistory.map((entry, index) => (
                    <li key={`${entry.date}-${entry.change}-${index}`} className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl border border-border p-3" style={{ background: C.white }}>
                      <div className="min-w-0">
                        <span className="block text-[9px] font-medium" style={{ color: C.tertiary400 }}>What Changed</span>
                        <span className="block text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{entry.change}</span>
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[9px] font-medium" style={{ color: C.tertiary400 }}>Date</span>
                        <span className="block text-[11px] font-semibold tabular-nums" style={{ color: C.tertiary400 }}>{formatHistoryDate(entry.date)}</span>
                      </div>
                      {entry.salary ? (
                        <>
                          <div className="min-w-0">
                            <span className="block text-[9px] font-medium" style={{ color: C.tertiary400 }}>Previous</span>
                            <span className="block text-[11px] font-semibold tabular-nums" style={{ color: C.tertiary400 }}>{historySalaryVisible ? formatNaira(entry.salary.from) : "₦ ••••••"}</span>
                          </div>
                          <div className="min-w-0">
                            <span className="block text-[9px] font-medium" style={{ color: C.tertiary400 }}>New</span>
                            <span className="block text-[11px] font-semibold tabular-nums" style={{ color: C.tertiary400 }}>{historySalaryVisible ? formatNaira(entry.salary.to) : "₦ ••••••"}</span>
                          </div>
                        </>
                      ) : entry.source === "record" && !entry.from ? (
                        <div className="col-span-2 min-w-0">
                          <span className="block text-[9px] font-medium" style={{ color: C.tertiary400 }}>Details</span>
                          <span className="block text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{entry.to || "No details recorded"}</span>
                        </div>
                      ) : (
                        <>
                          <div className="min-w-0">
                            <span className="block text-[9px] font-medium" style={{ color: C.tertiary400 }}>Previous</span>
                            <span className="block text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{historyValue(entry, entry.from)}</span>
                          </div>
                          <div className="min-w-0">
                            <span className="block text-[9px] font-medium" style={{ color: C.tertiary400 }}>New</span>
                            <span className="block text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{historyValue(entry, entry.to)}</span>
                          </div>
                        </>
                      )}
                      {entry.note && <span className="col-span-2 block text-[9px]" style={{ color: C.tertiary400 }}>{entry.note}</span>}
                    </li>
                  ))}
                </ol>
              )}
              {historyPages > 1 && (
                <nav className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3" aria-label="Employee history pagination">
                  <span className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>Page {safeHistoryPage} of {historyPages}</span>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon" className="size-7" disabled={safeHistoryPage <= 1} onClick={() => setHistoryPage(page => Math.max(1, page - 1))} aria-label="Previous history page"><ChevronLeft /></Button>
                    {Array.from({ length: historyPages }, (_, index) => index + 1).map(pageNumber => (
                      <Button key={pageNumber} type="button" variant={safeHistoryPage === pageNumber ? "soft" : "ghost"} size="icon" className="size-7" onClick={() => setHistoryPage(pageNumber)} aria-label={`Go to history page ${pageNumber}`} aria-current={safeHistoryPage === pageNumber ? "page" : undefined}>{pageNumber}</Button>
                    ))}
                    <Button type="button" variant="ghost" size="icon" className="size-7" disabled={safeHistoryPage >= historyPages} onClick={() => setHistoryPage(page => Math.min(historyPages, page + 1))} aria-label="Next history page"><ChevronRight /></Button>
                  </div>
                </nav>
              )}
            </div>
          )}
        </Card>

        <Card className="min-w-0 flex-1">
          <SectionHead title="Team Information" action={<ActionDropdown label="Team actions" items={[
            { label: "Manage Team", icon: Users, onSelect: () => setQuickPanel("team") },
            { label: "Assign Manager", icon: UserCheck, onSelect: () => { setSelectedManagerId(""); setTeamAction("assign-manager"); } },
            { label: "Remove Manager", icon: UserX, danger: true, onSelect: () => setTeamAction("remove-manager") },
            { label: "Assign Subordinates", icon: Plus, onSelect: () => { setSelectedRelationshipIds([]); setTeamAction("assign-subordinates"); } },
            { label: "Remove Subordinates", icon: Trash2, danger: true, onSelect: () => { setSelectedRelationshipIds([]); setTeamAction("remove-subordinates"); } },
          ]} />} />
          <div className="mb-2 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold" style={{ color: C.tertiary400 }}>{employee.firstName}'s Team Members</p>
              <span className="block text-[8px]" style={{ color: C.tertiary300 }}>Reports to {manager?.name ?? "no assigned manager"}{subordinates.length ? ` · ${subordinates.length} direct report${subordinates.length === 1 ? "" : "s"}` : ""}</span>
              <span className="text-[8px]" style={{ color: C.tertiary300 }}>
                Showing {profileSubordinates.length ? (safeTeamPage - 1) * teamPageSize + 1 : 0}–{Math.min(safeTeamPage * teamPageSize, profileSubordinates.length)} of {profileSubordinates.length}
              </span>
            </div>
          </div>
          <div className={`grid gap-x-3 ${viewMode === "mobile" ? "grid-cols-1" : "grid-cols-2"}`}>
            {visibleSubordinates.map(({ name, role, department }) => (
              <div
                key={name}
                role="link"
                tabIndex={0}
                onClick={() => onViewEmployee?.({ name, jobRole: role, department })}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onViewEmployee?.({ name, jobRole: role, department });
                  }
                }}
                className="flex min-w-0 cursor-pointer items-center gap-2 border-b border-border py-2.5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <EmployeeAvatar name={name} className="size-8" />
                <div className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[10px] font-semibold">{name}</span>
                  <span className="block truncate text-[9px]" style={{ color: C.tertiary400 }}>{role}</span>
                </div>
                <Button variant="ghost" size="icon" className="size-7" onClick={event => { event.stopPropagation(); openChat(name, role); }} aria-label={`Chat with ${name}`}><MessageCircle /></Button>
              </div>
            ))}
          </div>
          {teamPages > 1 && (
            <nav className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3" aria-label="Team member pagination">
              <span className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>
                Page {safeTeamPage} of {teamPages}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  disabled={safeTeamPage <= 1}
                  onClick={() => setTeamPage(page => Math.max(1, page - 1))}
                  aria-label="Previous team member page"
                >
                  <ChevronLeft />
                </Button>
                {Array.from({ length: teamPages }, (_, index) => index + 1).map(pageNumber => (
                  <Button
                    key={pageNumber}
                    type="button"
                    variant={safeTeamPage === pageNumber ? "soft" : "ghost"}
                    size="icon"
                    className="size-7"
                    onClick={() => setTeamPage(pageNumber)}
                    aria-label={`Go to team member page ${pageNumber}`}
                    aria-current={safeTeamPage === pageNumber ? "page" : undefined}
                  >
                    {pageNumber}
                  </Button>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  disabled={safeTeamPage >= teamPages}
                  onClick={() => setTeamPage(page => Math.min(teamPages, page + 1))}
                  aria-label="Next team member page"
                >
                  <ChevronRight />
                </Button>
              </div>
            </nav>
          )}
        </Card>
        </div>

        <div className="mt-4 grid gap-4">
            <div className={`grid items-stretch gap-4 ${viewMode === "desktop" && profileMode === "hr" ? "grid-cols-[minmax(0,7fr)_minmax(0,3fr)]" : "grid-cols-1"}`}>
            {profileMode === "hr" && <Card className="h-full min-w-0">
              <SectionHead title="Compensation & Benefits" />
              <TabHeader
                tabs={compensationTabs}
                value={compensationTab}
                onChange={tab => {
                  const nextTab = tab as CompensationTab;
                  setCompensationTab(nextTab);
                  if (nextTab === "tax" || nextTab === "pension") setTaxTab(nextTab);
                }}
                action={vendorPaidTab ? undefined : compensationTab === "salary"
                  ? <div className="flex items-center gap-1">
                    <Button type="button" size="sm" className="h-7 text-[9px]" onClick={() => openSalarySetup()}><Plus /> Set Up Salary</Button>
                    <ActionDropdown label="Salary actions" items={[
                      { label: "Download Payslips", icon: Download, onSelect: downloadPayslips },
                      { label: "Manage Bonus", icon: Plus, onSelect: () => setQuickPanel("bonus") },
                      { label: "Manage Deduction", icon: Plus, onSelect: () => setQuickPanel("deduction") },
                    ]} />
                  </div>
                  : compensationTab === "benefits"
                    ? <ActionDropdown label="Benefit actions" items={[{ label: "Edit Benefits", icon: Edit3, onSelect: () => setQuickPanel("benefits") }]} />
                    : compensationTab === "bonuses"
                      ? <ActionDropdown label="Bonus actions" items={[{ label: "Add Bonus", icon: Plus, onSelect: () => setQuickPanel("bonus") }]} />
                      : compensationTab === "deductions"
                        ? <ActionDropdown label="Deduction actions" items={[{ label: "Edit Deductions", icon: Edit3, onSelect: () => setQuickPanel("deduction") }]} />
                        : compensationTab === "taxRelief"
                          ? <ActionDropdown label="Tax relief actions" items={[{ label: "Edit Tax Relief", icon: Edit3, onSelect: () => setQuickPanel("taxRelief") }]} />
                          : compensationTab === "tax" || compensationTab === "pension"
                            ? <ActionDropdown label={`${compensationTab} actions`} items={[{ label: "View Details", icon: Eye, onSelect: () => { setTaxTab(compensationTab); setTaxHistoryOpen(true); } }]} />
                            : undefined}
              />
              {vendorPaidTab && (
                <div className="grid gap-x-5 sm:grid-cols-2">
                  {VENDOR_PAID_ROWS[compensationTab].map(label => <InlineInfoRow key={label} label={label} value="Paid by vendor" />)}
                </div>
              )}
              {compensationTab === "salary" && !vendorPaidTab && (
                <div>
                  {([["monthly", "Monthly Gross Salary", monthlySalary], ["gross", "Gross Salary", annualSalary]] as const).map(([field, label, value]) => {
                    const visible = visibleSalaryFields[field];
                    return <div key={field} className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border py-2.5 last:border-0">
                      <span className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>{label}:</span>
                      <span className="break-words text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{visible ? value : "•••••••••••••"}</span>
                      <Button type="button" variant="ghost" size="icon" className="size-7" aria-label={`${visible ? "Hide" : "Show"} ${label}`} aria-pressed={visible} onClick={() => setVisibleSalaryFields(current => ({ ...current, [field]: !current[field] }))}>{visible ? <EyeOff /> : <Eye />}</Button>
                    </div>;
                  })}
                  <div className="grid gap-x-5 sm:grid-cols-2">
                    <InlineInfoRow label="Payment Frequency" value={currentSalary.frequency} />
                    <InlineInfoRow label="Payment Method" value={currentSalary.method} />
                    <InlineInfoRow label="Bank" value={currentSalary.bank || "Not configured"} />
                    <InlineInfoRow label="Account" value={currentSalary.accountNumber ? `•••• ${currentSalary.accountNumber.slice(-4)}` : "Not configured"} />
                  </div>
                </div>
              )}
              {compensationTab === "tax" && !vendorPaidTab && <DataTable fullWidth columns={["Month", "Tax Amount", "Status"]} rows={profileData.tax.history.map(item => [item.month, formatNaira(item.amount), <Status key={item.month} value={item.status} />])} />}
              {compensationTab === "pension" && !vendorPaidTab && <div className="grid gap-4"><div className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3"><InlineInfoRow label="PFA" value={profileData.pension.pfa} /><InlineInfoRow label="RSA ID" value={profileData.pension.rsaId} /><InlineInfoRow label="Current Month" value={formatNaira(profileData.pension.monthly)} /><InlineInfoRow label="Annual Contribution" value={formatNaira(profileData.pension.annual)} /><InlineInfoRow label="Status" value={profileData.pension.status} /></div><DataTable fullWidth fitContainer columns={["Month", "Employee", "Employer", "Total", "Status"]} rows={profileData.pension.history.map(item => [item.month, formatNaira(item.employee), formatNaira(item.employer), formatNaira(item.total), <Status key={item.month} value={item.status} />])} /></div>}
              {compensationTab === "loans" && (
                <DataTable fullWidth columns={["Reference Number", "Loan Type", "Loan Amount", "Repayment Amount", "Outstanding Balance", "Start Date", "Status", "Actions"]} rows={loans.map(loan => [
                    loan.reference, loan.loanType, formatNaira(loan.loanAmount), formatNaira(loan.repaymentAmount), formatNaira(loan.outstandingBalance), loan.startDate,
                    <Status key={`${loan.reference}-status`} value={loan.status} />,
                    <Button key={`${loan.reference}-view`} variant="soft" size="sm" onClick={() => setViewingLoan(loan)}><Eye /> View</Button>,
                  ])} />
              )}
              {compensationTab === "benefits" && <DataTable fullWidth columns={["Reference Number", "Benefit", "Amount", "Date", "Status"]} rows={profileData.benefits.map(item => [item.reference, item.name, formatNaira(item.amount), item.date, <Status key={item.reference} value={item.status} />])} />}
              {compensationTab === "benefits" && <ProfileCompensationRecords kind="benefits" employeeId={employee.id} />}
              {compensationTab === "bonuses" && <DataTable fullWidth columns={["Reference Number", "Bonus", "Amount", "Date", "Status"]} rows={profileData.bonuses.map(item => [item.reference, item.type, formatNaira(item.amount), item.date, <Status key={item.reference} value={item.status} />])} />}
              {compensationTab === "bonuses" && <ProfileCompensationRecords kind="bonuses" employeeId={employee.id} />}
              {compensationTab === "deductions" && <DataTable fitContainer allowWidthToggle={false} columns={["Reference Number", "Deduction", "Amount", "Date", "Status"]} rows={visibleDeductions.map(item => [item.reference, item.type, formatNaira(item.amount), item.date, <Status key={item.reference} value={item.status} />])} />}
              {compensationTab === "deductions" && <ProfileCompensationRecords kind="deductions" employeeId={employee.id} />}
              {compensationTab === "taxRelief" && !vendorPaidTab && <DataTable fullWidth columns={["Relief Type", "Amount", "Status"]} rows={profileData.taxReliefs.map(item => [item.type, formatNaira(item.amount), <Status key={item.type} value={item.status} />])} />}
              {compensationTab === "taxRelief" && !vendorPaidTab && <ProfileCompensationRecords kind="tax-relief" employeeId={employee.id} />}
            </Card>}
            <Card className="h-full min-w-0">
              <SectionHead title="Cadre" action={<ActionDropdown label="Cadre actions" items={[
                { label: "Manage Current Cadre", icon: Edit3, onSelect: () => setQuickPanel("cadre") },
                { label: "Promote Employee", icon: UserCheck, onSelect: () => setQuickPanel("promotion") },
              ]} />} />
              <InfoRow label="Current Cadre" value={currentCadre} />
              {currentStepText && currentCadre === employee.cadre && <InfoRow label="Cadre Step" value={currentStepText} />}
              <InfoRow label="Suggested Cadre" value={suggestedCadre} />
            </Card>
            </div>

            <div className="grid gap-4" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(3, minmax(0, 1fr))" : "1fr" }}>
              <Card><SectionHead title="Competencies" action={<ActionDropdown label="Competency actions" items={[{ label: "Add Competency", icon: Plus, onSelect: () => openEditor("competency") }]} />} />{renderCompetencies()}</Card>
              <Card><SectionHead title="Academic History" action={<ActionDropdown label="Academic history actions" items={[{ label: "Add Academic Record", icon: Plus, onSelect: () => openEditor("academic") }]} />} />{renderAcademics()}</Card>
              <Card><SectionHead title="Work History" action={<ActionDropdown label="Work history actions" items={[
                { label: "View All", icon: Eye, onSelect: () => setHistoryView(true) },
                { label: "Add Work Record", icon: Plus, onSelect: () => openEditor("work") },
              ]} />} />{renderWork()}</Card>
            </div>

            <div className="grid gap-3" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(4, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "1fr" }}>
              <Card>
                <SectionHead title="Cash Advances" />
                <div className="divide-y divide-border">{profileData.requests.cashAdvances.map(item => <div key={item.reference} className="py-2.5"><div className="flex items-center justify-between gap-2"><span className="text-[9px] font-bold">{item.reference}</span><Status value={item.status} /></div><div className="mt-1 flex items-center justify-between gap-2 text-[9px]" style={{ color: C.tertiary400 }}><span>{item.date}</span><strong style={{ color: C.tertiary400 }}>{formatNaira(item.amount)}</strong></div></div>)}</div>
              </Card>
              <Card>
                <SectionHead title="Reimbursements" />
                <div className="divide-y divide-border">{profileData.requests.reimbursements.map(item => <div key={item.reference} className="py-2.5"><div className="flex items-center justify-between gap-2"><span className="truncate text-[9px] font-bold">{item.description}</span><Status value={item.status} /></div><div className="mt-1 flex items-center justify-between gap-2 text-[9px]" style={{ color: C.tertiary400 }}><span>{item.reference} · {item.date}</span><strong style={{ color: C.tertiary400 }}>{formatNaira(item.amount)}</strong></div></div>)}</div>
              </Card>
              <Card>
                <SectionHead title="Work Tools" />
                <div className="divide-y divide-border">{profileData.requests.workTools.map(item => <div key={item.reference} className="py-2.5"><div className="flex items-center justify-between gap-2"><span className="truncate text-[9px] font-bold">{item.item}</span><Status value={item.status} /></div><div className="mt-1 text-[9px]" style={{ color: C.tertiary400 }}>{item.reference} · Issued {item.issued} · {item.condition}</div></div>)}</div>
              </Card>
              <Card>
                <SectionHead title="Consumables" />
                <div className="divide-y divide-border">{profileData.requests.consumables.map(item => <div key={item.reference} className="py-2.5"><div className="flex items-center justify-between gap-2"><span className="truncate text-[9px] font-bold">{item.item}</span><Status value={item.status} /></div><div className="mt-1 text-[9px]" style={{ color: C.tertiary400 }}>{item.reference} · Qty {item.quantity} · {item.date}</div></div>)}</div>
              </Card>
            </div>

            <div className="grid gap-4" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(3, minmax(0, 1fr))" : "1fr" }}>
              <Card className="flex min-h-full flex-col">
                <SectionHead
                  title="Attendance"
                  action={
                    <div className="flex items-center gap-1.5">
                      <Select value={attendancePeriod} onValueChange={value => setAttendancePeriod(value as "week" | "month" | "year")}>
                        <SelectTrigger size="sm" className="h-7 w-24 bg-white text-[9px]" aria-label="Attendance period"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-white font-['Poppins']"><SelectItem value="week">Week</SelectItem><SelectItem value="month">Month</SelectItem><SelectItem value="year">Year</SelectItem></SelectContent>
                      </Select>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={event => setAttendanceDate(event.target.value)}
                        className="h-7 w-[112px] rounded-md border border-border bg-white px-2 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label="Attendance calendar date"
                      />
                    </div>
                  }
                />
                <div className="mt-3 flex flex-1 flex-col">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-[9px] font-semibold" style={{ color: C.tertiary400 }}>{attendancePeriodLabel}</span>
                    <span className="text-[8px] font-medium" style={{ color: C.tertiary300 }}>Hours</span>
                  </div>
                  <AttendanceBarChart values={profileData.attendance.map(value => attendancePeriod === "week" ? value : Math.max(0, value - (attendancePeriod === "month" ? 0.03 : 0.06)))} />
                </div>
              </Card>
              <Card>
                <SectionHead title="Leave" action={<ActionDropdown label="Leave actions" items={[{ label: "View Leave History", icon: Eye, onSelect: () => setLeaveHistoryOpen(true) }]} />} />
                <AnnualLeaveChart balances={profileData.leaveBalances} />
                <div className="mt-3 border-t border-border pt-3">
                  <h3 className="mb-1 text-[9px] font-semibold" style={{ color: C.tertiary400 }}>Leave records</h3>
                  <ul className="divide-y divide-border">
                    {pagedLeaves.map(item => (
                      <li key={`${item.type}-${item.start}`} className="py-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{item.type}</div>
                          <span className="flex-shrink-0"><Status value={item.status} /></span>
                        </div>
                        <dl className="mt-1.5 grid grid-cols-[1fr_1fr_auto] gap-x-3">
                          {[["Start", item.start], ["End", item.end], ["Days", String(item.days)]].map(([label, value]) => (
                            <div key={label} className="min-w-0">
                              <dt className="text-[8px]" style={{ color: C.tertiary300 }}>{label}</dt>
                              <dd className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </li>
                    ))}
                  </ul>
                  <TablePagination page={safeLeaveTablePage} pages={leaveTablePages} onChange={setLeaveTablePage} label="Leave records" />
                </div>
              </Card>
              <Card>
                <SectionHead title="Training Hours" action={
                  <Select value={trainingYear} onValueChange={value => { setTrainingYear(value); setTrainingTablePage(1); }}>
                    <SelectTrigger size="sm" className="h-7 w-24 bg-white text-[9px]" aria-label="Filter training by year"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-white font-['Poppins']"><SelectItem value="2026">2026</SelectItem><SelectItem value="2025">2025</SelectItem></SelectContent>
                  </Select>
                } />
                <div className="mb-3 border-y border-border py-3">
                  <div className="mb-3 flex items-end justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-1">
                        <strong className="text-[24px] leading-none" style={{ color: C.purple }}>{displayedTrainingHours}</strong>
                        <span className="text-[10px] font-semibold" style={{ color: C.tertiary400 }}>hours</span>
                      </div>
                      <p className="mt-1 text-[8px] font-medium" style={{ color: C.tertiary300 }}>Training completed in {trainingYear}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-[12px] font-bold" style={{ color: C.magenta }}>{displayedTrainingCompletion}%</div>
                      <div className="text-[8px] font-medium" style={{ color: C.tertiary400 }}>{displayedCompletedTrainings} of {trainingRecords.length} requests completed</div>
                    </div>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full" style={{ background: C.tertiary100 }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${displayedTrainingCompletion}%`, background: `linear-gradient(90deg, ${C.purple}, ${C.magenta})` }}
                    />
                  </div>
                </div>
                <h3 className="mb-1 text-[9px] font-semibold" style={{ color: C.tertiary400 }}>Request summary</h3>
                <ul className="divide-y divide-border">
                  {trainingProgress.map(item => (
                    <li key={item.label} className="flex items-center justify-between gap-3 py-2">
                      <div className="min-w-0">
                        <div className="truncate text-[10px] font-semibold">{item.label}</div>
                        <div className="truncate text-[8px]" style={{ color: C.tertiary400 }}>{item.detail}</div>
                      </div>
                      <strong className="text-[12px]" style={{ color: C.tertiary400 }}>{item.count}</strong>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-border pt-3">
                  <h3 className="mb-1 text-[9px] font-semibold" style={{ color: C.tertiary400 }}>Training records</h3>
                  <ul className="divide-y divide-border">
                    {pagedTrainings.map(item => (
                      <li key={`${item.employee}-${item.programme}`} className="py-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Button type="button" variant="link" className="h-auto justify-start whitespace-normal p-0 text-left text-[11px] font-semibold" onClick={() => setTrainingDetail({ training: item.programme, date: item.trainingDate, duration: item.hours, status: item.status })}>{item.programme}</Button>
                            <div className="truncate text-[9px]" style={{ color: C.tertiary400 }}>{item.employee}</div>
                          </div>
                          <span className="flex-shrink-0"><Status value={item.status} /></span>
                        </div>
                        <dl className="mt-1.5 grid grid-cols-[1fr_1fr_auto] gap-x-3">
                          {[["Requested", item.requested], ["Training date", item.trainingDate], ["Hours", String(item.hours)]].map(([label, value]) => (
                            <div key={label} className="min-w-0">
                              <dt className="text-[8px]" style={{ color: C.tertiary300 }}>{label}</dt>
                              <dd className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </li>
                    ))}
                  </ul>
                  <TablePagination page={safeTrainingTablePage} pages={trainingTablePages} onChange={setTrainingTablePage} label="Training records" />
                </div>
              </Card>
            </div>

            <Card>
              <SectionHead title="Disciplinary & Grievance History" action={<Input value={disciplineSearch} onChange={event => { setDisciplineSearch(event.target.value); setDisciplinePage(1); }} placeholder="Search records" className="h-8 w-52 text-xs" />} />
              <DataTable columns={["#", "Type", "Reference Number", "Issued Date", "Category", "Penalty / Resolution", "Description", "Actions"]} rows={disciplineRows.map((item, index) => [(disciplinePage - 1) * 2 + index + 1, item.type, item.reference, item.issued, item.category, item.penalty, item.description, <ActionDropdown key={item.reference} label={`Actions for ${item.reference}`} items={[{ label: "View", icon: Eye, onSelect: () => setDisciplineDetail(item) }]} />])} />
              <div className="mt-3 flex items-center justify-end gap-2"><Button variant="soft" size="sm" disabled={disciplinePage <= 1} onClick={() => setDisciplinePage(page => page - 1)}>Previous</Button><span className="text-[9px]">{disciplinePage} of {disciplinePages}</span><Button variant="soft" size="sm" disabled={disciplinePage >= disciplinePages} onClick={() => setDisciplinePage(page => page + 1)}>Next</Button></div>
            </Card>
            {record && <AcrossNotchHR employee={record} />}
        </div>

      </main>

      {editor && (
        <Modal title={`${editor.index === undefined ? "Add" : "Edit"} ${editor.kind.charAt(0).toUpperCase() + editor.kind.slice(1)}`} onClose={() => setEditor(null)}>
          <form className="grid gap-3" onSubmit={saveEditor}>
            {editor.kind === "competency" && <><label className="grid gap-1 text-[10px] font-semibold">Competency<Input required value={draft.competency ?? ""} onChange={event => setDraft(current => ({ ...current, competency: event.target.value }))} /></label><label className="grid gap-1 text-[10px] font-semibold">Proficiency<Select value={draft.proficiency ?? "Intermediate"} onValueChange={value => setDraft(current => ({ ...current, proficiency: value }))}><SelectTrigger className="bg-white"><SelectValue /></SelectTrigger><SelectContent className="bg-white font-['Poppins']">{["Beginner", "Intermediate", "Advanced", "Expert"].map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></label><label className="grid gap-1 text-[10px] font-semibold">Experience<Input required value={draft.experience ?? ""} onChange={event => setDraft(current => ({ ...current, experience: event.target.value }))} placeholder="e.g. 3 years" /></label></>}
            {editor.kind === "academic" && <>{(["institution", "qualification", "course", "year"] as const).map(field => <label key={field} className="grid gap-1 text-[10px] font-semibold capitalize">{field}<Input required value={draft[field] ?? ""} onChange={event => setDraft(current => ({ ...current, [field]: event.target.value }))} /></label>)}</>}
            {editor.kind === "work" && <>{(["organisation", "jobRole", "period"] as const).map(field => <label key={field} className="grid gap-1 text-[10px] font-semibold">{field === "jobRole" ? "Job Role" : field.charAt(0).toUpperCase() + field.slice(1)}<Input required value={draft[field] ?? ""} onChange={event => setDraft(current => ({ ...current, [field]: event.target.value }))} /></label>)}</>}
            <div className="mt-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setEditor(null)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        </Modal>
      )}

      {deleteState && <Modal title="Confirm Delete" onClose={() => setDeleteState(null)} width={440}><div className="flex gap-3"><AlertTriangle style={{ color: S.error }} /><p className="text-xs">Delete <strong>{deleteState.label}</strong>? This action cannot be undone.</p></div><div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setDeleteState(null)}>Cancel</Button><Button variant="destructive" onClick={confirmDelete}>Delete</Button></div></Modal>}
      {detail && <Modal title={detail.title} onClose={() => setDetail(null)} width={480}>{detail.rows.map(([label, value]) => <InfoRow key={label} label={label} value={value} />)}</Modal>}
      {chatRecipient && (
        <Modal title="Employee Message" onClose={() => setChatRecipient(null)} width={520}>
          <div className="mb-4 flex items-center gap-3 border-b border-border pb-4">
            <EmployeeAvatar name={chatRecipient.name} className="size-11" />
            <div className="min-w-0">
              <div className="truncate text-[12px] font-semibold">{chatRecipient.name}</div>
              <div className="truncate text-[9px]" style={{ color: C.tertiary400 }}>{chatRecipient.role}</div>
            </div>
          </div>
          <div className="grid max-h-72 gap-3 overflow-y-auto rounded-xl border border-border p-3">
            {(conversations[chatRecipient.name] ?? []).map(message => (
              <div key={message.id} className={`flex ${message.direction === "outgoing" ? "justify-end" : "justify-start"}`}>
                <div
                  className="max-w-[82%] rounded-xl px-3 py-2"
                  style={{ background: message.direction === "outgoing" ? C.magenta100 : C.tertiary100, color: C.tertiary400 }}
                >
                  <p className="whitespace-pre-wrap text-[10px] leading-relaxed">{message.text}</p>
                  <span className="mt-1 block text-right text-[8px]" style={{ color: C.tertiary400 }}>{message.sentAt}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2">
            <Textarea value={messageDraft} onChange={event => setMessageDraft(event.target.value)} placeholder={`Message ${chatRecipient.name}`} aria-label={`Message ${chatRecipient.name}`} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setChatRecipient(null)}>Close</Button>
              <Button type="button" disabled={!messageDraft.trim()} onClick={sendMessage}><Send /> Send</Button>
            </div>
          </div>
        </Modal>
      )}
      {taxHistoryOpen && <Modal title="Tax & Pension Details" onClose={() => setTaxHistoryOpen(false)}><TaxPensionTabs value={taxTab} onChange={setTaxTab} />{taxTab === "tax" ? <div className="mt-3"><DataTable columns={["Month", "Tax Amount", "Status"]} rows={profileData.tax.history.map(item => [item.month, formatNaira(item.amount), <Status key={item.month} value={item.status} />])} /></div> : <div><InfoRow label="PFA" value={profileData.pension.pfa} /><InfoRow label="RSA ID" value={profileData.pension.rsaId} /><InfoRow label="Current Month" value={formatNaira(profileData.pension.monthly)} /><InfoRow label="Annual" value={formatNaira(profileData.pension.annual)} /><InfoRow label="Status" value={profileData.pension.status} /></div>}</Modal>}
      {addLoanOpen && (
        <Modal title="Add Loan" onClose={() => setAddLoanOpen(false)} width={560}>
          <div className="mb-4 rounded-lg border px-3 py-2 text-[10px]" style={{ background: S.warning50, borderColor: S.warning, color: C.tertiary400 }}>This creates a local record only. It is not verified employee information.</div>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={addLoan}>
            <label className="grid gap-1 text-[10px] font-semibold">Loan Type<Select value={loanDraft.loanType} onValueChange={value => setLoanDraft(current => ({ ...current, loanType: value }))}><SelectTrigger className="bg-white"><SelectValue /></SelectTrigger><SelectContent className="bg-white font-['Poppins']">{["Personal Loan", "Asset Finance", "Emergency Loan", "Salary Advance"].map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></label>
            <label className="grid gap-1 text-[10px] font-semibold">Start Date<Input required type="date" value={loanDraft.startDate} onChange={event => setLoanDraft(current => ({ ...current, startDate: event.target.value }))} /></label>
            <label className="grid gap-1 text-[10px] font-semibold">Loan Amount<Input required type="number" min="0" step="0.01" value={loanDraft.loanAmount} onChange={event => setLoanDraft(current => ({ ...current, loanAmount: event.target.value }))} /></label>
            <label className="grid gap-1 text-[10px] font-semibold">Repayment Amount<Input required type="number" min="0" step="0.01" value={loanDraft.repaymentAmount} onChange={event => setLoanDraft(current => ({ ...current, repaymentAmount: event.target.value }))} /></label>
            <label className="grid gap-1 text-[10px] font-semibold">Outstanding Balance<Input required type="number" min="0" step="0.01" value={loanDraft.outstandingBalance} onChange={event => setLoanDraft(current => ({ ...current, outstandingBalance: event.target.value }))} /></label>
            <label className="grid gap-1 text-[10px] font-semibold">Status<Select value={loanDraft.status} onValueChange={value => setLoanDraft(current => ({ ...current, status: value as LoanRecord["status"] }))}><SelectTrigger className="bg-white"><SelectValue /></SelectTrigger><SelectContent className="bg-white font-['Poppins']">{["Active", "Pending", "Completed"].map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></label>
            <div className="mt-2 flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="outline" onClick={() => setAddLoanOpen(false)}>Cancel</Button><Button type="submit"><Plus /> Add Loan</Button></div>
          </form>
        </Modal>
      )}
      {viewingLoan && (
        <Modal title={viewingLoan.reference} onClose={() => setViewingLoan(null)} width={500}>
          {/* Internal note: loans added here are kept in this browser session only and are not verified employee information. */}
          <InfoRow label="Loan Type" value={viewingLoan.loanType} />
          <InfoRow label="Loan Amount" value={formatNaira(viewingLoan.loanAmount)} />
          <InfoRow label="Repayment Amount" value={formatNaira(viewingLoan.repaymentAmount)} />
          <InfoRow label="Outstanding Balance" value={formatNaira(viewingLoan.outstandingBalance)} />
          <InfoRow label="Start Date" value={viewingLoan.startDate} />
          <InfoRow label="Status" value={viewingLoan.status} />
        </Modal>
      )}
      {historyView && <Modal title="Complete Work History" onClose={() => setHistoryView(false)}>{renderWork()}</Modal>}
      {leaveHistoryOpen && (
        <Modal title="Leave History" onClose={() => setLeaveHistoryOpen(false)}>
          <div className="mb-4 flex items-center justify-end gap-2">
            <span className="text-[10px] font-semibold" style={{ color: C.tertiary400 }}>Year</span>
            <Select value={leaveYear} onValueChange={setLeaveYear}>
              <SelectTrigger size="sm" className="w-36 bg-white text-[10px]" aria-label="Filter leave history by year">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white font-['Poppins']">
                <SelectItem value="All">All Years</SelectItem>
                {leaveYears.map(year => <SelectItem key={year} value={year}>{year}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <DataTable
            columns={["Leave Type", "Start Date", "End Date", "Days", "Status"]}
            rows={visibleLeaveHistory.map(item => [item.type, item.start, item.end, item.days, <Status key={`${item.type}-${item.start}`} value={item.status} />])}
          />
        </Modal>
      )}
      {trainingDetail && <Modal title={trainingDetail.training} onClose={() => setTrainingDetail(null)} width={480}><InfoRow label="Date" value={trainingDetail.date} /><InfoRow label="Duration" value={`${trainingDetail.duration} hours`} /><InfoRow label="Status" value={trainingDetail.status} /></Modal>}
      {disciplineDetail && <Modal title={disciplineDetail.reference} onClose={() => setDisciplineDetail(null)} width={520}><InfoRow label="Type" value={disciplineDetail.type} /><InfoRow label="Issued Date" value={disciplineDetail.issued} /><InfoRow label="Category" value={disciplineDetail.category} /><InfoRow label="Penalty" value={disciplineDetail.penalty} /><InfoRow label="Description" value={disciplineDetail.description} /></Modal>}
      {teamAction === "assign-manager" && (
        <Modal title="Assign Manager" onClose={() => setTeamAction(null)} width={540}>
          <p className="mb-4 text-[10px]" style={{ color: C.tertiary400 }}>Select an employee to manage {employeeName}. The employee cannot report to themselves.</p>
          <Select value={selectedManagerId} onValueChange={setSelectedManagerId}>
            <SelectTrigger className="bg-white" aria-label="Select manager"><SelectValue placeholder="Select a manager" /></SelectTrigger>
            <SelectContent className="max-h-72 bg-white font-['Poppins']">
              {relationshipCandidates.map(candidate => (
                <SelectItem key={candidate.id} value={String(candidate.id)}>{candidate.name} · {candidate.role}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedManagerId && (() => {
            const selectedManager = relationshipCandidates.find(candidate => candidate.id === Number(selectedManagerId));
            return selectedManager ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-border p-3">
                <EmployeeAvatar name={selectedManager.name} className="size-10" />
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-semibold">{selectedManager.name}</div>
                  <div className="truncate text-[9px]" style={{ color: C.tertiary400 }}>{selectedManager.role} · {selectedManager.department}</div>
                </div>
              </div>
            ) : null;
          })()}
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setTeamAction(null)}>Cancel</Button>
            <Button type="button" disabled={!selectedManagerId} onClick={() => {
              const selectedManager = relationshipCandidates.find(candidate => candidate.id === Number(selectedManagerId));
              if (selectedManager) setManager(selectedManager);
              setTeamAction(null);
            }}>Assign Manager</Button>
          </div>
        </Modal>
      )}
      {teamAction === "remove-manager" && (
        <Modal title="Remove Manager" onClose={() => setTeamAction(null)} width={460}>
          <div className="flex items-start gap-3">
            <AlertTriangle className="size-5 flex-shrink-0" style={{ color: S.warning }} />
            <div>
              <p className="text-xs font-semibold">{manager ? `Remove ${manager.name} as ${employeeName}'s manager?` : "No manager is currently assigned."}</p>
              <p className="mt-2 text-[10px]" style={{ color: C.tertiary400 }}>This removes the reporting relationship. You can assign a manager again at any time.</p>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setTeamAction(null)}>Cancel</Button>
            <Button type="button" variant="destructive" disabled={!manager} onClick={() => { setManager(null); setTeamAction(null); }}>Remove Manager</Button>
          </div>
        </Modal>
      )}
      {teamAction === "assign-subordinates" && (
        <Modal title="Assign Subordinates" onClose={() => setTeamAction(null)} width={620}>
          <p className="mb-3 text-[10px]" style={{ color: C.tertiary400 }}>Select one or more employees. The current employee and existing reporting relationships are excluded.</p>
          <div className="grid max-h-80 gap-1 overflow-y-auto rounded-xl border border-border p-2">
            {assignableSubordinates.map(candidate => {
              const checked = selectedRelationshipIds.includes(candidate.id);
              return (
                <Button key={candidate.id} type="button" variant="ghost" className="h-auto justify-start p-2 text-left" onClick={() => setSelectedRelationshipIds(current => checked ? current.filter(id => id !== candidate.id) : [...current, candidate.id])}>
                  <Checkbox checked={checked} tabIndex={-1} aria-label={`Assign ${candidate.name} as subordinate`} />
                  <EmployeeAvatar name={candidate.name} className="size-8" />
                  <span className="min-w-0">
                    <strong className="block truncate text-[10px]">{candidate.name}</strong>
                    <span className="block truncate text-[9px]" style={{ color: C.tertiary400 }}>{candidate.role} · {candidate.department}</span>
                  </span>
                </Button>
              );
            })}
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setTeamAction(null)}>Cancel</Button>
            <Button type="button" disabled={selectedRelationshipIds.length === 0} onClick={() => {
              const additions = assignableSubordinates.filter(candidate => selectedRelationshipIds.includes(candidate.id));
              setSubordinates(current => [...current, ...additions]);
              setTeamPage(1);
              setTeamAction(null);
            }}>Assign {selectedRelationshipIds.length || ""} Subordinate{selectedRelationshipIds.length === 1 ? "" : "s"}</Button>
          </div>
        </Modal>
      )}
      {teamAction === "remove-subordinates" && (
        <Modal title="Remove Subordinates" onClose={() => setTeamAction(null)} width={620}>
          <div className="mb-3 flex items-start gap-3">
            <AlertTriangle className="size-5 flex-shrink-0" style={{ color: S.warning }} />
            <p className="text-[10px]" style={{ color: C.tertiary400 }}>Select the reporting relationships to remove, then confirm. Employee directory records will not be deleted.</p>
          </div>
          <div className="grid max-h-80 gap-1 overflow-y-auto rounded-xl border border-border p-2">
            {subordinates.map(candidate => {
              const checked = selectedRelationshipIds.includes(candidate.id);
              return (
                <Button key={`${candidate.id}-${candidate.name}`} type="button" variant="ghost" className="h-auto justify-start p-2 text-left" onClick={() => setSelectedRelationshipIds(current => checked ? current.filter(id => id !== candidate.id) : [...current, candidate.id])}>
                  <Checkbox checked={checked} tabIndex={-1} aria-label={`Remove ${candidate.name} as subordinate`} />
                  <EmployeeAvatar name={candidate.name} className="size-8" />
                  <span className="min-w-0">
                    <strong className="block truncate text-[10px]">{candidate.name}</strong>
                    <span className="block truncate text-[9px]" style={{ color: C.tertiary400 }}>{candidate.role}</span>
                  </span>
                </Button>
              );
            })}
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setTeamAction(null)}>Cancel</Button>
            <Button type="button" variant="destructive" disabled={selectedRelationshipIds.length === 0} onClick={() => {
              setSubordinates(current => current.filter(candidate => !selectedRelationshipIds.includes(candidate.id)));
              setTeamPage(1);
              setTeamAction(null);
            }}>Remove Selected</Button>
          </div>
        </Modal>
      )}
      {quickPanel === "team" && (
        <Modal title="Manage Team Information" onClose={() => setQuickPanel(null)}>
          <DataTable
            columns={["Employee", "Job Role", "Relationship", "Chat"]}
            rows={[
              ...(manager ? [[
                manager.name,
                manager.role,
                "Manager",
                <Button key={`manager-${manager.name}`} variant="soft" size="sm" onClick={() => { setQuickPanel(null); openChat(manager.name, manager.role); }}><MessageCircle /> Chat</Button>,
              ]] : []),
              ...subordinates.map(item => [
                item.name,
                item.role,
                "Subordinate",
                <Button key={item.name} variant="soft" size="sm" onClick={() => { setQuickPanel(null); openChat(item.name, item.role); }}><MessageCircle /> Chat</Button>,
              ]),
            ]}
          />
        </Modal>
      )}
      {quickPanel === "cadre" && (
        <Modal title="Manage Current Cadre" onClose={() => setQuickPanel(null)} width={480}>
          <InfoRow label="Current Cadre" value={currentCadre} />
          <label className="mt-4 grid gap-1 text-[10px] font-semibold">Select Cadre
            <Select value={cadreSelection} onValueChange={setCadreSelection}><SelectTrigger className="bg-white"><SelectValue /></SelectTrigger><SelectContent className="bg-white font-['Poppins']">{cadreNames.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select>
          </label>
          <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setQuickPanel(null)}>Cancel</Button><Button onClick={() => { setCurrentCadre(cadreSelection); setQuickPanel(null); }}>Save Cadre</Button></div>
        </Modal>
      )}
      {quickPanel === "promotion" && (
        <Modal title="Promote Employee" onClose={() => setQuickPanel(null)} width={480}>
          <InfoRow label="Current Cadre" value={currentCadre} />
          <InfoRow label="Suggested Cadre" value={suggestedCadre} />
          <label className="mt-4 grid gap-1 text-[10px] font-semibold">Promotion Cadre
            <Select value={promotionSelection} onValueChange={setPromotionSelection}><SelectTrigger className="bg-white"><SelectValue /></SelectTrigger><SelectContent className="bg-white font-['Poppins']">{cadreNames.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select>
          </label>
          <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setQuickPanel(null)}>Cancel</Button><Button onClick={() => { setCurrentCadre(promotionSelection); setSuggestedCadre("No Suggestion"); setQuickPanel(null); }}>Promote</Button></div>
        </Modal>
      )}
      {(quickPanel === "bonus" || quickPanel === "deduction" || quickPanel === "taxRelief" || quickPanel === "benefits") && (() => {
        const labels = { bonus: "Bonus", deduction: "Deduction", taxRelief: "Tax Relief", benefits: "Benefits" } as const;
        const label = labels[quickPanel];
        return (
          <Modal title={`Manage ${label}`} onClose={() => setQuickPanel(null)} width={500}>
            <InfoRow label="Employee" value={employeeName} />
            <InfoRow label="Current Status" value={salaryActionStatus[quickPanel] ?? "No active configuration"} />
            <p className="mt-3 text-[10px]" style={{ color: C.tertiary400 }}>Configure this salary-related item for the employee without changing the masked salary values.</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setQuickPanel(null)}>Cancel</Button>
              <Button onClick={() => { setSalaryActionStatus(current => ({ ...current, [quickPanel]: "Configured" })); setQuickPanel(null); }}>Save {label}</Button>
            </div>
          </Modal>
        );
      })()}
      {employeeAction && (
        <Modal title={employeeAction === "confirm" ? "Confirm Employee" : "Terminate Employee"} onClose={() => setEmployeeAction(null)} width={480}>
          <div className="flex items-start gap-3">
            {employeeAction === "confirm" ? <UserCheck style={{ color: S.success }} /> : <AlertTriangle style={{ color: S.error }} />}
            <div>
              <p className="text-xs font-semibold" style={{ color: C.tertiary400 }}>
                {employeeAction === "confirm" ? `Confirm ${employeeName}?` : `Terminate ${employeeName}?`}
              </p>
              <p className="mt-2 text-[10px]" style={{ color: C.tertiary400 }}>
                {employeeAction === "confirm"
                  ? "This will update the local confirmation status to Confirmed."
                  : "This will update the local employment status to Terminated and work status to Unavailable."}
              </p>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEmployeeAction(null)}>Cancel</Button>
            <Button
              type="button"
              variant={employeeAction === "terminate" ? "destructive" : "default"}
              onClick={() => {
                if (employeeAction === "confirm") setConfirmationStatus("Confirmed");
                if (employeeAction === "terminate") {
                  setEmploymentStatus("Terminated");
                  setWorkStatus("Unavailable");
                }
                setEmployeeAction(null);
              }}
            >
              {employeeAction === "confirm" ? <UserCheck /> : <UserX />}
              {employeeAction === "confirm" ? "Confirm Employee" : "Terminate Employee"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
