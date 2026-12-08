import { useEffect, useMemo, useState, type FormEvent } from "react";
import { BackButton } from "./components/BackButton";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Grid2X2,
  List,
  ListOrdered,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router";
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
import { Button } from "./components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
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
import { C, S, type ViewMode } from "./tokens";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import { fullName } from "./workforce";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import type { CadreRecord, CadreStep } from "./cadres";
import { renameEmployeeCadre, renameEmployeeCadreStep, useEmployeeChanges, useEmployees } from "./employeeStore";
import {
  StructureOverviewOverall,
  StructureOverviewStrength,
  StructureRecentCard,
  StructureRecentGrid,
  StructureRecentSection,
} from "./StructureOverviewSections";

const cleanText = (value: string) => value.trim().replace(/\s+/g, " ");
const withSteps = (cadre: CadreRecord, steps: CadreStep[]): CadreRecord => ({ ...cadre, steps, numberOfSteps: steps.length });

/** Employees currently in each cadre, and on each step of it. */
function useCadreAssignments() {
  const employees = useEmployees();
  const changes = useEmployeeChanges();
  return useMemo(() => {
    const byCadre = new Map<string, number>();
    const byStep = new Map<string, number>();
    employees.forEach(employee => {
      if (!employee.cadre) return;
      byCadre.set(employee.cadre, (byCadre.get(employee.cadre) ?? 0) + 1);
      const step = changes[employee.id]?.details?.cadreStep;
      if (step) byStep.set(`${employee.cadre}|${step}`, (byStep.get(`${employee.cadre}|${step}`) ?? 0) + 1);
    });
    return { cadre: (name: string) => byCadre.get(name) ?? 0, step: (cadre: string, step: string) => byStep.get(`${cadre}|${step}`) ?? 0 };
  }, [employees, changes]);
}

function CadreActions({
  cadre,
  onEdit,
  onAddSteps,
  onViewSteps,
  onDelete,
}: {
  cadre: CadreRecord;
  onEdit: (cadre: CadreRecord) => void;
  onAddSteps: (cadre: CadreRecord) => void;
  onViewSteps: (cadre: CadreRecord) => void;
  onDelete: (cadre: CadreRecord) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="soft" size="icon" className="size-8" aria-label={`Actions for ${cadre.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onSelect={() => onEdit(cadre)}><Edit3 /> Edit</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAddSteps(cadre)}><Plus /> Add Steps</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onViewSteps(cadre)}><ListOrdered /> View Steps</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(cadre)}><Trash2 /> Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CadreFormDialog({
  open,
  cadre,
  cadres,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  cadre: CadreRecord | null;
  cadres: CadreRecord[];
  onOpenChange: (open: boolean) => void;
  onSave: (cadre: CadreRecord) => void;
}) {
  const [name, setName] = useState("");
  const [seniority, setSeniority] = useState("");
  const [errors, setErrors] = useState<{ name?: string; seniority?: string }>({});

  useEffect(() => {
    if (open) {
      setName(cadre?.name ?? "");
      setSeniority(cadre ? String(cadre.level) : "");
      setErrors({});
    }
  }, [open, cadre]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalizedName = cleanText(name);
    const next: typeof errors = {};
    if (!normalizedName) next.name = "Cadre Name is required.";
    else if (cadres.some(item => item.id !== cadre?.id && item.name.toLowerCase() === normalizedName.toLowerCase())) next.name = "A cadre with this name already exists.";
    if (!/^\d+$/.test(seniority.trim()) || Number(seniority) < 1 || !Number.isSafeInteger(Number(seniority))) next.seniority = "Seniority must be a whole number of at least 1.";
    else {
      const taken = cadres.find(item => item.id !== cadre?.id && item.level === Number(seniority));
      if (taken) next.seniority = `${taken.name} already has seniority level ${Number(seniority)}. No two cadres can have the same level.`;
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    const currentDate = new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date());
    onSave({
      id: cadre?.id ?? `cadre-${Date.now()}`,
      name: normalizedName,
      level: Number(seniority),
      numberOfSteps: cadre?.steps.length ?? 0,
      steps: cadre?.steps ?? [],
      createdAt: cadre?.createdAt ?? currentDate,
    });
    onOpenChange(false);
    toast.success(cadre ? "Cadre updated successfully." : "Cadre added successfully.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{cadre ? "Edit Cadre" : "Add Cadre"}</DialogTitle>
          <DialogDescription className="text-xs">
            {cadre ? "Update the cadre name and seniority." : "Enter the cadre name and seniority. Steps are added from the cadre details."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="cadre-name" className="text-xs">Cadre Name <span className="text-destructive">*</span></Label>
            <Input
              id="cadre-name"
              value={name}
              onChange={event => {
                setName(event.target.value);
                setErrors(current => ({ ...current, name: undefined }));
              }}
              placeholder="Enter cadre name"
              maxLength={100}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <p className="text-xs text-destructive" role="alert">{errors.name}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cadre-level" className="text-xs">Seniority <span className="text-destructive">*</span></Label>
            <Input
              id="cadre-level"
              type="number"
              min={1}
              step={1}
              value={seniority}
              onChange={event => {
                setSeniority(event.target.value);
                setErrors(current => ({ ...current, seniority: undefined }));
              }}
              placeholder="Enter seniority level"
              aria-invalid={Boolean(errors.seniority)}
              aria-describedby="cadre-level-help"
            />
            <p id="cadre-level-help" className="text-[10px] text-muted-foreground">This describes the seniority level of the cadre. No two cadre should have same level.</p>
            {errors.seniority && <p className="text-xs text-destructive" role="alert">{errors.seniority}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{cadre ? "Save Changes" : "Add Cadre"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function StepFormDialog({
  open,
  cadre,
  step,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  cadre: CadreRecord | null;
  step: CadreStep | null;
  onOpenChange: (open: boolean) => void;
  onSave: (step: CadreStep) => void;
}) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState("");
  const [error, setError] = useState("");
  const levels = [...new Set((cadre?.steps ?? []).map(item => item.level).filter(Boolean))];

  useEffect(() => {
    if (open) {
      setName(step?.name ?? "");
      setLevel(step?.level ?? "");
      setError("");
    }
  }, [open, step]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const stepName = cleanText(name);
    if (!stepName) {
      setError("Step Name is required.");
      return;
    }
    if (cadre?.steps.some(item => item.id !== step?.id && item.name.toLowerCase() === stepName.toLowerCase())) {
      setError(`${cadre.name} already has a step called ${stepName}.`);
      return;
    }
    onSave({ id: step?.id ?? `${cadre?.id ?? "cadre"}-step-${Date.now()}`, name: stepName, level: cleanText(level) });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{step ? "Edit Step" : "Add Step"}</DialogTitle>
          <DialogDescription className="text-xs">{cadre?.name}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="step-name" className="text-xs">Step Name <span className="text-destructive">*</span></Label>
            <Input id="step-name" value={name} maxLength={80} placeholder="e.g. Step 1" aria-invalid={Boolean(error)}
              onChange={event => { setName(event.target.value); setError(""); }} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="step-level" className="text-xs">Level</Label>
            <Input id="step-level" value={level} maxLength={80} list="step-level-options" placeholder="Select or type a level"
              aria-describedby="step-level-help" onChange={event => setLevel(event.target.value)} />
            <datalist id="step-level-options">{levels.map(item => <option key={item} value={item} />)}</datalist>
            <p id="step-level-help" className="text-[10px] text-muted-foreground">Optional. Steps with the same level are grouped together, so each cadre can have its own levels and number of steps.</p>
          </div>
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{step ? "Save Changes" : "Add Step"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CadreViewDialog({
  cadre,
  employeesInCadre,
  employeesOnStep,
  onViewEmployees,
  onOpenChange,
  onEdit,
  onAddStep,
  onEditStep,
  onDeleteStep,
  onMoveStep,
}: {
  cadre: CadreRecord | null;
  employeesInCadre: number;
  employeesOnStep: (step: CadreStep) => number;
  onViewEmployees: () => void;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onAddStep: () => void;
  onEditStep: (step: CadreStep) => void;
  onDeleteStep: (step: CadreStep) => void;
  onMoveStep: (step: CadreStep, direction: -1 | 1) => void;
}) {
  const steps = cadre?.steps ?? [];
  const levels = [...new Set(steps.map(step => step.level))];
  return (
    <Dialog open={Boolean(cadre)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-base">{cadre?.name ?? "Cadre"} Steps</DialogTitle>
          <DialogDescription className="text-xs">Review this cadre’s steps, add new ones, or change their order.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 rounded-xl border border-border p-4 text-xs sm:grid-cols-2">
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Cadre Name</span><span className="font-semibold text-right">{cadre?.name}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Seniority</span><span className="font-medium">{cadre?.level}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Number of Steps</span><span className="font-medium">{steps.length}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Created At</span><span className="font-medium">{cadre?.createdAt}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Employees</span><Button type="button" variant="link" className="h-auto p-0 text-xs font-semibold" onClick={onViewEmployees} aria-label={`View the ${employeesInCadre} employees in ${cadre?.name ?? "this cadre"}`}>{employeesInCadre} · View Employees</Button></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Levels</span><span className="font-medium text-right">{levels.filter(Boolean).join(", ") || "None"}</span></div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold" style={{ color: C.tertiary400 }}>Steps</span>
          <Button type="button" size="sm" variant="soft" onClick={onAddStep}><Plus /> Add Step</Button>
        </div>
        <div className="max-h-[42vh] overflow-auto rounded-xl border border-border">
          <Table aria-label={`Steps in ${cadre?.name ?? "cadre"}`}>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12 text-[10px]">#</TableHead>
                <TableHead className="text-[10px]">Step Name</TableHead>
                <TableHead className="text-[10px]">Level</TableHead>
                <TableHead className="text-[10px] text-center">Employees</TableHead>
                <TableHead className="text-[10px] text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {steps.map((step, index) => (
                <TableRow key={step.id}>
                  <TableCell className="text-[10px]">{index + 1}</TableCell>
                  <TableCell className="text-[11px] font-semibold">{step.name}</TableCell>
                  <TableCell className="text-[10px]">{step.level || "—"}</TableCell>
                  <TableCell className="text-[10px] text-center">{employeesOnStep(step)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button type="button" variant="ghost" size="icon" className="size-7" disabled={index === 0} onClick={() => onMoveStep(step, -1)} aria-label={`Move ${step.name} up`}><ArrowUp /></Button>
                      <Button type="button" variant="ghost" size="icon" className="size-7" disabled={index === steps.length - 1} onClick={() => onMoveStep(step, 1)} aria-label={`Move ${step.name} down`}><ArrowDown /></Button>
                      <Button type="button" variant="soft" size="icon" className="size-7" onClick={() => onEditStep(step)} aria-label={`Edit ${step.name}`}><Edit3 /></Button>
                      <Button type="button" variant="ghost" size="icon" className="size-7 text-destructive" onClick={() => onDeleteStep(step)} aria-label={`Delete ${step.name}`}><Trash2 /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {steps.length === 0 && (
                <TableRow><TableCell colSpan={5} className="h-20 text-center text-xs text-muted-foreground">This cadre has no steps yet. Add the first step.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button type="button" onClick={onEdit}><Edit3 /> Edit Cadre</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const EMPLOYEE_PAGE_SIZES = [10, 25, 50, 100];

/**
 * Everyone assigned to one cadre. Uses the same employee records and cadre field as the
 * cadre's employee count, so the two always agree and follow reassignments straight away.
 */
function CadreEmployeesPage({
  cadre,
  onBack,
  onEmployeeHome,
  onViewEmployee,
  viewMode: previewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  cadre: CadreRecord | null;
  onBack: () => void;
  onEmployeeHome: () => void;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewMode);
  const isMobile = viewMode === "mobile";
  const employees = useEmployees();
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const assigned = useMemo(() => cadre
    ? employees.filter(employee => employee.cadre === cadre.name).sort((a, b) => fullName(a).localeCompare(fullName(b)))
    : [], [employees, cadre]);
  const filtered = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    return assigned.filter(employee => {
      const haystack = [fullName(employee), employee.staffId, employee.jobRole, employee.department, employee.branch, employee.email].join(" ").toLowerCase();
      return terms.every(term => haystack.includes(term));
    });
  }, [assigned, search]);
  useEffect(() => { setPage(1); }, [search, pageSize]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageEmployees = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const first = filtered.length ? (safePage - 1) * pageSize + 1 : 0;
  const last = Math.min(filtered.length, safePage * pageSize);
  const open = (employee: (typeof assigned)[number]) => onViewEmployee?.({ name: fullName(employee), email: employee.email, jobRole: employee.jobRole, department: employee.department, branch: employee.branch });

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <nav className="flex min-w-0 flex-wrap items-center gap-1.5" aria-label="Breadcrumb">
            <Button type="button" variant="soft" size="sm" className="mr-1 rounded-full px-3 text-[11px]" onClick={onBack} aria-label="Back to Cadre"><ArrowLeft /> Back</Button>
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onEmployeeHome}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Cadre</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }} aria-current="page">{cadre ? `${cadre.name} Employees` : "Cadre not found"}</span>
          </nav>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      {!cadre ? (
        <div className="flex flex-1 items-center justify-center p-6 text-center">
          <div>
            <div className="text-sm font-semibold" style={{ color: C.tertiary400 }}>This cadre no longer exists</div>
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onBack}>Back to Cadre</Button>
          </div>
        </div>
      ) : (
        <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
          <div className="mb-4">
            <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>{cadre.name} Employees</h1>
            <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }} aria-live="polite">
              {assigned.length} {assigned.length === 1 ? "employee is" : "employees are"} assigned to this cadre · Seniority {cadre.level} · {cadre.steps.length} {cadre.steps.length === 1 ? "step" : "steps"}
            </p>
          </div>

          <section className="rounded-2xl border border-border" style={{ background: C.white }} aria-label={`Employees in ${cadre.name}`}>
            <div className={`flex ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-2 border-b border-border px-4 py-3`}>
              <div>
                <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>Assigned Employees</div>
                <p className="text-[9px] mt-0.5" style={{ color: C.tertiary400 }}>Everyone whose employee record is in this cadre.</p>
              </div>
              <div className={`relative ${isMobile ? "w-full" : "w-64"}`}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
                <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name, Staff ID, role, department or branch" aria-label={`Search employees in ${cadre.name}`} className="h-8 pl-9 pr-8 text-xs" />
                {search && <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 size-6" onClick={() => setSearch("")} aria-label="Clear search"><X className="size-3" /></Button>}
              </div>
            </div>
            {filtered.length === 0 ? (
              <div className="py-14 px-4 text-center">
                <div className="size-12 rounded-2xl mx-auto flex items-center justify-center" style={{ background: C.purple100 }}><Users className="size-5" style={{ color: C.purple }} /></div>
                <div className="text-[12px] font-semibold mt-3" style={{ color: C.tertiary400 }}>{assigned.length ? "No employees found" : "No employees assigned"}</div>
                <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>{assigned.length ? "Try a different search." : `No employee record is in ${cadre.name} yet. Set an employee’s cadre on their profile to assign them.`}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[820px]" aria-label={`Employees in ${cadre.name}`}>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-4 text-[10px]">Employee Name</TableHead>
                      <TableHead className="text-[10px]">Staff ID</TableHead>
                      <TableHead className="text-[10px]">Job Role</TableHead>
                      <TableHead className="text-[10px]">Department</TableHead>
                      <TableHead className="text-[10px]">Branch</TableHead>
                      <TableHead className="px-4 text-[10px]">Employment Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageEmployees.map(employee => (
                      <TableRow key={employee.id} tabIndex={0} role="link" onClick={() => open(employee)}
                        onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(employee); } }}
                        className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                        <TableCell className="px-4">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <EmployeeAvatar name={fullName(employee)} className="size-8" />
                            <div className="min-w-0">
                              <div className="truncate text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{fullName(employee)}</div>
                              <div className="truncate text-[9px]" style={{ color: C.tertiary400 }}>{employee.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-[10px]">{employee.staffId}</TableCell>
                        <TableCell className="text-[10px]">{employee.jobRole || "—"}</TableCell>
                        <TableCell className="text-[10px]">{employee.department || "No Department"}</TableCell>
                        <TableCell className="text-[10px]">{employee.branch || "—"}</TableCell>
                        <TableCell className="px-4 text-[10px]">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-[9px] font-medium" style={{ color: C.tertiary400 }}>
                            <span className="size-1.5 rounded-full" style={{ background: employee.status === "Active Employee" ? S.success : S.error }} aria-hidden="true" />
                            {employee.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            <div className={`flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-3 border-t border-border px-4 py-3`}>
              <div className="flex items-center gap-2">
                <Select value={String(pageSize)} onValueChange={value => setPageSize(Number(value))}>
                  <SelectTrigger size="sm" className="w-20" aria-label="Rows per page"><SelectValue /></SelectTrigger>
                  <SelectContent>{EMPLOYEE_PAGE_SIZES.map(size => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}</SelectContent>
                </Select>
                <span className="text-[9px]" style={{ color: C.tertiary400 }}>Showing {first}–{last} of {filtered.length}</span>
              </div>
              <div className="flex items-center gap-1">
                <Button type="button" variant="soft" size="sm" disabled={safePage <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft /> Previous</Button>
                <span className="text-[10px] font-semibold px-1">{safePage} of {totalPages}</span>
                <Button type="button" variant="soft" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(value => Math.min(totalPages, value + 1))}>Next <ChevronRight /></Button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export function CadrePage({
  cadres,
  onChange,
  onBack,
  onViewEmployee,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  cadres: CadreRecord[];
  onChange: (cadres: CadreRecord[]) => void;
  onBack: () => void;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const [presentation, setPresentation] = useState<"grid" | "list">(() =>
    sessionStorage.getItem("notchhr-cadre-view") === "list" ? "list" : "grid"
  );
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(6);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCadre, setEditingCadre] = useState<CadreRecord | null>(null);
  const [viewingCadreId, setViewingCadreId] = useState<string | null>(null);
  const [deletingCadre, setDeletingCadre] = useState<CadreRecord | null>(null);
  // The cadre a step is being added to or edited in: from View Steps, or straight from Add Steps.
  const [stepForm, setStepForm] = useState<{ step: CadreStep | null; cadreId: string } | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [deletingStep, setDeletingStep] = useState<CadreStep | null>(null);
  const assignments = useCadreAssignments();
  const viewingCadre = viewingCadreId ? cadres.find(cadre => cadre.id === viewingCadreId) ?? null : null;
  const stepCadre = stepForm ? cadres.find(cadre => cadre.id === stepForm.cadreId) ?? null : null;
  const employeesMatch = location.pathname.match(/^\/cadres\/([^/]+)\/employees\/?$/);
  const employeesCadreId = employeesMatch ? decodeURIComponent(employeesMatch[1]) : null;
  const openEmployees = (cadre: CadreRecord) => navigate(`/cadres/${encodeURIComponent(cadre.id)}/employees`, { state: { openedInApp: true } });
  const isMobile = viewMode === "mobile";
  const overviewItems = cadres.map(cadre => ({ id: cadre.id, name: cadre.name, value: cadre.steps.length }));
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return cadres;
    return cadres.filter(cadre =>
      cadre.name.toLowerCase().includes(query) || String(cadre.level).includes(query) || cadre.steps.some(step => `${step.name} ${step.level}`.toLowerCase().includes(query))
    );
  }, [cadres, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageCadres = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const changeView = (view: "grid" | "list") => {
    setPresentation(view);
    sessionStorage.setItem("notchhr-cadre-view", view);
  };
  const saveCadre = (cadre: CadreRecord) => {
    const previous = cadres.find(item => item.id === cadre.id);
    onChange(previous
      ? cadres.map(item => item.id === cadre.id ? cadre : item)
      : [...cadres, cadre]);
    // Employees in the cadre keep it under its new name.
    if (previous && previous.name !== cadre.name) renameEmployeeCadre(previous.name, cadre.name);
  };
  const updateSteps = (cadre: CadreRecord, steps: CadreStep[]) => onChange(cadres.map(item => item.id === cadre.id ? withSteps(item, steps) : item));
  const saveStep = (step: CadreStep) => {
    if (!stepCadre) return;
    const previous = stepCadre.steps.find(item => item.id === step.id);
    updateSteps(stepCadre, previous ? stepCadre.steps.map(item => item.id === step.id ? step : item) : [...stepCadre.steps, step]);
    if (previous && (previous.name !== step.name || previous.level !== step.level)) renameEmployeeCadreStep(stepCadre.name, previous.name, step.name, step.level);
    toast.success(previous ? "Step updated." : `Step added to ${stepCadre.name}.`);
    setStepForm(null);
  };
  const moveStep = (step: CadreStep, direction: -1 | 1) => {
    if (!viewingCadre) return;
    const steps = [...viewingCadre.steps];
    const index = steps.findIndex(item => item.id === step.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= steps.length) return;
    [steps[index], steps[target]] = [steps[target], steps[index]];
    updateSteps(viewingCadre, steps);
  };
  const actions = {
    onViewSteps: (cadre: CadreRecord) => setViewingCadreId(cadre.id),
    onAddSteps: (cadre: CadreRecord) => setStepForm({ step: null, cadreId: cadre.id }),
    onEdit: (cadre: CadreRecord) => {
      setEditingCadre(cadre);
      setFormOpen(true);
    },
    onDelete: setDeletingCadre,
  };
  const deletingCadreEmployees = deletingCadre ? assignments.cadre(deletingCadre.name) : 0;
  const deletingStepEmployees = deletingStep && viewingCadre ? assignments.step(viewingCadre.name, deletingStep.name) : 0;

  if (employeesCadreId) {
    const openedInApp = Boolean((location.state as { openedInApp?: boolean } | null)?.openedInApp);
    return (
      <CadreEmployeesPage
        cadre={cadres.find(cadre => cadre.id === employeesCadreId) ?? null}
        onBack={() => (openedInApp ? navigate(-1) : navigate("/cadres"))}
        onEmployeeHome={onBack}
        onViewEmployee={onViewEmployee}
        viewMode={viewMode}
        navigationControl={navigationControl}
        horizontalNavigation={horizontalNavigation}
      />
    );
  }

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>Cadre</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className={`flex ${isMobile ? "flex-col" : "items-start justify-between"} gap-4 mb-4`}>
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>Cadre</div>
            <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>Review cadre coverage, recent additions, and progression-step distribution.</p>
          </div>
          <Button type="button" size="sm" onClick={() => {
            setEditingCadre(null);
            setFormOpen(true);
          }}><Plus /> Add New Cadre</Button>
        </div>

        <StructureOverviewOverall
          items={overviewItems}
          itemLabel="Cadres"
          valueLabel="Steps"
          assignedLabel="Cadres (Configured)"
          unassignedLabel="Cadres (No Steps)"
          tips={{
            total: "The number of steps in all your cadres added together.",
            items: "The number of cadres you have set up.",
            assigned: "Cadres that have at least one step.",
            unassigned: "Cadres with no steps yet.",
          }}
          viewMode={viewMode}
        />

        <StructureRecentSection
          title="Recently Created Cadres"
          description="The latest cadres added to your organisation."
          viewMode={viewMode}
          controls={(
            <div className={`flex ${isMobile ? "flex-col" : "items-center"} gap-2`}>
            <div className={`relative ${isMobile ? "w-full" : "w-64"}`}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
              <Input
                value={search}
                onChange={event => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search cadre"
                className="h-8 pl-9 text-xs"
              />
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border p-1" role="group" aria-label="Recently created cadres view">
              <Button type="button" size="icon" variant={presentation === "grid" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("grid")} aria-label="Grid View" aria-pressed={presentation === "grid"}><Grid2X2 /></Button>
              <Button type="button" size="icon" variant={presentation === "list" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("list")} aria-label="List View" aria-pressed={presentation === "list"}><List /></Button>
            </div>
          </div>
          )}
        >
          {presentation === "grid" ? (
            <StructureRecentGrid viewMode={viewMode}>
              {pageCadres.map(cadre => (
                <StructureRecentCard
                  key={cadre.id}
                  name={cadre.name}
                  summary={`${cadre.steps.length} ${cadre.steps.length === 1 ? "step" : "steps"} · ${assignments.cadre(cadre.name)} ${assignments.cadre(cadre.name) === 1 ? "employee" : "employees"}`}
                  metadata={`Seniority ${cadre.level} · ${cadre.createdAt}`}
                  actions={<CadreActions cadre={cadre} {...actions} />}
                  onOpen={() => setViewingCadreId(cadre.id)}
                />
              ))}
              {pageCadres.length === 0 && (
                <div className="col-span-full py-12 text-center text-xs text-muted-foreground">No cadre records match your search.</div>
              )}
            </StructureRecentGrid>
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[780px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-4 text-[10px]">Cadre Name</TableHead>
                    <TableHead className="text-[10px] text-center">Seniority</TableHead>
                    <TableHead className="text-[10px] text-center">Number of Steps</TableHead>
                    <TableHead className="text-[10px]">Created At</TableHead>
                    <TableHead className="px-4 text-[10px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageCadres.map(cadre => (
                    <TableRow key={cadre.id}>
                      <TableCell className="px-4">
                        <div className="text-[11px] font-semibold">{cadre.name}</div>
                        <Button type="button" variant="link" className="h-auto p-0 text-[9px] font-medium" onClick={() => openEmployees(cadre)} aria-label={`View the ${assignments.cadre(cadre.name)} employees in ${cadre.name}`}>
                          <Users className="size-3" /> {assignments.cadre(cadre.name)} {assignments.cadre(cadre.name) === 1 ? "employee" : "employees"} · View Employees
                        </Button>
                      </TableCell>
                      <TableCell className="text-[10px] text-center">{cadre.level}</TableCell>
                      <TableCell className="text-[10px] text-center">{cadre.steps.length}</TableCell>
                      <TableCell className="text-[10px]">{cadre.createdAt}</TableCell>
                      <TableCell className="px-4 text-right"><CadreActions cadre={cadre} {...actions} /></TableCell>
                    </TableRow>
                  ))}
                  {pageCadres.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center text-xs text-muted-foreground">No cadre records match your search.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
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
                  <SelectItem value="8">8</SelectItem>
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
        <StructureOverviewStrength items={overviewItems} title="Cadre Strength" description="Available progression steps by cadre." valueLabel="Steps" viewMode={viewMode} />
      </div>

      <CadreFormDialog open={formOpen} cadre={editingCadre} cadres={cadres} onOpenChange={setFormOpen} onSave={saveCadre} />
      <CadreViewDialog
        cadre={viewingCadre}
        employeesInCadre={viewingCadre ? assignments.cadre(viewingCadre.name) : 0}
        employeesOnStep={step => viewingCadre ? assignments.step(viewingCadre.name, step.name) : 0}
        onViewEmployees={() => { if (viewingCadre) { setViewingCadreId(null); openEmployees(viewingCadre); } }}
        onOpenChange={open => {
          if (!open) setViewingCadreId(null);
        }}
        onEdit={() => {
          if (viewingCadre) {
            setEditingCadre(viewingCadre);
            setFormOpen(true);
          }
        }}
        onAddStep={() => viewingCadre && setStepForm({ step: null, cadreId: viewingCadre.id })}
        onEditStep={step => viewingCadre && setStepForm({ step, cadreId: viewingCadre.id })}
        onDeleteStep={setDeletingStep}
        onMoveStep={moveStep}
      />
      <StepFormDialog open={Boolean(stepForm)} cadre={stepCadre} step={stepForm?.step ?? null} onOpenChange={open => { if (!open) setStepForm(null); }} onSave={saveStep} />
      <AlertDialog open={Boolean(deletingStep)} onOpenChange={open => {
        if (!open) setDeletingStep(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Step?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingStepEmployees > 0
                ? `${deletingStepEmployees} ${deletingStepEmployees === 1 ? "employee is" : "employees are"} on ${deletingStep?.name}. Move them to another step before deleting it.`
                : `Delete ${deletingStep?.name} from ${viewingCadre?.name}? This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{deletingStepEmployees > 0 ? "Close" : "Cancel"}</AlertDialogCancel>
            {deletingStepEmployees === 0 && (
              <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
                if (deletingStep && viewingCadre) {
                  updateSteps(viewingCadre, viewingCadre.steps.filter(step => step.id !== deletingStep.id));
                  toast.success("Step deleted.");
                }
                setDeletingStep(null);
              }}>Delete Step</AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={Boolean(deletingCadre)} onOpenChange={open => {
        if (!open) setDeletingCadre(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Cadre?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingCadreEmployees > 0
                ? `${deletingCadreEmployees} ${deletingCadreEmployees === 1 ? "employee is" : "employees are"} in ${deletingCadre?.name}. Move them to another cadre before deleting it.`
                : `Delete ${deletingCadre?.name} and its ${deletingCadre?.steps.length ?? 0} ${deletingCadre?.steps.length === 1 ? "step" : "steps"}? This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{deletingCadreEmployees > 0 ? "Close" : "Cancel"}</AlertDialogCancel>
            {deletingCadreEmployees === 0 && (
              <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
                if (deletingCadre) {
                  onChange(cadres.filter(cadre => cadre.id !== deletingCadre.id));
                  toast.success("Cadre deleted.");
                  setDeletingCadre(null);
                }
              }}>Delete Cadre</AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
