import { useEffect, useState, type FormEvent } from "react";
import { BackButton } from "./components/BackButton";
import {
  ArrowLeft,
  ArrowRightLeft,
  BriefcaseBusiness,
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
import { BRANCH_EMPLOYEES, type BranchEmployee } from "./branches";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import type { DivisionRecord } from "./divisions";
import { C, type ViewMode } from "./tokens";
import {
  StructureOverviewOverall,
  StructureOverviewStrength,
  StructureRecentCard,
  StructureRecentGrid,
  StructureRecentSection,
} from "./StructureOverviewSections";
import { activeCount } from "./employeeStore";

function EmployeeMultiSelect({
  selectedIds,
  onChange,
}: {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = BRANCH_EMPLOYEES.filter(employee => {
    const query = search.toLowerCase();
    return `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(query)
      || employee.email.toLowerCase().includes(query);
  });
  const toggle = (employeeId: string) => {
    onChange(selectedIds.includes(employeeId)
      ? selectedIds.filter(id => id !== employeeId)
      : [...new Set([...selectedIds, employeeId])]);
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
          {filtered.map(employee => (
            <Label key={employee.id} className="rounded-lg px-2 py-2 cursor-pointer hover:bg-muted">
              <Checkbox checked={selectedIds.includes(employee.id)} onCheckedChange={() => toggle(employee.id)} />
              <EmployeeAvatar name={`${employee.firstName} ${employee.lastName}`} className="size-8" />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold truncate" style={{ color: C.tertiary400 }}>{employee.firstName} {employee.lastName}</div>
                <div className="text-[9px] font-normal truncate" style={{ color: C.tertiary400 }}>{employee.email}</div>
              </div>
            </Label>
          ))}
          {filtered.length === 0 && <div className="py-8 text-center text-xs text-muted-foreground">No employees match your search.</div>}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function SelectedEmployeeChips({
  employeeIds,
  onChange,
}: {
  employeeIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const selectedEmployees = BRANCH_EMPLOYEES.filter(employee => employeeIds.includes(employee.id));
  if (!selectedEmployees.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {selectedEmployees.map(employee => (
        <div key={employee.id} className="flex items-center gap-1 rounded-full border border-border pl-2.5 pr-1 py-1" style={{ background: C.tertiary50 }}>
          <EmployeeAvatar name={`${employee.firstName} ${employee.lastName}`} className="size-5" />
          <span className="text-[9px] font-medium">{employee.firstName} {employee.lastName}</span>
          <Button type="button" variant="ghost" size="icon" className="size-5 rounded-full" onClick={() => onChange(employeeIds.filter(id => id !== employee.id))} aria-label={`Remove ${employee.firstName} ${employee.lastName}`}>
            <X className="size-3" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function DivisionFormDialog({
  open,
  division,
  divisions,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  division: DivisionRecord | null;
  divisions: DivisionRecord[];
  onOpenChange: (open: boolean) => void;
  onSave: (division: DivisionRecord) => void;
}) {
  const [name, setName] = useState("");
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName(division?.name ?? "");
      setEmployeeIds(division?.employeeIds ?? []);
      setError("");
    }
  }, [open, division]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalizedName = name.trim().replace(/\s+/g, " ");
    if (!normalizedName) {
      setError("Division Name is required.");
      return;
    }
    if (divisions.some(item => item.id !== division?.id && item.name.toLowerCase() === normalizedName.toLowerCase())) {
      setError("A division with this name already exists.");
      return;
    }
    const currentDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date());
    onSave({
      id: division?.id ?? `division-${Date.now()}`,
      name: normalizedName,
      employeeIds: [...new Set(employeeIds)],
      dateAdded: division?.dateAdded ?? currentDate,
    });
    onOpenChange(false);
    toast.success(division ? "Division updated successfully." : "Division added successfully.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">{division ? "Edit Division" : "Add Division"}</DialogTitle>
          <DialogDescription className="text-xs">Enter the division name and assign employees from the Employee Directory.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="division-name" className="text-xs">Division Name <span className="text-destructive">*</span></Label>
            <Input
              id="division-name"
              value={name}
              onChange={event => {
                setName(event.target.value);
                if (error) setError("");
              }}
              placeholder="Enter division name"
              maxLength={100}
              aria-invalid={Boolean(error)}
            />
          </div>
          <div className="grid gap-2">
            <Label className="text-xs">Add Employee(s)</Label>
            <EmployeeMultiSelect selectedIds={employeeIds} onChange={setEmployeeIds} />
            <SelectedEmployeeChips employeeIds={employeeIds} onChange={setEmployeeIds} />
          </div>
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{division ? "Save Changes" : "Add Division"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddEmployeesDialog({
  division,
  onOpenChange,
  onSave,
}: {
  division: DivisionRecord | null;
  onOpenChange: (open: boolean) => void;
  onSave: (ids: string[]) => void;
}) {
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  useEffect(() => setEmployeeIds(division?.employeeIds ?? []), [division]);
  return (
    <Dialog open={Boolean(division)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Add Employee</DialogTitle>
          <DialogDescription className="text-xs">Select employees to assign to {division?.name}.</DialogDescription>
        </DialogHeader>
        {division && (
          <div className="grid gap-3">
            <EmployeeMultiSelect selectedIds={employeeIds} onChange={setEmployeeIds} />
            <SelectedEmployeeChips employeeIds={employeeIds} onChange={setEmployeeIds} />
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" onClick={() => {
            onSave([...new Set(employeeIds)]);
            onOpenChange(false);
            toast.success("Division employees updated.");
          }}>Save Employees</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DivisionActions({
  division,
  onView,
  onEdit,
  onDelete,
  onAddEmployee,
}: {
  division: DivisionRecord;
  onView: (division: DivisionRecord) => void;
  onEdit: (division: DivisionRecord) => void;
  onDelete: (division: DivisionRecord) => void;
  onAddEmployee: (division: DivisionRecord) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="soft" size="icon" className="size-8" aria-label={`Actions for ${division.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => onView(division)}><Eye /> View Division</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onEdit(division)}><Edit3 /> Edit Division</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(division)}><Trash2 /> Delete Division</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAddEmployee(division)}><UserPlus /> Add Employee</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DivisionPage({
  divisions,
  onChange,
  onViewDivision,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  divisions: DivisionRecord[];
  onChange: (divisions: DivisionRecord[]) => void;
  onViewDivision: (divisionId: string) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const [presentation, setPresentation] = useState<"grid" | "list">(() => sessionStorage.getItem("notchhr-division-view") === "list" ? "list" : "grid");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDivision, setEditingDivision] = useState<DivisionRecord | null>(null);
  const [deletingDivision, setDeletingDivision] = useState<DivisionRecord | null>(null);
  const [assigningDivision, setAssigningDivision] = useState<DivisionRecord | null>(null);
  const isMobile = viewMode === "mobile";
  const overviewItems = divisions.map(division => ({ id: division.id, name: division.name, value: activeCount(division.employeeIds) }));
  const totalPages = Math.max(1, Math.ceil(divisions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageDivisions = divisions.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const changeView = (view: "grid" | "list") => {
    setPresentation(view);
    sessionStorage.setItem("notchhr-division-view", view);
  };
  const saveDivision = (division: DivisionRecord) => {
    const exists = divisions.some(item => item.id === division.id);
    onChange(exists ? divisions.map(item => item.id === division.id ? division : item) : [division, ...divisions]);
  };
  const actions = {
    onView: (division: DivisionRecord) => onViewDivision(division.id),
    onEdit: (division: DivisionRecord) => {
      setEditingDivision(division);
      setFormOpen(true);
    },
    onDelete: setDeletingDivision,
    onAddEmployee: setAssigningDivision,
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>Division</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>Division</div>
            <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>Review division coverage, recent additions, and workforce distribution.</p>
          </div>
          <Button type="button" size="sm" onClick={() => {
            setEditingDivision(null);
            setFormOpen(true);
          }}><Plus /> Add Division</Button>
        </div>

        <StructureOverviewOverall items={overviewItems} itemLabel="Divisions" valueLabel="Employees" viewMode={viewMode} />

        <StructureRecentSection
          title="Recently Created Divisions"
          description="The latest divisions added to your organisation."
          viewMode={viewMode}
          controls={(
            <div className="flex items-center gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label="Recently created divisions view">
              <Button type="button" size="icon" variant={presentation === "grid" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("grid")} aria-label="Grid View" aria-pressed={presentation === "grid"}><Grid2X2 /></Button>
              <Button type="button" size="icon" variant={presentation === "list" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("list")} aria-label="List View" aria-pressed={presentation === "list"}><List /></Button>
            </div>
          )}
        >
          {divisions.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <div className="size-12 rounded-2xl mx-auto flex items-center justify-center" style={{ background: C.purple100 }}>
                <BriefcaseBusiness className="size-5" style={{ color: C.purple }} />
              </div>
              <div className="text-[12px] font-semibold mt-3">No divisions configured</div>
              <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>Add a division to start organising employees.</p>
            </div>
          ) : presentation === "grid" ? (
            <StructureRecentGrid viewMode={viewMode}>
              {pageDivisions.map(division => (
                <StructureRecentCard
                  key={division.id}
                  name={division.name}
                  summary={`${activeCount(division.employeeIds)} active employees`}
                  metadata={`Added ${division.dateAdded}`}
                  actions={<DivisionActions division={division} {...actions} />}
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
                  <TableHead className="w-16 px-4 text-[10px] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageDivisions.map((division, index) => (
                  <TableRow key={division.id}>
                    <TableCell className="px-4 text-[10px]">{(safePage - 1) * pageSize + index + 1}</TableCell>
                    <TableCell className="text-[11px] font-semibold">{division.name}</TableCell>
                    <TableCell className="text-[10px] text-center">{activeCount(division.employeeIds)}</TableCell>
                    <TableCell className="text-[10px]">{division.dateAdded}</TableCell>
                    <TableCell className="px-4 text-right"><DivisionActions division={division} {...actions} /></TableCell>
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
                  <SelectItem value="8">8</SelectItem>
                  <SelectItem value="16">16</SelectItem>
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
        <StructureOverviewStrength items={overviewItems} title="Division Strength" description="Available employee distribution by division." valueLabel="Employees" viewMode={viewMode} />
      </div>

      <DivisionFormDialog open={formOpen} division={editingDivision} divisions={divisions} onOpenChange={setFormOpen} onSave={saveDivision} />
      <AddEmployeesDialog
        division={assigningDivision}
        onOpenChange={open => {
          if (!open) setAssigningDivision(null);
        }}
        onSave={employeeIds => {
          if (assigningDivision) saveDivision({ ...assigningDivision, employeeIds });
        }}
      />
      <AlertDialog open={Boolean(deletingDivision)} onOpenChange={open => {
        if (!open) setDeletingDivision(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Division?</AlertDialogTitle>
            <AlertDialogDescription>Delete {deletingDivision?.name}? Employees will remain in the organisation and Employee Directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (deletingDivision) {
                onChange(divisions.filter(item => item.id !== deletingDivision.id));
                toast.success("Division deleted.");
                setDeletingDivision(null);
              }
            }}>Delete Division</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function TransferDialog({
  employee,
  currentDivision,
  divisions,
  onOpenChange,
  onTransfer,
}: {
  employee: BranchEmployee | null;
  currentDivision: DivisionRecord;
  divisions: DivisionRecord[];
  onOpenChange: (open: boolean) => void;
  onTransfer: (destinationId: string) => void;
}) {
  const [destinationId, setDestinationId] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    setDestinationId("");
    setSearch("");
  }, [employee]);
  const destinations = divisions.filter(division =>
    division.id !== currentDivision.id
    && division.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <Dialog open={Boolean(employee)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Transfer Employee</DialogTitle>
          <DialogDescription className="text-xs">Transfer {employee?.firstName} {employee?.lastName} from {currentDivision.name}.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label className="text-xs">Destination Division</Label>
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search destination divisions" />
          <div className="max-h-44 overflow-y-auto rounded-lg border border-border p-1">
            {destinations.map(division => {
              const alreadyAssigned = employee ? division.employeeIds.includes(employee.id) : false;
              return (
                <Button
                  key={division.id}
                  type="button"
                  variant={destinationId === division.id ? "secondary" : "ghost"}
                  className="w-full justify-between text-xs"
                  disabled={alreadyAssigned}
                  onClick={() => setDestinationId(division.id)}
                >
                  <span>{division.name}</span>
                  {alreadyAssigned && <span className="text-[9px] text-muted-foreground">Already assigned</span>}
                </Button>
              );
            })}
            {destinations.length === 0 && <div className="py-6 text-center text-xs text-muted-foreground">No destination divisions found.</div>}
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

export function DivisionDetailsPage({
  divisionId,
  divisions,
  onChange,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
  onViewEmployee,
}: {
  divisionId: string;
  divisions: DivisionRecord[];
  onChange: (divisions: DivisionRecord[]) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
}) {
  const division = divisions.find(item => item.id === divisionId);
  const [search, setSearch] = useState("");
  const [addingEmployees, setAddingEmployees] = useState(false);
  const [removingEmployee, setRemovingEmployee] = useState<BranchEmployee | null>(null);
  const [transferringEmployee, setTransferringEmployee] = useState<BranchEmployee | null>(null);
  const isMobile = viewMode === "mobile";

  if (!division) {
    return (
      <div className="h-full flex items-center justify-center font-['Poppins']">
        <div className="text-center">
          <div className="text-sm font-semibold">Division not found</div>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onBack}>Back to All Divisions</Button>
        </div>
      </div>
    );
  }

  const employees = division.employeeIds
    .map(id => BRANCH_EMPLOYEES.find(employee => employee.id === id))
    .filter((employee): employee is BranchEmployee => Boolean(employee));
  const filtered = employees.filter(employee => {
    const query = search.toLowerCase();
    return `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(query)
      || employee.email.toLowerCase().includes(query)
      || employee.jobRole.toLowerCase().includes(query);
  });
  const updateDivisionEmployees = (employeeIds: string[]) => {
    onChange(divisions.map(item => item.id === division.id ? { ...item, employeeIds: [...new Set(employeeIds)] } : item));
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Button type="button" variant="ghost" size="sm" onClick={onBack}><ArrowLeft /> All Divisions</Button>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>{division.name}</div>
            <div className="flex items-center gap-3 mt-1 text-[10px]" style={{ color: C.tertiary400 }}>
              <span className="flex items-center gap-1"><Users className="size-3" /> {activeCount(employees.map(employee => employee.id))} active employees{employees.length > activeCount(employees.map(employee => employee.id)) ? ` · ${employees.length - activeCount(employees.map(employee => employee.id))} inactive` : ""}</span>
              <span className="flex items-center gap-1"><CalendarDays className="size-3" /> Added {division.dateAdded}</span>
            </div>
          </div>
          <Button type="button" size="sm" onClick={() => setAddingEmployees(true)}><UserPlus /> Add Employee</Button>
        </div>

        <section className="rounded-2xl border border-border overflow-hidden" style={{ background: C.white }}>
          <div className={`flex ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-3 px-4 py-3 border-b border-border`}>
            <div>
              <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>Employee List</div>
              <p className="text-[9px] mt-0.5" style={{ color: C.tertiary400 }}>{employees.length} employee{employees.length === 1 ? "" : "s"} assigned to this division.</p>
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
              <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>{search ? "Try a different search." : "Use Add Employee to assign employees to this division."}</p>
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
                  <TableHead className="w-16 px-4 text-[10px] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((employee, index) => (
                  <TableRow key={employee.id} tabIndex={0} role="link" onClick={() => onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, department: division.name })} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, department: division.name }); } }} className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                    <TableCell className="px-4 text-[10px]">{index + 1}</TableCell>
                    <TableCell className="text-[10px] font-semibold">{employee.firstName}</TableCell>
                    <TableCell className="text-[10px]">{employee.lastName}</TableCell>
                    <TableCell className="text-[10px] max-w-72 truncate" title={employee.email}>{employee.email}</TableCell>
                    <TableCell className="text-[10px]">{employee.jobRole}</TableCell>
                    <TableCell className="px-4 text-right" onClick={event => event.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button type="button" variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${employee.firstName} ${employee.lastName}`}><MoreHorizontal /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem variant="destructive" onSelect={() => setRemovingEmployee(employee)}><UserMinus /> Remove</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => setTransferringEmployee(employee)}><ArrowRightLeft /> Transfer</DropdownMenuItem>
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

      <AddEmployeesDialog
        division={addingEmployees ? division : null}
        onOpenChange={setAddingEmployees}
        onSave={updateDivisionEmployees}
      />
      <AlertDialog open={Boolean(removingEmployee)} onOpenChange={open => {
        if (!open) setRemovingEmployee(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Employee?</AlertDialogTitle>
            <AlertDialogDescription>Remove {removingEmployee?.firstName} {removingEmployee?.lastName} from {division.name}? The employee will remain in the Employee Directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (removingEmployee) {
                updateDivisionEmployees(division.employeeIds.filter(id => id !== removingEmployee.id));
                toast.success("Employee removed from division.");
                setRemovingEmployee(null);
              }
            }}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <TransferDialog
        employee={transferringEmployee}
        currentDivision={division}
        divisions={divisions}
        onOpenChange={open => {
          if (!open) setTransferringEmployee(null);
        }}
        onTransfer={destinationId => {
          if (!transferringEmployee || destinationId === division.id) return;
          onChange(divisions.map(item => {
            if (item.id === division.id) return { ...item, employeeIds: item.employeeIds.filter(id => id !== transferringEmployee.id) };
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
