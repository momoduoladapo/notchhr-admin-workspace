import { useEffect, useMemo, useState, type FormEvent } from "react";
import { BackButton } from "./components/BackButton";
import {
  ArrowLeft,
  ArrowRightLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Grid2X2,
  List,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/table";
import { toast } from "./lib/toast";
import { C, type ViewMode } from "./tokens";
import { BRANCH_EMPLOYEES, type BranchEmployee, type BranchRecord } from "./branches";
import { EmployeeAssignmentPage } from "./ManageEmployeesPage";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import {
  StructureOverviewOverall,
  StructureOverviewStrength,
  StructureRecentCard,
  StructureRecentGrid,
  StructureRecentSection,
} from "./StructureOverviewSections";
import { activeCount } from "./employeeStore";

function BranchActions({
  branch,
  onEdit,
  onDelete,
  onAddEmployee,
  onView,
}: {
  branch: BranchRecord;
  onEdit: (branch: BranchRecord) => void;
  onDelete: (branch: BranchRecord) => void;
  onAddEmployee: (branch: BranchRecord) => void;
  onView: (branch: BranchRecord) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="soft" size="icon" className="size-8" aria-label={`Actions for ${branch.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onSelect={() => onEdit(branch)}><Edit3 /> Edit Branch</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAddEmployee(branch)}><UserPlus /> Add Employee</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onView(branch)}><Eye /> View Branch</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(branch)}><Trash2 /> Delete Branch</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Employees already assigned to a different branch, keyed by employee id.
function assignedToOtherBranches(branches: BranchRecord[], branchId?: string) {
  const assigned = new Map<string, string>();
  branches.forEach(branch => {
    if (branch.id !== branchId) branch.employeeIds.forEach(id => assigned.set(id, branch.name));
  });
  return assigned;
}

function EmployeeMultiSelect({
  selectedIds,
  onChange,
  branches,
  editingBranchId,
}: {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  branches: BranchRecord[];
  editingBranchId?: string;
}) {
  const [search, setSearch] = useState("");
  const assignedElsewhere = assignedToOtherBranches(branches, editingBranchId);
  const filtered = BRANCH_EMPLOYEES.filter(employee => {
    const query = search.toLowerCase();
    return `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(query)
      || employee.email.toLowerCase().includes(query)
      || employee.jobRole.toLowerCase().includes(query);
  });
  const toggle = (employeeId: string) => {
    onChange(selectedIds.includes(employeeId)
      ? selectedIds.filter(id => id !== employeeId)
      : [...selectedIds, employeeId]);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="w-full justify-between font-normal">
          <span className="truncate">{selectedIds.length ? `${selectedIds.length} employee${selectedIds.length === 1 ? "" : "s"} selected` : "Search and select employees"}</span>
          <ChevronRight className="rotate-90" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-2">
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search employees by name or email" className="h-8 pl-9 text-xs" />
        </div>
        <div className="max-h-64 overflow-y-auto grid gap-1">
          {filtered.map(employee => {
            const assignedBranch = assignedElsewhere.get(employee.id);
            return (
              <Label key={employee.id} className={`rounded-lg px-2 py-2 ${assignedBranch ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:bg-muted"}`}>
                <Checkbox
                  checked={selectedIds.includes(employee.id)}
                  disabled={Boolean(assignedBranch)}
                  onCheckedChange={() => {
                    if (!assignedBranch) toggle(employee.id);
                  }}
                />
                <EmployeeAvatar name={`${employee.firstName} ${employee.lastName}`} className="size-8" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold truncate" style={{ color: C.tertiary400 }}>{employee.firstName} {employee.lastName}</div>
                  <div className="text-[9px] font-normal truncate" style={{ color: C.tertiary400 }}>
                    {assignedBranch ? `Assigned to ${assignedBranch}` : `${employee.email} · ${employee.jobRole}`}
                  </div>
                </div>
              </Label>
            );
          })}
          {filtered.length === 0 && <div className="py-8 text-center text-xs text-muted-foreground">No employees match your search.</div>}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function BranchFormDialog({
  open,
  branch,
  branches,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  branch: BranchRecord | null;
  branches: BranchRecord[];
  onOpenChange: (open: boolean) => void;
  onSave: (branch: BranchRecord) => void;
}) {
  const [name, setName] = useState("");
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName(branch?.name ?? "");
      setEmployeeIds(branch?.employeeIds ?? []);
      setError("");
    }
  }, [open, branch]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalizedName = name.trim().replace(/\s+/g, " ");
    if (!normalizedName) {
      setError("Branch Name is required.");
      return;
    }
    if (branches.some(item => item.id !== branch?.id && item.name.toLowerCase() === normalizedName.toLowerCase())) {
      setError("A branch with this name already exists.");
      return;
    }
    const currentDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date());
    onSave({
      id: branch?.id ?? `branch-${Date.now()}`,
      name: normalizedName,
      employeeIds,
      dateAdded: branch?.dateAdded ?? currentDate,
    });
    onOpenChange(false);
    toast.success(branch ? "Branch updated successfully." : "Branch added successfully.");
  };

  const selectedEmployees = BRANCH_EMPLOYEES.filter(employee => employeeIds.includes(employee.id));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">{branch ? "Edit Branch" : "Add Branch"}</DialogTitle>
          <DialogDescription className="text-xs">Enter the branch name and assign employees from the mock directory.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="branch-name" className="text-xs">Branch Name <span className="text-destructive">*</span></Label>
            <Input
              id="branch-name"
              value={name}
              onChange={event => {
                setName(event.target.value);
                if (error) setError("");
              }}
              placeholder="Enter branch name"
              maxLength={100}
              aria-invalid={Boolean(error)}
            />
          </div>
          <div className="grid gap-2">
            <Label className="text-xs">Add Employee(s)</Label>
            <EmployeeMultiSelect selectedIds={employeeIds} onChange={setEmployeeIds} branches={branches} editingBranchId={branch?.id} />
            {selectedEmployees.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedEmployees.map(employee => (
                  <div key={employee.id} className="flex items-center gap-1 rounded-full border border-border pl-2.5 pr-1 py-1" style={{ background: C.tertiary50 }}>
                    <EmployeeAvatar name={`${employee.firstName} ${employee.lastName}`} className="size-5" />
                    <span className="text-[9px] font-medium">{employee.firstName} {employee.lastName}</span>
                    <Button type="button" variant="ghost" size="icon" className="size-5 rounded-full" onClick={() => setEmployeeIds(ids => ids.filter(id => id !== employee.id))} aria-label={`Remove ${employee.firstName}`}>
                      <X className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{branch ? "Save Changes" : "Add Branch"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddEmployeesDialog({
  branch,
  branches,
  onOpenChange,
  onSave,
}: {
  branch: BranchRecord | null;
  branches: BranchRecord[];
  onOpenChange: (open: boolean) => void;
  onSave: (ids: string[]) => void;
}) {
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  useEffect(() => setEmployeeIds(branch?.employeeIds ?? []), [branch]);
  return (
    <Dialog open={Boolean(branch)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Add Employee</DialogTitle>
          <DialogDescription className="text-xs">Assign one or more available employees to {branch?.name}.</DialogDescription>
        </DialogHeader>
        {branch && <EmployeeMultiSelect selectedIds={employeeIds} onChange={setEmployeeIds} branches={branches} editingBranchId={branch.id} />}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" onClick={() => {
            onSave(employeeIds);
            onOpenChange(false);
            toast.success("Branch employees updated.");
          }}>Save Employees</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function BranchPage({
  branches,
  onChange,
  onViewBranch,
  onBack,
  openCreateOnMount = false,
  onInitialCreateHandled,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  branches: BranchRecord[];
  onChange: (branches: BranchRecord[]) => void;
  onViewBranch: (branchId: string) => void;
  onBack: () => void;
  openCreateOnMount?: boolean;
  onInitialCreateHandled?: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const [presentation, setPresentation] = useState<"grid" | "list">(() => sessionStorage.getItem("notchhr-branch-view") === "list" ? "list" : "grid");
  const [pageSize, setPageSize] = useState(6);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchRecord | null>(null);
  const [deletingBranch, setDeletingBranch] = useState<BranchRecord | null>(null);
  const [assigningBranch, setAssigningBranch] = useState<BranchRecord | null>(null);
  const isMobile = viewMode === "mobile";
  const overviewItems = branches.map(branch => ({ id: branch.id, name: branch.name, value: activeCount(branch.employeeIds) }));
  const totalPages = Math.max(1, Math.ceil(branches.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageBranches = branches.slice((safePage - 1) * pageSize, safePage * pageSize);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  useEffect(() => {
    if (openCreateOnMount) {
      setEditingBranch(null);
      setFormOpen(true);
      onInitialCreateHandled?.();
    }
  }, [openCreateOnMount, onInitialCreateHandled]);

  const changeView = (view: "grid" | "list") => {
    setPresentation(view);
    sessionStorage.setItem("notchhr-branch-view", view);
  };
  const saveBranch = (branch: BranchRecord) => {
    const exists = branches.some(item => item.id === branch.id);
    onChange(exists ? branches.map(item => item.id === branch.id ? branch : item) : [branch, ...branches]);
  };
  const actions = {
    onEdit: (branch: BranchRecord) => {
      setEditingBranch(branch);
      setFormOpen(true);
    },
    onDelete: setDeletingBranch,
    onAddEmployee: setAssigningBranch,
    onView: (branch: BranchRecord) => onViewBranch(branch.id),
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>Branch</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>Branch</div>
            <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>Review branch coverage, recent additions, and workforce distribution.</p>
          </div>
          <Button type="button" size="sm" onClick={() => {
            setEditingBranch(null);
            setFormOpen(true);
          }}><Plus /> Add Branch</Button>
        </div>

        <StructureOverviewOverall items={overviewItems} itemLabel="Branches" valueLabel="Employees" viewMode={viewMode} />

        <StructureRecentSection
          title="Recently Created Branches"
          description="The latest branches added to your organisation."
          viewMode={viewMode}
          controls={(
            <div className="flex items-center gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label="Recently created branches view">
              <Button type="button" size="icon" variant={presentation === "grid" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("grid")} aria-label="Grid View" aria-pressed={presentation === "grid"}><Grid2X2 /></Button>
              <Button type="button" size="icon" variant={presentation === "list" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("list")} aria-label="List View" aria-pressed={presentation === "list"}><List /></Button>
            </div>
          )}
        >
          {presentation === "grid" ? (
            <StructureRecentGrid viewMode={viewMode}>
              {pageBranches.map(branch => (
                <StructureRecentCard
                  key={branch.id}
                  name={branch.name}
                  summary={`${activeCount(branch.employeeIds)} active employees`}
                  metadata={`Added ${branch.dateAdded}`}
                  actions={<BranchActions branch={branch} {...actions} />}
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
                {pageBranches.map((branch, index) => (
                  <TableRow key={branch.id}>
                    <TableCell className="px-4 text-[10px]">{(safePage - 1) * pageSize + index + 1}</TableCell>
                    <TableCell className="text-[11px] font-semibold">{branch.name}</TableCell>
                    <TableCell className="text-[10px] text-center">{activeCount(branch.employeeIds)}</TableCell>
                    <TableCell className="text-[10px]">{branch.dateAdded}</TableCell>
                    <TableCell className="px-4 text-right"><BranchActions branch={branch} {...actions} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <div className={`-mx-4 -mb-4 mt-4 flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-3 border-t border-border px-4 py-3`}>
            <div className="flex items-center gap-2">
              <Select value={String(pageSize)} onValueChange={value => {
                setPageSize(Number(value));
                setPage(1);
              }}>
                <SelectTrigger size="sm" className="w-20"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="6">6</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-[9px]" style={{ color: C.tertiary400 }}>per page</span>
            </div>
            <div className="flex items-center gap-1">
              <Button type="button" variant="soft" size="sm" disabled={safePage <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft /> Previous</Button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(pageNumber => (
                <Button key={pageNumber} type="button" size="icon" variant={pageNumber === safePage ? "soft" : "ghost"} className="size-8" onClick={() => setPage(pageNumber)}>{pageNumber}</Button>
              ))}
              <span className="text-[10px] font-semibold px-1">{safePage} of {totalPages}</span>
              <Button type="button" variant="soft" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(value => Math.min(totalPages, value + 1))}>Next <ChevronRight /></Button>
            </div>
          </div>
        </StructureRecentSection>
        <StructureOverviewStrength items={overviewItems} title="Branch Strength" description="Available employee distribution by branch." valueLabel="Employees" viewMode={viewMode} />
      </div>

      <BranchFormDialog open={formOpen} branch={editingBranch} branches={branches} onOpenChange={setFormOpen} onSave={saveBranch} />
      <AddEmployeesDialog
        branch={assigningBranch}
        branches={branches}
        onOpenChange={open => {
          if (!open) setAssigningBranch(null);
        }}
        onSave={employeeIds => {
          if (assigningBranch) saveBranch({ ...assigningBranch, employeeIds: [...new Set(employeeIds)] });
        }}
      />
      <AlertDialog open={Boolean(deletingBranch)} onOpenChange={open => {
        if (!open) setDeletingBranch(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Branch?</AlertDialogTitle>
            <AlertDialogDescription>Delete {deletingBranch?.name}? Employees will remain in the organisation directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (deletingBranch) {
                onChange(branches.filter(branch => branch.id !== deletingBranch.id));
                toast.success("Branch deleted.");
                setDeletingBranch(null);
              }
            }}>Delete Branch</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function TransferDialog({
  employee,
  currentBranch,
  branches,
  onOpenChange,
  onTransfer,
}: {
  employee: BranchEmployee | null;
  currentBranch: BranchRecord;
  branches: BranchRecord[];
  onOpenChange: (open: boolean) => void;
  onTransfer: (destinationId: string) => void;
}) {
  const [destinationId, setDestinationId] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    setDestinationId("");
    setSearch("");
  }, [employee]);
  const destinations = branches.filter(branch =>
    branch.id !== currentBranch.id && branch.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <Dialog open={Boolean(employee)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Transfer Employee</DialogTitle>
          <DialogDescription className="text-xs">Transfer {employee?.firstName} {employee?.lastName} from {currentBranch.name}.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label className="text-xs">Destination Branch</Label>
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search destination branches" />
          <div className="max-h-44 overflow-y-auto rounded-lg border border-border p-1">
            {destinations.map(branch => (
              <Button key={branch.id} type="button" variant={destinationId === branch.id ? "secondary" : "ghost"} className="w-full justify-start text-xs" onClick={() => setDestinationId(branch.id)}>
                {destinationId === branch.id && <Checkmark />} {branch.name}
              </Button>
            ))}
            {destinations.length === 0 && <div className="py-6 text-center text-xs text-muted-foreground">No destination branches found.</div>}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" disabled={!destinationId} onClick={() => onTransfer(destinationId)}>Confirm Transfer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Checkmark() {
  return <span className="size-1.5 rounded-full" style={{ background: C.purple }} aria-hidden="true" />;
}

export function BranchManageEmployeesPage({ branchId, branches, onChange, onBack, ...layout }: {
  branchId: string;
  branches: BranchRecord[];
  onChange: (branches: BranchRecord[]) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const branch = branches.find(item => item.id === branchId);
  if (!branch) return <BranchNotFound onBack={onBack} />;
  const assignedElsewhere = assignedToOtherBranches(branches, branch.id);
  return (
    <EmployeeAssignmentPage
      key={branch.id}
      unitName={branch.name}
      unitKind="branch"
      employees={BRANCH_EMPLOYEES.map(employee => {
        const otherBranch = assignedElsewhere.get(employee.id);
        return {
          id: employee.id,
          name: `${employee.firstName} ${employee.lastName}`,
          detail: `${employee.email} · ${employee.jobRole}`,
          lockedReason: otherBranch ? `Assigned to ${otherBranch}` : undefined,
        };
      })}
      initialIds={branch.employeeIds}
      saveLabel="Save Employees"
      onSave={employeeIds => {
        onChange(branches.map(item => item.id === branch.id ? { ...item, employeeIds: [...new Set(employeeIds)] } : item));
        toast.success("Branch employees updated.");
        onBack();
      }}
      onBack={onBack}
      {...layout}
    />
  );
}

function BranchNotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="h-full flex items-center justify-center font-['Poppins']">
      <div className="text-center">
        <div className="text-sm font-semibold">Branch not found</div>
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onBack}>Back to All Branches</Button>
      </div>
    </div>
  );
}

export function BranchDetailsPage({
  branchId,
  branches,
  onChange,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
  onViewEmployee,
  onManageEmployees,
}: {
  branchId: string;
  branches: BranchRecord[];
  onChange: (branches: BranchRecord[]) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  onManageEmployees: () => void;
}) {
  const branch = branches.find(item => item.id === branchId);
  const [search, setSearch] = useState("");
  const [removingEmployee, setRemovingEmployee] = useState<BranchEmployee | null>(null);
  const [transferringEmployee, setTransferringEmployee] = useState<BranchEmployee | null>(null);
  const isMobile = viewMode === "mobile";
  if (!branch) return <BranchNotFound onBack={onBack} />;
  const employees = branch.employeeIds
    .map(id => BRANCH_EMPLOYEES.find(employee => employee.id === id))
    .filter((employee): employee is BranchEmployee => Boolean(employee));
  const filtered = employees.filter(employee => {
    const query = search.toLowerCase();
    return `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(query)
      || employee.email.toLowerCase().includes(query)
      || employee.jobRole.toLowerCase().includes(query);
  });
  const updateBranchEmployees = (employeeIds: string[]) => {
    onChange(branches.map(item => item.id === branch.id ? { ...item, employeeIds: [...new Set(employeeIds)] } : item));
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Button type="button" variant="ghost" size="sm" onClick={onBack}><ArrowLeft /> All Branches</Button>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>{branch.name}</div>
            <div className="flex items-center gap-3 mt-1 text-[10px]" style={{ color: C.tertiary400 }}>
              <span className="flex items-center gap-1"><Users className="size-3" /> {activeCount(employees.map(employee => employee.id))} active employees{employees.length > activeCount(employees.map(employee => employee.id)) ? ` · ${employees.length - activeCount(employees.map(employee => employee.id))} inactive` : ""}</span>
              <span className="flex items-center gap-1"><CalendarDays className="size-3" /> Added {branch.dateAdded}</span>
            </div>
          </div>
          <Button type="button" size="sm" onClick={onManageEmployees}><UserPlus /> Manage Employees</Button>
        </div>

        <section className="rounded-2xl border border-border overflow-hidden" style={{ background: C.white }}>
          <div className={`flex ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-3 px-4 py-3 border-b border-border`}>
            <div>
              <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>Employee List</div>
              <p className="text-[9px] mt-0.5" style={{ color: C.tertiary400 }}>Employees currently assigned to this branch.</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5" style={{ color: C.tertiary400 }} />
              <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search employees" className="h-8 pl-9 pr-8 text-xs w-full sm:w-64" />
              {search && <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 size-6" onClick={() => setSearch("")}><X className="size-3" /></Button>}
            </div>
          </div>
          {filtered.length === 0 ? (
            <div className="py-14 px-4 text-center">
              <div className="size-12 rounded-2xl mx-auto flex items-center justify-center" style={{ background: C.purple100 }}>
                <Users className="size-5" style={{ color: C.purple }} />
              </div>
              <div className="text-[12px] font-semibold mt-3">{search ? "No employees found" : "No employees assigned"}</div>
              <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>{search ? "Try a different search." : "Use Manage Employees to assign employees to this branch."}</p>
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
                  <TableHead className="px-4 text-[10px] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((employee, index) => (
                  <TableRow key={employee.id} tabIndex={0} role="link" onClick={() => onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, branch: branch.name })} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, branch: branch.name }); } }} className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                    <TableCell className="px-4 text-[10px]">{index + 1}</TableCell>
                    <TableCell className="text-[10px] font-semibold">{employee.firstName}</TableCell>
                    <TableCell className="text-[10px]">{employee.lastName}</TableCell>
                    <TableCell className="text-[10px] max-w-72 truncate" title={employee.email}>{employee.email}</TableCell>
                    <TableCell className="text-[10px]">{employee.jobRole}</TableCell>
                    <TableCell className="px-4 text-right" onClick={event => event.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" className="size-8"><MoreHorizontal /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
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

      <AlertDialog open={Boolean(removingEmployee)} onOpenChange={open => {
        if (!open) setRemovingEmployee(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Employee?</AlertDialogTitle>
            <AlertDialogDescription>Remove {removingEmployee?.firstName} {removingEmployee?.lastName} from {branch.name}? The employee will remain in the directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (removingEmployee) {
                updateBranchEmployees(branch.employeeIds.filter(id => id !== removingEmployee.id));
                toast.success("Employee removed from branch.");
                setRemovingEmployee(null);
              }
            }}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <TransferDialog
        employee={transferringEmployee}
        currentBranch={branch}
        branches={branches}
        onOpenChange={open => {
          if (!open) setTransferringEmployee(null);
        }}
        onTransfer={destinationId => {
          if (!transferringEmployee || destinationId === branch.id) return;
          onChange(branches.map(item => {
            if (item.id === branch.id) return { ...item, employeeIds: item.employeeIds.filter(id => id !== transferringEmployee.id) };
            if (item.id === destinationId) return { ...item, employeeIds: [...new Set([...item.employeeIds, transferringEmployee.id])] };
            return item;
          }));
          toast.success("Employee transferred successfully.");
          setTransferringEmployee(null);
        }}
      />
    </div>
  );
}
