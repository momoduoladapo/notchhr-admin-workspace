import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { BackButton } from "./components/BackButton";
import { format } from "date-fns";
import {
  ArrowRightLeft,
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Search,
  Upload,
  UserRound,
} from "lucide-react";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Calendar } from "./components/ui/calendar";
import { Checkbox } from "./components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/table";
import { Textarea } from "./components/ui/textarea";
import type { BranchEmployee, BranchRecord } from "./branches";
import { BRANCH_EMPLOYEES } from "./branches";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import type { DepartmentRecord } from "./departments";
import { toast } from "./lib/toast";
import { C, KPI_CARD_RADIUS, S, type ViewMode } from "./tokens";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import { KpiCardLabel } from "./StructureOverviewSections";
import { DEFAULT_TRANSFERS, type TransferRecord } from "./transfers";

type TransferTab = "pending" | "approved" | "declined" | "completed";
type Option = { value: string; label: string; detail?: string };

const TRANSFER_TABS: Array<{
  id: TransferTab;
  label: string;
  status: TransferRecord["status"];
}> = [
  { id: "pending", label: "Pending", status: "Pending Approval" },
  { id: "approved", label: "Request Approved", status: "Approved" },
  { id: "declined", label: "Declined", status: "Declined" },
  { id: "completed", label: "Completed", status: "Completed" },
];

function SearchableSelect({
  value,
  options,
  placeholder,
  searchPlaceholder,
  onChange,
}: {
  value: string;
  options: Option[];
  placeholder: string;
  searchPlaceholder: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = options.filter(option =>
    `${option.label} ${option.detail ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );
  const selected = options.find(option => option.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="w-full justify-between font-normal" aria-label={placeholder}>
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <ChevronDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-2">
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder={searchPlaceholder} className="h-8 pl-9 text-xs" />
        </div>
        <div className="max-h-52 overflow-y-auto grid gap-1">
          {filtered.map(option => (
            <Button
              key={option.value}
              type="button"
              variant={value === option.value ? "secondary" : "ghost"}
              className="h-auto w-full justify-start px-2 py-2 text-left"
              onClick={() => {
                onChange(option.value);
                setOpen(false);
                setSearch("");
              }}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-semibold">{option.label}</span>
                {option.detail && <span className="block truncate text-[9px] font-normal text-muted-foreground">{option.detail}</span>}
              </span>
              {value === option.value && <Check className="size-3.5" />}
            </Button>
          ))}
          {filtered.length === 0 && <div className="py-7 text-center text-xs text-muted-foreground">No options match your search.</div>}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function currentEmployment(
  employee: BranchEmployee,
  branches: BranchRecord[],
  departments: DepartmentRecord[],
) {
  const branch = branches.find(item => item.employeeIds.includes(employee.id));
  const department = departments.find(item =>
    Boolean(item.employeeAssignments?.[employee.id])
  );
  return {
    department: department?.name ?? "No department assigned",
    role: employee.jobRole || "No job role specified",
    branch: branch?.name ?? "No branch assigned",
  };
}

function StatusBadge({ status }: { status: TransferRecord["status"] }) {
  const palette = status === "Approved"
    ? { background: S.success50, color: S.success }
    : status === "Declined"
      ? { background: S.error50, color: S.error }
      : status === "Completed"
        ? { background: C.purple100, color: C.purple }
        : { background: S.warning50, color: S.warning };
  return <Badge variant="outline" className="border-transparent text-[9px]" style={palette}>{status}</Badge>;
}

export function SummaryCard({
  label,
  value,
  icon: Icon,
  background,
  color,
  info,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  background: string;
  color: string;
  info?: string;
}) {
  return (
    <div className={`relative flex min-w-0 items-center gap-3 ${KPI_CARD_RADIUS.inner} border bg-white p-3`} style={{ borderColor: "var(--c-border-solid)" }}>
      <div className="flex size-9 flex-shrink-0 items-center justify-center rounded-xl" style={{ background }}>
        <Icon size={16} style={{ color }} />
      </div>
      <div className="min-w-0">
        <div className="mb-1.5 text-[18px] font-bold leading-none" style={{ color: C.tertiary400 }}>{value}</div>
        <KpiCardLabel label={label} info={info} />
      </div>
    </div>
  );
}

function TransferDetailsDialog({
  transfer,
  onOpenChange,
}: {
  transfer: TransferRecord | null;
  onOpenChange: (open: boolean) => void;
}) {
  if (!transfer) return null;
  const rows = [
    ["Employee Name", transfer.employeeName],
    ["Current Department", transfer.currentDepartment],
    ["Current Branch", transfer.currentBranch],
    ["Current Role", transfer.currentRole],
    ["Requested Department", transfer.requestedDepartment],
    ["Requested Branch", transfer.requestedBranch],
    ["Requested Role", transfer.requestedRole],
    ["Requested By", transfer.requestedBy],
    ["Status", transfer.status],
    ["Effective Date", transfer.effectiveDate],
    ["Allow Employee to Decline", transfer.allowDecline === undefined ? "Not specified" : transfer.allowDecline ? "Yes" : "No"],
    ["Supporting Document", transfer.supportingDocument ?? "None"],
    ["Reason for Transfer", transfer.reason ?? "Not supplied"],
  ];
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Transfer Details</DialogTitle>
          <DialogDescription className="text-xs">Full information for the selected transfer request.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 rounded-xl border border-border p-4">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-border py-2 last:border-0">
              <span className="text-[10px] text-muted-foreground">{label}</span>
              <span className="max-w-[60%] text-right text-[10px] font-semibold">{value}</span>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TransferWorkflowDialog({
  open,
  branches,
  departments,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  branches: BranchRecord[];
  departments: DepartmentRecord[];
  onOpenChange: (open: boolean) => void;
  onSubmit: (record: TransferRecord) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<"employee" | "details">("employee");
  const [employeeId, setEmployeeId] = useState("");
  const [allowDecline, setAllowDecline] = useState(false);
  const [departmentId, setDepartmentId] = useState("");
  const [role, setRole] = useState("");
  const [branchId, setBranchId] = useState("");
  const [effectiveDate, setEffectiveDate] = useState<Date>();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedFile, setUploadedFile] = useState("");
  const [fileError, setFileError] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setStage("employee");
      setEmployeeId("");
      setAllowDecline(false);
      setDepartmentId("");
      setRole("");
      setBranchId("");
      setEffectiveDate(undefined);
      setSelectedFile(null);
      setUploadedFile("");
      setFileError("");
      setReason("");
      setError("");
    }
  }, [open]);

  const employee = BRANCH_EMPLOYEES.find(item => item.id === employeeId);
  const current = employee ? currentEmployment(employee, branches, departments) : null;
  const employeeOptions = BRANCH_EMPLOYEES.map(item => ({
    value: item.id,
    label: `${item.firstName} ${item.lastName}`,
    detail: `${item.email} · ${item.jobRole}`,
  }));
  const departmentOptions = departments.map(item => ({ value: item.id, label: item.name }));
  const branchOptions = branches.map(item => ({ value: item.id, label: item.name }));
  const roleOptions: Option[] = [
    { value: "no-job-role", label: "No job role specified" },
    ...Array.from(new Set(BRANCH_EMPLOYEES.map(item => item.jobRole)))
      .sort()
      .map(item => ({ value: item, label: item })),
  ];

  const pickFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;
    const valid = /\.(pdf|doc|docx)$/i.test(file.name);
    if (!valid) {
      setSelectedFile(null);
      setUploadedFile("");
      setFileError("Select a PDF, DOC, or DOCX supporting document.");
      return;
    }
    setSelectedFile(file);
    setUploadedFile("");
    setFileError("");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!employee || !current) return;
    if (!departmentId || !role || !branchId || !effectiveDate) {
      setError("Select a new department, role, branch, and effective date.");
      return;
    }
    if (!reason.trim()) {
      setError("Reason for Transfer is required.");
      return;
    }
    const requestedDepartment = departments.find(item => item.id === departmentId)?.name;
    const requestedBranch = branches.find(item => item.id === branchId)?.name;
    const requestedRole = role === "no-job-role" ? "No job role specified" : role;
    if (!requestedDepartment || !requestedBranch) return;

    onSubmit({
      id: `transfer-${Date.now()}`,
      employeeName: `${employee.firstName} ${employee.lastName}`,
      currentDepartment: current.department,
      currentBranch: current.branch,
      currentRole: current.role,
      requestedDepartment,
      requestedBranch,
      requestedRole,
      requestedBy: "admin",
      status: "Pending Approval",
      effectiveDate: format(effectiveDate, "MMM d, yyyy"),
      effectiveDateValue: format(effectiveDate, "yyyy-MM-dd"),
      allowDecline,
      reason: reason.trim(),
      supportingDocument: uploadedFile || selectedFile?.name,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`max-h-[92vh] overflow-y-auto font-['Poppins'] ${stage === "details" ? "sm:max-w-3xl" : "sm:max-w-lg"}`}>
        {stage === "employee" ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-base">Select Employee</DialogTitle>
              <DialogDescription className="text-xs">Choose one employee from the existing Employee Directory.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label className="text-xs">Employee</Label>
              <SearchableSelect
                value={employeeId}
                options={employeeOptions}
                placeholder="Search and select one employee"
                searchPlaceholder="Search employee by name or email"
                onChange={setEmployeeId}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="button" disabled={!employeeId} onClick={() => setStage("details")}>Continue</Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={submit} className="grid gap-5" noValidate>
            <DialogHeader>
              <DialogTitle className="text-base">Initiate Employee Transfer</DialogTitle>
              <DialogDescription className="text-xs">Submit a pending transfer request for {employee?.firstName} {employee?.lastName}.</DialogDescription>
            </DialogHeader>

            <section className="grid gap-3">
              <div className="text-xs font-bold" style={{ color: C.tertiary400 }}>Current Employment Details</div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["Current Department", current?.department],
                  ["Current Role", current?.role],
                  ["Current Branch", current?.branch],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-border p-3">
                    <div className="text-[9px]" style={{ color: C.tertiary400 }}>{label}</div>
                    <div className="mt-1 text-[11px] font-semibold">{value}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-4 border-t border-border pt-4">
              <div className="text-xs font-bold" style={{ color: C.tertiary400 }}>Transfer Details</div>
              <Label className="flex items-center gap-2 rounded-xl border border-border p-3 text-xs">
                <Checkbox checked={allowDecline} onCheckedChange={checked => setAllowDecline(Boolean(checked))} />
                Allow employee to decline
              </Label>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label className="text-xs">New Department <span className="text-destructive">*</span></Label>
                  <SearchableSelect value={departmentId} options={departmentOptions} placeholder="Select new department" searchPlaceholder="Search departments" onChange={value => { setDepartmentId(value); setError(""); }} />
                </div>
                <div className="grid gap-2">
                  <Label className="text-xs">New Role <span className="text-destructive">*</span></Label>
                  <SearchableSelect value={role} options={roleOptions} placeholder="Select new role" searchPlaceholder="Search job roles" onChange={value => { setRole(value); setError(""); }} />
                </div>
                <div className="grid gap-2">
                  <Label className="text-xs">New Branch <span className="text-destructive">*</span></Label>
                  <SearchableSelect value={branchId} options={branchOptions} placeholder="Select new branch" searchPlaceholder="Search branches" onChange={value => { setBranchId(value); setError(""); }} />
                </div>
                <div className="grid gap-2">
                  <Label className="text-xs">Effective Date <span className="text-destructive">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button type="button" variant="outline" className="justify-start font-normal" aria-label="Select effective date">
                        <CalendarDays /> {effectiveDate ? format(effectiveDate, "MMM d, yyyy") : "Select effective date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto p-0">
                      <Calendar mode="single" selected={effectiveDate} onSelect={date => { setEffectiveDate(date); setError(""); }} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="grid gap-2">
                <Label className="text-xs">Supporting Document</Label>
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border p-3">
                  <Input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={pickFile} aria-label="Choose supporting document" />
                  <FileText className="size-4" style={{ color: C.purple }} />
                  <span className="min-w-0 flex-1 truncate text-[10px] text-muted-foreground">
                    {uploadedFile ? `${uploadedFile} uploaded` : selectedFile?.name ?? "PDF, DOC, or DOCX"}
                  </span>
                  <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>{selectedFile ? "Replace File" : "Browse File"}</Button>
                  {selectedFile && !uploadedFile && (
                    <Button type="button" size="sm" onClick={() => {
                      setUploadedFile(selectedFile.name);
                      toast.success("Supporting document uploaded.");
                    }}><Upload /> Upload Document</Button>
                  )}
                </div>
                {fileError && <p className="text-xs text-destructive" role="alert">{fileError}</p>}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="transfer-reason" className="text-xs">Reason for Transfer <span className="text-destructive">*</span></Label>
                <Textarea
                  id="transfer-reason"
                  value={reason}
                  onChange={event => {
                    setReason(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter reason for transfer"
                  aria-invalid={Boolean(error)}
                />
              </div>
              {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
            </section>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Submit Transfer</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function EmployeeTransferPage({
  branches,
  departments,
  onBack,
  viewMode: previewMode = "desktop",
  navigationControl,
  horizontalNavigation,
  onViewEmployee,
}: {
  branches: BranchRecord[];
  departments: DepartmentRecord[];
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
}) {
  const [records, setRecords] = useState<TransferRecord[]>(() => {
    try {
      const stored = sessionStorage.getItem("notchhr-transfers-prototype-v2");
      if (!stored) return DEFAULT_TRANSFERS;
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : DEFAULT_TRANSFERS;
    } catch {
      return DEFAULT_TRANSFERS;
    }
  });
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TransferTab>("pending");
  const [page, setPage] = useState(1);
  const [viewingTransfer, setViewingTransfer] = useState<TransferRecord | null>(null);
  const [tableWidth, setTableWidth] = useState<"compact" | "full">("full");
  const [workflowOpen, setWorkflowOpen] = useState(false);
  // Follows the real screen width (phones and tablets) unless a preview size is chosen.
  const viewMode = useScreenViewMode(previewMode);
  const isMobile = viewMode === "mobile";
  const pageSize = 4;

  useEffect(() => {
    sessionStorage.setItem("notchhr-transfers-prototype-v2", JSON.stringify(records));
  }, [records]);

  // One card per status, so the four status cards always add up to Total Transfers.
  // (Before, Completed transfers were in the total but had no card of their own.)
  const summary = {
    total: records.length,
    pending: records.filter(item => item.status === "Pending Approval").length,
    approved: records.filter(item => item.status === "Approved").length,
    completed: records.filter(item => item.status === "Completed").length,
    declined: records.filter(item => item.status === "Declined").length,
  };
  const tabCounts = useMemo(() => ({
    pending: records.filter(item => item.status === "Pending Approval").length,
    approved: records.filter(item => item.status === "Approved").length,
    declined: records.filter(item => item.status === "Declined").length,
    completed: records.filter(item => item.status === "Completed").length,
  }), [records]);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const selectedStatus = TRANSFER_TABS.find(tab => tab.id === activeTab)?.status;
    const tabRecords = records.filter(record => record.status === selectedStatus);
    if (!query) return tabRecords;
    return tabRecords.filter(record =>
      Object.values(record).join(" ").toLowerCase().includes(query)
    );
  }, [activeTab, records, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRecords = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>Employee Transfer</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex flex-1 min-h-0 flex-col overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className={`flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-4 flex-shrink-0`}>
          <div className="min-w-0">
            <div className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>Employee Transfer</div>
            <p className="mt-1 text-[11px] leading-relaxed" style={{ color: C.tertiary400 }}>
              Review transfer activity, recent requests, and workforce movement.
            </p>
          </div>
          <Button type="button" size="sm" onClick={() => setWorkflowOpen(true)} className="h-8 text-[10px] flex-shrink-0">
            <UserRound /> Initiate Transfer
          </Button>
        </div>

        <section className="mt-4" aria-label="Overall">
          <div className="grid gap-1.5" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(5, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))" }}>
            <SummaryCard label="Total Transfers" value={summary.total} icon={BarChart3} background={C.purple100} color={C.purple} info="All transfer requests: waiting, approved, completed and declined." />
            <SummaryCard label="Pending Transfers" value={summary.pending} icon={CalendarDays} background={S.warning50} color={S.warning} info="Requests waiting for someone to say yes or no." />
            <SummaryCard label="Approved Transfers" value={summary.approved} icon={Check} background={S.success50} color={S.success} info="Requests that got a yes, but the move has not happened yet." />
            <SummaryCard label="Completed Transfers" value={summary.completed} icon={ArrowRightLeft} background={S.info50} color={S.info} info="Moves that have happened. The person now works in the new place." />
            <SummaryCard label="Declined Transfers" value={summary.declined} icon={UserRound} background={S.error50} color={S.error} info="Requests that got a no." />
          </div>
        </section>

        <section className="order-2 mt-4 rounded-2xl border border-border p-4" style={{ background: C.white }}>
          <div className={`flex ${isMobile ? "flex-col" : "items-end justify-between"} gap-3 mb-3`}>
            <div>
              <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>All Transfers</div>
              <p className="mt-1 text-[10px]" style={{ color: C.tertiary400 }}>All employee transfer requests available for review.</p>
            </div>
            <div className={`flex ${isMobile ? "flex-col" : "items-center"} gap-2`}>
              <div className={`relative ${isMobile ? "w-full" : "w-72"}`}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
                <Input
                  value={search}
                  onChange={event => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search transfer records"
                  className="h-8 pl-9 text-xs"
                />
              </div>
              <div className="flex items-center overflow-hidden rounded-lg border border-border bg-white">
                <Button type="button" variant={tableWidth === "compact" ? "soft" : "ghost"} size="sm" className="h-8 rounded-none text-[9px]" onClick={() => setTableWidth("compact")}>Compact</Button>
                <Button type="button" variant={tableWidth === "full" ? "soft" : "ghost"} size="sm" className="h-8 rounded-none text-[9px]" onClick={() => setTableWidth("full")}>Full Width</Button>
              </div>
            </div>
          </div>

          <div className="-mx-4 -mb-4 overflow-hidden">
            <div
              className="flex items-center gap-1 overflow-x-auto border-b border-border px-3 pt-2"
              role="tablist"
              aria-label="Transfer status"
            >
              {TRANSFER_TABS.map(tab => {
                const active = activeTab === tab.id;
                return (
                  <Button
                    key={tab.id}
                    type="button"
                    variant="ghost"
                    role="tab"
                    aria-selected={active}
                    className="h-10 flex-shrink-0 rounded-none border-b-2 px-3 text-[10px] font-semibold"
                    style={{
                      borderColor: active ? C.magenta : "transparent",
                      color: active ? C.magenta : C.tertiary400,
                      background: "transparent",
                    }}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setPage(1);
                    }}
                  >
                    {tab.label}
                    <Badge
                      variant="secondary"
                      className="ml-1 min-w-5 justify-center px-1.5 text-[9px]"
                    >
                      {tabCounts[tab.id]}
                    </Badge>
                  </Button>
                );
              })}
            </div>
            <div className="overflow-x-auto">
              <Table className={tableWidth === "full" ? "min-w-[1900px]" : "w-full table-fixed"}>
                <TableHeader>
                  <TableRow>
                    {["#", "Employee Name", "Curr. Dept.", "Curr. Branch", "Curr. Role", "Req. Dept.", "Req. Branch", "Req. Role", "Requested By", "Status", "Effective Date", "Action"].map((label, index) => (
                      <TableHead key={label} className={`${index === 0 ? "w-12 px-4" : ""} ${index === 11 ? "px-4 text-right" : ""} text-[10px]`}>{label}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageRecords.map((record, index) => (
                    <TableRow key={record.id}>
                      <TableCell className="px-4 text-[10px]">{(safePage - 1) * pageSize + index + 1}</TableCell>
                      <TableCell className="text-[10px] font-semibold whitespace-nowrap">
                        <Button type="button" variant="ghost" className="h-auto justify-start p-0 text-[10px] font-semibold hover:bg-transparent hover:text-primary" onClick={() => onViewEmployee?.({ name: record.employeeName, jobRole: record.currentRole, department: record.currentDepartment, branch: record.currentBranch })}>
                          {record.employeeName}
                        </Button>
                      </TableCell>
                      <TableCell className="text-[10px]">{record.currentDepartment}</TableCell>
                      <TableCell className="text-[10px]">{record.currentBranch}</TableCell>
                      <TableCell className="text-[10px]">{record.currentRole}</TableCell>
                      <TableCell className="text-[10px]">{record.requestedDepartment}</TableCell>
                      <TableCell className="text-[10px]">{record.requestedBranch}</TableCell>
                      <TableCell className="text-[10px]">{record.requestedRole}</TableCell>
                      <TableCell className="text-[10px]">{record.requestedBy}</TableCell>
                      <TableCell><StatusBadge status={record.status} /></TableCell>
                      <TableCell className="text-[10px] whitespace-nowrap">{record.effectiveDate}</TableCell>
                      <TableCell className="px-4 text-right">
                        <Button type="button" variant="soft" size="sm" className="h-7 text-[10px]" onClick={() => setViewingTransfer(record)} aria-label={`View transfer for ${record.employeeName}`}><Eye /> View</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {pageRecords.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={12} className="h-32 text-center text-xs text-muted-foreground">
                        {search.trim()
                          ? "No transfer records match your search in this status."
                          : `No ${TRANSFER_TABS.find(tab => tab.id === activeTab)?.label.toLowerCase()} transfer records.`}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className={`flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-3 px-4 py-3 border-t border-border`}>
              <span className="text-[9px]" style={{ color: C.tertiary400 }}>4 records per page</span>
              <div className="flex items-center gap-1">
                <Button type="button" variant="soft" size="sm" disabled={safePage <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft /> Previous</Button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map(pageNumber => (
                  <Button key={pageNumber} type="button" size="icon" variant={pageNumber === safePage ? "soft" : "ghost"} className="size-8" onClick={() => setPage(pageNumber)}>{pageNumber}</Button>
                ))}
                <span className="text-[10px] font-semibold px-1">{safePage} of {totalPages}</span>
                <Button type="button" variant="soft" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(value => Math.min(totalPages, value + 1))}>Next <ChevronRight /></Button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <TransferDetailsDialog transfer={viewingTransfer} onOpenChange={open => {
        if (!open) setViewingTransfer(null);
      }} />
      <TransferWorkflowDialog
        open={workflowOpen}
        branches={branches}
        departments={departments}
        onOpenChange={setWorkflowOpen}
        onSubmit={record => {
          setRecords(current => [...current, record]);
          setActiveTab("pending");
          setSearch("");
          setPage(1);
          toast.success("Transfer request submitted successfully.");
        }}
      />
    </div>
  );
}
