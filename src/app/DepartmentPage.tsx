import { useState } from "react";
import { ArrowLeft, ArrowRightLeft, Briefcase, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Edit3, Eye, Grid2X2, List, MoreHorizontal, Plus, Search, Trash2, User, UserMinus, UserPlus, UserX, Users, X } from "lucide-react";
import { Button } from "./components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./components/ui/dropdown-menu";
import { Input } from "./components/ui/input";
import { Checkbox } from "./components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import { C, S, type ViewMode } from "./tokens";
import type { DepartmentRecord } from "./departments";
import { StructureRecentCard, StructureRecentGrid, StructureRecentSection } from "./StructureOverviewSections";
import { EMPLOYEES } from "./AllEmployeesPage";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import { toast } from "./lib/toast";

export function DepartmentPage({
  onBack,
  onViewAll,
  departments,
  onChange,
  onViewDepartment,
  onAddDepartment,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  onBack: () => void;
  onViewAll: () => void;
  departments: DepartmentRecord[];
  onChange: (departments: DepartmentRecord[]) => void;
  onViewDepartment: (departmentId: string) => void;
  onAddDepartment: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const [recentView, setRecentView] = useState<"grid" | "list">(() =>
    sessionStorage.getItem("notchhr-department-overview-view") === "list" ? "list" : "grid"
  );
  const [editingDepartment, setEditingDepartment] = useState<DepartmentRecord | null>(null);
  const [assigningDepartment, setAssigningDepartment] = useState<DepartmentRecord | null>(null);
  const [deletingDepartment, setDeletingDepartment] = useState<DepartmentRecord | null>(null);
  const [departmentName, setDepartmentName] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const departmentActions = (department: DepartmentRecord) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="soft" size="icon" className="size-8" aria-label={`Actions for ${department.name}`}><MoreHorizontal /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-white">
        <DropdownMenuItem onSelect={() => onViewDepartment(department.id)}><Eye /> View Department</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setAssigningDepartment(department)}><UserPlus /> Add Employee</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => { setDepartmentName(department.name); setEditingDepartment(department); }}><Edit3 /> Edit Department</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => setDeletingDepartment(department)}><Trash2 /> Delete Department</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const isMobile = viewMode === "mobile";
  const statColumns = isMobile ? "repeat(2, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))";
  const representedEmployees = departments.reduce((total, department) => total + (department.employeeCount ?? 0), 0);
  const assignedDepartments = departments.filter(department => (department.employeeCount ?? 0) > 0);
  const emptyDepartments = departments.filter(department => (department.employeeCount ?? 0) === 0);
  const strengthDepartments = [...assignedDepartments]
    .sort((a, b) => (b.employeeCount ?? 0) - (a.employeeCount ?? 0))
    .slice(0, 6);
  const largestDepartment = Math.max(...strengthDepartments.map(department => department.employeeCount ?? 0), 1);
  const barColors = [C.purple, C.magenta, C.purple300, C.tertiary400, C.tertiary, C.purple200];
  const departmentStats = [
    { label: "Total Employees", value: String(representedEmployees), icon: User, background: C.purple100, color: C.purple },
    { label: "Total Departments", value: String(departments.length), icon: Briefcase, background: S.info50, color: S.info },
    { label: "Departments (Assigned Employees)", value: String(assignedDepartments.length), icon: CheckCircle2, background: S.success50, color: S.success },
    { label: "Departments (No Employee)", value: String(emptyDepartments.length), icon: UserX, background: S.error50, color: S.error },
  ];
  const featuredDepartmentIds = new Set([
    "intellectual-property",
    "customer-support",
    "marketing",
    "administration",
    "finance-accounting",
    "creative-media",
    "engineering",
    "product-technology",
    "people-culture",
    "business-development",
    "legal-compliance",
  ]);
  const recentDepartments = [
    ...departments.filter(department => department.id.startsWith("department-")).slice(0, 3),
    ...departments.filter(department => featuredDepartmentIds.has(department.id)),
  ];
  const totalPages = Math.max(1, Math.ceil(recentDepartments.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageDepartments = recentDepartments.slice((safePage - 1) * pageSize, safePage * pageSize);
  const formatDepartmentDate = (createdAt: string | null) => createdAt
    ? new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(createdAt))
    : "Not recorded";
  const changeRecentView = (view: "grid" | "list") => {
    setRecentView(view);
    setPage(1);
    sessionStorage.setItem("notchhr-department-overview-view", view);
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div
        className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`}
        style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="h-7 px-1.5 text-[10px] font-medium"
            >
              Dashboard
            </Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="h-7 px-1.5 text-[10px] font-medium"
            >
              Employee
            </Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>Department</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary800 }}>Department</div>
            <p className="text-[11px] mt-1 leading-relaxed" style={{ color: C.tertiary400 }}>
              Review department coverage, recently created teams, and verified workforce distribution.
            </p>
          </div>
          <Button type="button" size="sm" onClick={onAddDepartment} className="h-8 text-[10px] flex-shrink-0">
            <Plus /> Add Department
          </Button>
        </div>

        <section className="rounded-2xl border border-border p-3 mb-4" style={{ background: C.white }}>
          <div className="text-[12px] font-bold mb-3" style={{ color: C.tertiary800 }}>Overall</div>
          <div className="grid gap-2.5" style={{ gridTemplateColumns: statColumns }}>
            {departmentStats.map(stat => (
              <div key={stat.label} className="rounded-xl border border-border p-3 flex items-center gap-3" style={{ background: C.tertiary50 }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: stat.background }}>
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

        <StructureRecentSection
          title="Recently Created Departments"
          description="The latest departments added to your organisation."
          viewMode={viewMode}
          controls={(
            <>
              <div className="flex items-center gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label="Recently created departments view">
                <Button type="button" variant={recentView === "grid" ? "soft" : "ghost"} size="icon" className="size-7" onClick={() => changeRecentView("grid")} aria-label="Grid View" aria-pressed={recentView === "grid"}><Grid2X2 /></Button>
                <Button type="button" variant={recentView === "list" ? "soft" : "ghost"} size="icon" className="size-7" onClick={() => changeRecentView("list")} aria-label="List View" aria-pressed={recentView === "list"}><List /></Button>
              </div>
              <Button type="button" variant="soft" size="sm" onClick={onViewAll} className="h-7 text-[10px]">View All <ChevronRight /></Button>
            </>
          )}
        >
          {recentView === "grid" ? (
            <StructureRecentGrid viewMode={viewMode}>
              {pageDepartments.map(department => (
                <StructureRecentCard
                  key={department.id}
                  name={department.name}
                  summary={`${department.employeeCount ?? 0} employees`}
                  metadata={`Added ${formatDepartmentDate(department.createdAt)}`}
                  actions={departmentActions(department)}
                  onOpen={() => onViewDepartment(department.id)}
                />
              ))}
            </StructureRecentGrid>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 px-4 text-[10px]">#</TableHead>
                  <TableHead className="text-[10px]">Name</TableHead>
                  <TableHead className="text-[10px] text-center">Employee Count</TableHead>
                  <TableHead className="text-[10px]">Date Added</TableHead>
                  <TableHead className="px-4 text-[10px] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageDepartments.map((department, index) => (
                  <TableRow key={department.id}>
                    <TableCell className="px-4 text-[10px]">{(safePage - 1) * pageSize + index + 1}</TableCell>
                    <TableCell className="text-[11px] font-semibold">{department.name}</TableCell>
                    <TableCell className="text-[10px] text-center">{department.employeeCount ?? 0}</TableCell>
                    <TableCell className="text-[10px]">{formatDepartmentDate(department.createdAt)}</TableCell>
                    <TableCell className="px-4 text-right">{departmentActions(department)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <div className={`-mx-4 -mb-4 mt-4 flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-3 border-t border-border px-4 py-3`}>
            <div className="flex items-center gap-2">
              <Select value={String(pageSize)} onValueChange={value => { setPageSize(Number(value)); setPage(1); }}>
                <SelectTrigger size="sm" className="w-20 bg-white"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-white"><SelectItem value="6">6</SelectItem><SelectItem value="10">10</SelectItem></SelectContent>
              </Select>
              <span className="text-[9px]" style={{ color: C.tertiary400 }}>per page</span>
            </div>
            <div className="flex items-center gap-1">
              <Button type="button" variant="soft" size="sm" disabled={safePage <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft /> Previous</Button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(pageNumber => (
                <Button key={pageNumber} type="button" size="icon" variant={pageNumber === safePage ? "soft" : "ghost"} className="size-8" onClick={() => setPage(pageNumber)}>{pageNumber}</Button>
              ))}
              <span className="px-1 text-[10px] font-semibold">{safePage} of {totalPages}</span>
              <Button type="button" variant="soft" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(value => Math.min(totalPages, value + 1))}>Next <ChevronRight /></Button>
            </div>
          </div>
        </StructureRecentSection>

        <section className="rounded-2xl border border-border p-4" style={{ background: C.white }}>
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>Department Strength</div>
              <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>Available employee distribution by department.</p>
            </div>
            <span className="text-[9px] font-semibold px-2 py-1 rounded-full flex-shrink-0" style={{ background: C.tertiary100, color: C.tertiary }}>
              {representedEmployees} records represented
            </span>
          </div>
          <div className="grid gap-x-6 gap-y-3" style={{ gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))" }}>
            {strengthDepartments.map((department, index) => (
              <div key={department.name}>
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <span className="text-[10px] font-semibold truncate" style={{ color: C.tertiary }}>{department.name}</span>
                  <span className="text-[11px] font-bold tabular-nums" style={{ color: C.tertiary800 }}>{department.employeeCount}</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: C.tertiary100 }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${((department.employeeCount ?? 0) / largestDepartment) * 100}%`,
                      background: barColors[index],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-border text-[9px] leading-relaxed" style={{ color: C.tertiary400 }}>
            Prototype distribution based on the local mock department dataset. The six largest assigned departments are shown.
          </div>
        </section>
      </div>
      <Dialog open={Boolean(editingDepartment)} onOpenChange={open => { if (!open) setEditingDepartment(null); }}>
        <DialogContent className="bg-white font-['Poppins'] sm:max-w-md">
          <DialogHeader><DialogTitle>Edit Department</DialogTitle><DialogDescription>Update the selected department name.</DialogDescription></DialogHeader>
          <Input value={departmentName} onChange={event => setDepartmentName(event.target.value)} aria-label="Department name" />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditingDepartment(null)}>Cancel</Button>
            <Button type="button" disabled={!departmentName.trim()} onClick={() => {
              if (editingDepartment) onChange(departments.map(item => item.id === editingDepartment.id ? { ...item, name: departmentName.trim() } : item));
              setEditingDepartment(null);
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(assigningDepartment)} onOpenChange={open => { if (!open) setAssigningDepartment(null); }}>
        <DialogContent className="bg-white font-['Poppins'] sm:max-w-md">
          <DialogHeader><DialogTitle>Add Employee</DialogTitle><DialogDescription>Add one employee to {assigningDepartment?.name} using realistic prototype data.</DialogDescription></DialogHeader>
          <div className="rounded-xl border border-border p-3 text-[11px]">Amina Bello · Product Operations Specialist</div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setAssigningDepartment(null)}>Cancel</Button><Button type="button" onClick={() => {
            if (assigningDepartment) onChange(departments.map(item => item.id === assigningDepartment.id ? { ...item, employeeCount: (item.employeeCount ?? 0) + 1 } : item));
            setAssigningDepartment(null);
          }}>Add Employee</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={Boolean(deletingDepartment)} onOpenChange={open => { if (!open) setDeletingDepartment(null); }}>
        <AlertDialogContent className="bg-white font-['Poppins']">
          <AlertDialogHeader><AlertDialogTitle>Delete Department?</AlertDialogTitle><AlertDialogDescription>Delete {deletingDepartment?.name}? Employee records will remain available.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
            if (deletingDepartment) onChange(departments.filter(item => item.id !== deletingDepartment.id));
            setDeletingDepartment(null);
          }}>Delete Department</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

type DepartmentEmployee = (typeof EMPLOYEES)[number];

function getDepartmentEmployeeIds(department: DepartmentRecord) {
  if (department.employeeIds?.length) return department.employeeIds;
  const exactMatches = EMPLOYEES
    .filter(employee => employee.department.toLowerCase() === department.name.toLowerCase())
    .map(employee => employee.id);
  const targetCount = Math.max(exactMatches.length, Math.min(department.employeeCount ?? 0, EMPLOYEES.length));
  if (exactMatches.length >= targetCount) return exactMatches;
  const start = [...department.id].reduce((total, character) => total + character.charCodeAt(0), 0) % EMPLOYEES.length;
  const fallback = Array.from({ length: targetCount }, (_, index) => EMPLOYEES[(start + index) % EMPLOYEES.length].id);
  return [...new Set([...exactMatches, ...fallback])].slice(0, targetCount);
}

function DepartmentEmployeesDialog({
  department,
  onOpenChange,
  onSave,
}: {
  department: DepartmentRecord | null;
  onOpenChange: (open: boolean) => void;
  onSave: (employeeIds: number[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[] | null>(null);
  const open = Boolean(department);
  const currentIds = department ? getDepartmentEmployeeIds(department) : [];
  const effectiveIds = selectedIds ?? currentIds;
  const filtered = EMPLOYEES.filter(employee => {
    const query = search.toLowerCase();
    return `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(query)
      || employee.email.toLowerCase().includes(query)
      || employee.jobRole.toLowerCase().includes(query);
  });
  const toggle = (employeeId: number) => {
    const base = selectedIds ?? currentIds;
    setSelectedIds(base.includes(employeeId) ? base.filter(id => id !== employeeId) : [...base, employeeId]);
  };
  return (
    <Dialog open={open} onOpenChange={nextOpen => {
      if (!nextOpen) {
        setSearch("");
        setSelectedIds(null);
      }
      onOpenChange(nextOpen);
    }}>
      <DialogContent className="bg-white font-['Poppins'] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Manage Employees</DialogTitle>
          <DialogDescription>Choose employees assigned to {department?.name}.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: C.tertiary400 }} />
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search employees by name, email or role" className="pl-9" />
        </div>
        <div className="grid max-h-72 gap-1 overflow-y-auto rounded-xl border border-border p-2">
          {filtered.map(employee => {
            const selected = effectiveIds.includes(employee.id);
            return (
              <Button key={employee.id} type="button" variant="ghost" className="h-auto justify-start gap-3 px-2 py-2 text-left" onClick={() => toggle(employee.id)}>
                <Checkbox checked={selected} aria-label={`Select ${employee.firstName} ${employee.lastName}`} />
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-[11px]">{employee.firstName} {employee.lastName}</strong>
                  <span className="block truncate text-[9px]" style={{ color: C.tertiary400 }}>{employee.email} · {employee.jobRole || "No job role"}</span>
                </span>
              </Button>
            );
          })}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" onClick={() => { onSave(effectiveIds); onOpenChange(false); }}>Save Assignments</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DepartmentTransferDialog({
  employee,
  currentDepartment,
  departments,
  onOpenChange,
  onTransfer,
}: {
  employee: DepartmentEmployee | null;
  currentDepartment: DepartmentRecord;
  departments: DepartmentRecord[];
  onOpenChange: (open: boolean) => void;
  onTransfer: (destinationId: string) => void;
}) {
  const [destinationId, setDestinationId] = useState("");
  const [search, setSearch] = useState("");
  const destinations = departments.filter(department =>
    department.id !== currentDepartment.id
    && department.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <Dialog open={Boolean(employee)} onOpenChange={open => {
      if (!open) {
        setDestinationId("");
        setSearch("");
      }
      onOpenChange(open);
    }}>
      <DialogContent className="bg-white font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Transfer Employee</DialogTitle>
          <DialogDescription>Transfer {employee?.firstName} {employee?.lastName} from {currentDepartment.name}.</DialogDescription>
        </DialogHeader>
        <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search destination departments" />
        <div className="grid max-h-44 gap-1 overflow-y-auto rounded-lg border border-border p-1">
          {destinations.map(department => (
            <Button key={department.id} type="button" variant={destinationId === department.id ? "secondary" : "ghost"} className="w-full justify-start text-xs" onClick={() => setDestinationId(department.id)}>
              {destinationId === department.id && <span className="size-1.5 rounded-full bg-primary" />} {department.name}
            </Button>
          ))}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" disabled={!destinationId} onClick={() => onTransfer(destinationId)}>Confirm Transfer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DepartmentDetailsPage({
  departmentId,
  departments,
  onChange,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
  onViewEmployee,
}: {
  departmentId: string;
  departments: DepartmentRecord[];
  onChange: (departments: DepartmentRecord[]) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
}) {
  const department = departments.find(item => item.id === departmentId);
  const [search, setSearch] = useState("");
  const [addingEmployees, setAddingEmployees] = useState(false);
  const [removingEmployee, setRemovingEmployee] = useState<DepartmentEmployee | null>(null);
  const [transferringEmployee, setTransferringEmployee] = useState<DepartmentEmployee | null>(null);
  const isMobile = viewMode === "mobile";
  if (!department) {
    return (
      <div className="flex h-full items-center justify-center font-['Poppins']">
        <div className="text-center">
          <div className="text-sm font-semibold">Department not found</div>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onBack}>Back to Departments</Button>
        </div>
      </div>
    );
  }
  const employeeIds = getDepartmentEmployeeIds(department);
  const employees = employeeIds
    .map(id => EMPLOYEES.find(employee => employee.id === id))
    .filter((employee): employee is DepartmentEmployee => Boolean(employee));
  const filtered = employees.filter(employee => {
    const query = search.toLowerCase();
    return `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(query)
      || employee.email.toLowerCase().includes(query)
      || employee.jobRole.toLowerCase().includes(query);
  });
  const updateDepartmentEmployees = (nextEmployeeIds: number[]) => {
    onChange(departments.map(item => item.id === department.id
      ? { ...item, employeeIds: [...new Set(nextEmployeeIds)], employeeCount: nextEmployeeIds.length }
      : item));
  };
  const dateAdded = department.createdAt
    ? new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(department.createdAt))
    : "Not recorded";

  return (
    <div className="flex h-full min-h-0 flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onBack}><ArrowLeft /> All Departments</Button>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary800 }}>{department.name}</div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-[10px]" style={{ color: C.tertiary400 }}>
              <span className="flex items-center gap-1"><Users className="size-3" /> {employees.length} employees</span>
              <span className="flex items-center gap-1"><CalendarDays className="size-3" /> Added {dateAdded}</span>
              <span>HOD: {department.manager ?? "Not assigned"}</span>
            </div>
          </div>
          <Button type="button" size="sm" onClick={() => setAddingEmployees(true)}><UserPlus /> Manage Employees</Button>
        </div>

        <section className="overflow-hidden rounded-2xl border border-border" style={{ background: C.white }}>
          <div className={`flex ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-3 border-b border-border px-4 py-3`}>
            <div>
              <div className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>Employee List</div>
              <p className="mt-0.5 text-[9px]" style={{ color: C.tertiary400 }}>Employees currently assigned to this department.</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: C.tertiary400 }} />
              <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search employees" className="h-8 w-full pl-9 pr-8 text-xs sm:w-64" />
              {search && <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 size-6 -translate-y-1/2" onClick={() => setSearch("")}><X className="size-3" /></Button>}
            </div>
          </div>
          {filtered.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl" style={{ background: C.purple100 }}><Users className="size-5" style={{ color: C.purple }} /></div>
              <div className="mt-3 text-[12px] font-semibold">{search ? "No employees found" : "No employees assigned"}</div>
              <p className="mt-1 text-[10px]" style={{ color: C.tertiary400 }}>{search ? "Try a different search." : "Use Manage Employees to assign employees to this department."}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 px-4 text-[10px]">#</TableHead>
                  <TableHead className="text-[10px]">First Name</TableHead>
                  <TableHead className="text-[10px]">Last Name</TableHead>
                  <TableHead className="text-[10px]">Employee Email</TableHead>
                  <TableHead className="text-[10px]">Job Role</TableHead>
                  <TableHead className="px-4 text-right text-[10px]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((employee, index) => (
                  <TableRow key={employee.id} tabIndex={0} role="link" onClick={() => onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, department: department.name })} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, department: department.name }); } }} className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                    <TableCell className="px-4 text-[10px]">{index + 1}</TableCell>
                    <TableCell className="text-[10px] font-semibold">{employee.firstName}</TableCell>
                    <TableCell className="text-[10px]">{employee.lastName}</TableCell>
                    <TableCell className="max-w-72 truncate text-[10px]" title={employee.email}>{employee.email}</TableCell>
                    <TableCell className="text-[10px]">{employee.jobRole}</TableCell>
                    <TableCell className="px-4 text-right" onClick={event => event.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" className="size-8"><MoreHorizontal /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-white">
                          <DropdownMenuItem onSelect={() => setTransferringEmployee(employee)}><ArrowRightLeft /> Transfer</DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onSelect={() => setRemovingEmployee(employee)}><UserMinus /> Remove</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>
      </div>

      <DepartmentEmployeesDialog department={addingEmployees ? department : null} onOpenChange={setAddingEmployees} onSave={updateDepartmentEmployees} />
      <AlertDialog open={Boolean(removingEmployee)} onOpenChange={open => { if (!open) setRemovingEmployee(null); }}>
        <AlertDialogContent className="bg-white font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Employee?</AlertDialogTitle>
            <AlertDialogDescription>Remove {removingEmployee?.firstName} {removingEmployee?.lastName} from {department.name}? The employee will remain in the directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (removingEmployee) {
                updateDepartmentEmployees(employeeIds.filter(id => id !== removingEmployee.id));
                toast.success("Employee removed from department.");
                setRemovingEmployee(null);
              }
            }}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <DepartmentTransferDialog
        employee={transferringEmployee}
        currentDepartment={department}
        departments={departments}
        onOpenChange={open => { if (!open) setTransferringEmployee(null); }}
        onTransfer={destinationId => {
          if (!transferringEmployee || destinationId === department.id) return;
          onChange(departments.map(item => {
            const ids = getDepartmentEmployeeIds(item);
            if (item.id === department.id) {
              const nextIds = ids.filter(id => id !== transferringEmployee.id);
              return { ...item, employeeIds: nextIds, employeeCount: nextIds.length };
            }
            if (item.id === destinationId) {
              const nextIds = [...new Set([...ids, transferringEmployee.id])];
              return { ...item, employeeIds: nextIds, employeeCount: nextIds.length };
            }
            return item;
          }));
          toast.success("Employee transferred successfully.");
          setTransferringEmployee(null);
        }}
      />
    </div>
  );
}
