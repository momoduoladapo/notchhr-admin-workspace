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
import type { BusinessUnitRecord } from "./businessUnits";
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

function BusinessUnitFormDialog({
  open,
  businessUnit,
  businessUnits,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  businessUnit: BusinessUnitRecord | null;
  businessUnits: BusinessUnitRecord[];
  onOpenChange: (open: boolean) => void;
  onSave: (businessUnit: BusinessUnitRecord) => void;
}) {
  const [name, setName] = useState("");
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName(businessUnit?.name ?? "");
      setEmployeeIds(businessUnit?.employeeIds ?? []);
      setError("");
    }
  }, [open, businessUnit]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalizedName = name.trim().replace(/\s+/g, " ");
    if (!normalizedName) {
      setError("Business Unit Name is required.");
      return;
    }
    if (businessUnits.some(item => item.id !== businessUnit?.id && item.name.toLowerCase() === normalizedName.toLowerCase())) {
      setError("A business unit with this name already exists.");
      return;
    }
    const currentDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date());
    onSave({
      id: businessUnit?.id ?? `business-unit-${Date.now()}`,
      name: normalizedName,
      employeeIds: [...new Set(employeeIds)],
      dateAdded: businessUnit?.dateAdded ?? currentDate,
    });
    onOpenChange(false);
    toast.success(businessUnit ? "Business unit updated successfully." : "Business unit added successfully.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">{businessUnit ? "Edit Business Unit" : "Add Business Unit"}</DialogTitle>
          <DialogDescription className="text-xs">Enter the business unit name and assign employees from the Employee Directory.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="business-unit-name" className="text-xs">Business Unit Name <span className="text-destructive">*</span></Label>
            <Input
              id="business-unit-name"
              value={name}
              onChange={event => {
                setName(event.target.value);
                if (error) setError("");
              }}
              placeholder="Enter business unit name"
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
            <Button type="submit">{businessUnit ? "Save Changes" : "Add Business Unit"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddEmployeesDialog({
  businessUnit,
  onOpenChange,
  onSave,
}: {
  businessUnit: BusinessUnitRecord | null;
  onOpenChange: (open: boolean) => void;
  onSave: (ids: string[]) => void;
}) {
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  useEffect(() => setEmployeeIds(businessUnit?.employeeIds ?? []), [businessUnit]);
  return (
    <Dialog open={Boolean(businessUnit)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Add Employee</DialogTitle>
          <DialogDescription className="text-xs">Select employees to assign to {businessUnit?.name}.</DialogDescription>
        </DialogHeader>
        {businessUnit && (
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
            toast.success("Business unit employees updated.");
          }}>Save Employees</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BusinessUnitActions({
  businessUnit,
  onView,
  onEdit,
  onDelete,
  onAddEmployee,
}: {
  businessUnit: BusinessUnitRecord;
  onView: (businessUnit: BusinessUnitRecord) => void;
  onEdit: (businessUnit: BusinessUnitRecord) => void;
  onDelete: (businessUnit: BusinessUnitRecord) => void;
  onAddEmployee: (businessUnit: BusinessUnitRecord) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="soft" size="icon" className="size-8" aria-label={`Actions for ${businessUnit.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => onView(businessUnit)}><Eye /> View Business Unit</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onEdit(businessUnit)}><Edit3 /> Edit Business Unit</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(businessUnit)}><Trash2 /> Delete Business Unit</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAddEmployee(businessUnit)}><UserPlus /> Add Employee</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function BusinessUnitPage({
  businessUnits,
  onChange,
  onViewBusinessUnit,
  onBack,
  openCreateOnMount = false,
  onInitialCreateHandled,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  businessUnits: BusinessUnitRecord[];
  onChange: (businessUnits: BusinessUnitRecord[]) => void;
  onViewBusinessUnit: (businessUnitId: string) => void;
  onBack: () => void;
  openCreateOnMount?: boolean;
  onInitialCreateHandled?: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const [presentation, setPresentation] = useState<"grid" | "list">(() => sessionStorage.getItem("notchhr-business-unit-view") === "list" ? "list" : "grid");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBusinessUnit, setEditingBusinessUnit] = useState<BusinessUnitRecord | null>(null);
  const [deletingBusinessUnit, setDeletingBusinessUnit] = useState<BusinessUnitRecord | null>(null);
  const [assigningBusinessUnit, setAssigningBusinessUnit] = useState<BusinessUnitRecord | null>(null);
  const isMobile = viewMode === "mobile";
  const overviewItems = businessUnits.map(unit => ({ id: unit.id, name: unit.name, value: activeCount(unit.employeeIds) }));
  const totalPages = Math.max(1, Math.ceil(businessUnits.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageBusinessUnits = businessUnits.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  useEffect(() => {
    if (openCreateOnMount) {
      setEditingBusinessUnit(null);
      setFormOpen(true);
      onInitialCreateHandled?.();
    }
  }, [openCreateOnMount, onInitialCreateHandled]);

  const changeView = (view: "grid" | "list") => {
    setPresentation(view);
    sessionStorage.setItem("notchhr-business-unit-view", view);
  };
  const saveBusinessUnit = (businessUnit: BusinessUnitRecord) => {
    const exists = businessUnits.some(item => item.id === businessUnit.id);
    onChange(exists ? businessUnits.map(item => item.id === businessUnit.id ? businessUnit : item) : [businessUnit, ...businessUnits]);
  };
  const actions = {
    onView: (businessUnit: BusinessUnitRecord) => onViewBusinessUnit(businessUnit.id),
    onEdit: (businessUnit: BusinessUnitRecord) => {
      setEditingBusinessUnit(businessUnit);
      setFormOpen(true);
    },
    onDelete: setDeletingBusinessUnit,
    onAddEmployee: setAssigningBusinessUnit,
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>Business Unit</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>Business Unit</div>
            <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>Review business-unit coverage, recent additions, and workforce distribution.</p>
          </div>
          <Button type="button" size="sm" onClick={() => {
            setEditingBusinessUnit(null);
            setFormOpen(true);
          }}><Plus /> Add Business Unit</Button>
        </div>

        <StructureOverviewOverall items={overviewItems} itemLabel="Business Units" valueLabel="Employees" viewMode={viewMode} />

        <StructureRecentSection
          title="Recently Created Business Units"
          description="The latest business units added to your organisation."
          viewMode={viewMode}
          controls={(
            <div className="flex items-center gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label="Recently created business units view">
              <Button type="button" size="icon" variant={presentation === "grid" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("grid")} aria-label="Grid View" aria-pressed={presentation === "grid"}><Grid2X2 /></Button>
              <Button type="button" size="icon" variant={presentation === "list" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("list")} aria-label="List View" aria-pressed={presentation === "list"}><List /></Button>
            </div>
          )}
        >
          {businessUnits.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <div className="size-12 rounded-2xl mx-auto flex items-center justify-center" style={{ background: C.purple100 }}>
                <BriefcaseBusiness className="size-5" style={{ color: C.purple }} />
              </div>
              <div className="text-[12px] font-semibold mt-3">No business units configured</div>
              <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>Add a business unit to start organising employees.</p>
            </div>
          ) : presentation === "grid" ? (
            <StructureRecentGrid viewMode={viewMode}>
              {pageBusinessUnits.map(businessUnit => (
                <StructureRecentCard
                  key={businessUnit.id}
                  name={businessUnit.name}
                  summary={`${activeCount(businessUnit.employeeIds)} active employees`}
                  metadata={`Added ${businessUnit.dateAdded}`}
                  actions={<BusinessUnitActions businessUnit={businessUnit} {...actions} />}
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
                {pageBusinessUnits.map((businessUnit, index) => (
                  <TableRow key={businessUnit.id}>
                    <TableCell className="px-4 text-[10px]">{(safePage - 1) * pageSize + index + 1}</TableCell>
                    <TableCell className="text-[11px] font-semibold">{businessUnit.name}</TableCell>
                    <TableCell className="text-[10px] text-center">{activeCount(businessUnit.employeeIds)}</TableCell>
                    <TableCell className="text-[10px]">{businessUnit.dateAdded}</TableCell>
                    <TableCell className="px-4 text-right"><BusinessUnitActions businessUnit={businessUnit} {...actions} /></TableCell>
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
        <StructureOverviewStrength items={overviewItems} title="Business Unit Strength" description="Available employee distribution by business unit." valueLabel="Employees" viewMode={viewMode} />
      </div>

      <BusinessUnitFormDialog open={formOpen} businessUnit={editingBusinessUnit} businessUnits={businessUnits} onOpenChange={setFormOpen} onSave={saveBusinessUnit} />
      <AddEmployeesDialog
        businessUnit={assigningBusinessUnit}
        onOpenChange={open => {
          if (!open) setAssigningBusinessUnit(null);
        }}
        onSave={employeeIds => {
          if (assigningBusinessUnit) saveBusinessUnit({ ...assigningBusinessUnit, employeeIds });
        }}
      />
      <AlertDialog open={Boolean(deletingBusinessUnit)} onOpenChange={open => {
        if (!open) setDeletingBusinessUnit(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Business Unit?</AlertDialogTitle>
            <AlertDialogDescription>Delete {deletingBusinessUnit?.name}? Employees will remain in the organisation and Employee Directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (deletingBusinessUnit) {
                onChange(businessUnits.filter(item => item.id !== deletingBusinessUnit.id));
                toast.success("Business unit deleted.");
                setDeletingBusinessUnit(null);
              }
            }}>Delete Business Unit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function TransferDialog({
  employee,
  currentBusinessUnit,
  businessUnits,
  onOpenChange,
  onTransfer,
}: {
  employee: BranchEmployee | null;
  currentBusinessUnit: BusinessUnitRecord;
  businessUnits: BusinessUnitRecord[];
  onOpenChange: (open: boolean) => void;
  onTransfer: (destinationId: string) => void;
}) {
  const [destinationId, setDestinationId] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    setDestinationId("");
    setSearch("");
  }, [employee]);
  const destinations = businessUnits.filter(businessUnit =>
    businessUnit.id !== currentBusinessUnit.id
    && businessUnit.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <Dialog open={Boolean(employee)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Transfer Employee</DialogTitle>
          <DialogDescription className="text-xs">Transfer {employee?.firstName} {employee?.lastName} from {currentBusinessUnit.name}.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label className="text-xs">Destination Business Unit</Label>
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search destination business units" />
          <div className="max-h-44 overflow-y-auto rounded-lg border border-border p-1">
            {destinations.map(businessUnit => {
              const alreadyAssigned = employee ? businessUnit.employeeIds.includes(employee.id) : false;
              return (
                <Button
                  key={businessUnit.id}
                  type="button"
                  variant={destinationId === businessUnit.id ? "secondary" : "ghost"}
                  className="w-full justify-between text-xs"
                  disabled={alreadyAssigned}
                  onClick={() => setDestinationId(businessUnit.id)}
                >
                  <span>{businessUnit.name}</span>
                  {alreadyAssigned && <span className="text-[9px] text-muted-foreground">Already assigned</span>}
                </Button>
              );
            })}
            {destinations.length === 0 && <div className="py-6 text-center text-xs text-muted-foreground">No destination business units found.</div>}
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

export function BusinessUnitDetailsPage({
  businessUnitId,
  businessUnits,
  onChange,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
  onViewEmployee,
}: {
  businessUnitId: string;
  businessUnits: BusinessUnitRecord[];
  onChange: (businessUnits: BusinessUnitRecord[]) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
}) {
  const businessUnit = businessUnits.find(item => item.id === businessUnitId);
  const [search, setSearch] = useState("");
  const [addingEmployees, setAddingEmployees] = useState(false);
  const [removingEmployee, setRemovingEmployee] = useState<BranchEmployee | null>(null);
  const [transferringEmployee, setTransferringEmployee] = useState<BranchEmployee | null>(null);
  const isMobile = viewMode === "mobile";

  if (!businessUnit) {
    return (
      <div className="h-full flex items-center justify-center font-['Poppins']">
        <div className="text-center">
          <div className="text-sm font-semibold">Business unit not found</div>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onBack}>Back to All Business Units</Button>
        </div>
      </div>
    );
  }

  const employees = businessUnit.employeeIds
    .map(id => BRANCH_EMPLOYEES.find(employee => employee.id === id))
    .filter((employee): employee is BranchEmployee => Boolean(employee));
  const filtered = employees.filter(employee => {
    const query = search.toLowerCase();
    return `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(query)
      || employee.email.toLowerCase().includes(query)
      || employee.jobRole.toLowerCase().includes(query);
  });
  const updateBusinessUnitEmployees = (employeeIds: string[]) => {
    onChange(businessUnits.map(item => item.id === businessUnit.id ? { ...item, employeeIds: [...new Set(employeeIds)] } : item));
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Button type="button" variant="ghost" size="sm" onClick={onBack}><ArrowLeft /> All Business Units</Button>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>{businessUnit.name}</div>
            <div className="flex items-center gap-3 mt-1 text-[10px]" style={{ color: C.tertiary400 }}>
              <span className="flex items-center gap-1"><Users className="size-3" /> {activeCount(employees.map(employee => employee.id))} active employees{employees.length > activeCount(employees.map(employee => employee.id)) ? ` · ${employees.length - activeCount(employees.map(employee => employee.id))} inactive` : ""}</span>
              <span className="flex items-center gap-1"><CalendarDays className="size-3" /> Added {businessUnit.dateAdded}</span>
            </div>
          </div>
          <Button type="button" size="sm" onClick={() => setAddingEmployees(true)}><UserPlus /> Add Employee</Button>
        </div>

        <section className="rounded-2xl border border-border overflow-hidden" style={{ background: C.white }}>
          <div className={`flex ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-3 px-4 py-3 border-b border-border`}>
            <div>
              <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>Employee List</div>
              <p className="text-[9px] mt-0.5" style={{ color: C.tertiary400 }}>{employees.length} employee{employees.length === 1 ? "" : "s"} assigned to this business unit.</p>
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
              <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>{search ? "Try a different search." : "Use Add Employee to assign employees to this business unit."}</p>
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
                  <TableRow key={employee.id} tabIndex={0} role="link" onClick={() => onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, department: businessUnit.name })} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, department: businessUnit.name }); } }} className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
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
        businessUnit={addingEmployees ? businessUnit : null}
        onOpenChange={setAddingEmployees}
        onSave={updateBusinessUnitEmployees}
      />
      <AlertDialog open={Boolean(removingEmployee)} onOpenChange={open => {
        if (!open) setRemovingEmployee(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Employee?</AlertDialogTitle>
            <AlertDialogDescription>Remove {removingEmployee?.firstName} {removingEmployee?.lastName} from {businessUnit.name}? The employee will remain in the Employee Directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (removingEmployee) {
                updateBusinessUnitEmployees(businessUnit.employeeIds.filter(id => id !== removingEmployee.id));
                toast.success("Employee removed from business unit.");
                setRemovingEmployee(null);
              }
            }}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <TransferDialog
        employee={transferringEmployee}
        currentBusinessUnit={businessUnit}
        businessUnits={businessUnits}
        onOpenChange={open => {
          if (!open) setTransferringEmployee(null);
        }}
        onTransfer={destinationId => {
          if (!transferringEmployee || destinationId === businessUnit.id) return;
          onChange(businessUnits.map(item => {
            if (item.id === businessUnit.id) return { ...item, employeeIds: item.employeeIds.filter(id => id !== transferringEmployee.id) };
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
