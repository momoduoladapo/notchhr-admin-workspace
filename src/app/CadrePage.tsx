import { useEffect, useMemo, useState, type FormEvent } from "react";
import { BackButton } from "./components/BackButton";
import {
  ArrowDown,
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
} from "lucide-react";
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
import { C, type ViewMode } from "./tokens";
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
  onView,
  onEdit,
  onDelete,
}: {
  cadre: CadreRecord;
  onView: (cadre: CadreRecord) => void;
  onEdit: (cadre: CadreRecord) => void;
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
        <DropdownMenuItem onSelect={() => onView(cadre)}><Eye /> View Cadre</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onView(cadre)}><ListOrdered /> Manage Steps</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onEdit(cadre)}><Edit3 /> Edit Cadre</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(cadre)}><Trash2 /> Delete Cadre</DropdownMenuItem>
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
          <DialogTitle className="text-base">Cadre Details</DialogTitle>
          <DialogDescription className="text-xs">Review the cadre and manage its steps.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 rounded-xl border border-border p-4 text-xs sm:grid-cols-2">
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Cadre Name</span><span className="font-semibold text-right">{cadre?.name}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Seniority</span><span className="font-medium">{cadre?.level}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Number of Steps</span><span className="font-medium">{steps.length}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Created At</span><span className="font-medium">{cadre?.createdAt}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Employees</span><span className="font-medium">{employeesInCadre}</span></div>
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

export function CadrePage({
  cadres,
  onChange,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  cadres: CadreRecord[];
  onChange: (cadres: CadreRecord[]) => void;
  onBack: () => void;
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
  const [stepForm, setStepForm] = useState<{ step: CadreStep | null } | null>(null);
  const [deletingStep, setDeletingStep] = useState<CadreStep | null>(null);
  const assignments = useCadreAssignments();
  const viewingCadre = viewingCadreId ? cadres.find(cadre => cadre.id === viewingCadreId) ?? null : null;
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
    if (!viewingCadre) return;
    const previous = viewingCadre.steps.find(item => item.id === step.id);
    updateSteps(viewingCadre, previous ? viewingCadre.steps.map(item => item.id === step.id ? step : item) : [...viewingCadre.steps, step]);
    if (previous && (previous.name !== step.name || previous.level !== step.level)) renameEmployeeCadreStep(viewingCadre.name, previous.name, step.name, step.level);
    toast.success(previous ? "Step updated." : `Step added to ${viewingCadre.name}.`);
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
    onView: (cadre: CadreRecord) => setViewingCadreId(cadre.id),
    onEdit: (cadre: CadreRecord) => {
      setEditingCadre(cadre);
      setFormOpen(true);
    },
    onDelete: setDeletingCadre,
  };
  const deletingCadreEmployees = deletingCadre ? assignments.cadre(deletingCadre.name) : 0;
  const deletingStepEmployees = deletingStep && viewingCadre ? assignments.step(viewingCadre.name, deletingStep.name) : 0;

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
                  summary={`${cadre.steps.length} ${cadre.steps.length === 1 ? "step" : "steps"}`}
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
                    <TableHead className="w-12 px-4 text-[10px]">#</TableHead>
                    <TableHead className="text-[10px]">Cadre Name</TableHead>
                    <TableHead className="text-[10px] text-center">Seniority</TableHead>
                    <TableHead className="text-[10px] text-center">Number of Steps</TableHead>
                    <TableHead className="text-[10px]">Created At</TableHead>
                    <TableHead className="px-4 text-[10px] text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageCadres.map((cadre, index) => (
                    <TableRow key={cadre.id}>
                      <TableCell className="px-4 text-[10px]">{(safePage - 1) * pageSize + index + 1}</TableCell>
                      <TableCell className="text-[11px] font-semibold">{cadre.name}</TableCell>
                      <TableCell className="text-[10px] text-center">{cadre.level}</TableCell>
                      <TableCell className="text-[10px] text-center">{cadre.steps.length}</TableCell>
                      <TableCell className="text-[10px]">{cadre.createdAt}</TableCell>
                      <TableCell className="px-4 text-right"><CadreActions cadre={cadre} {...actions} /></TableCell>
                    </TableRow>
                  ))}
                  {pageCadres.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="h-32 text-center text-xs text-muted-foreground">No cadre records match your search.</TableCell>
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
        onOpenChange={open => {
          if (!open) setViewingCadreId(null);
        }}
        onEdit={() => {
          if (viewingCadre) {
            setEditingCadre(viewingCadre);
            setFormOpen(true);
          }
        }}
        onAddStep={() => setStepForm({ step: null })}
        onEditStep={step => setStepForm({ step })}
        onDeleteStep={setDeletingStep}
        onMoveStep={moveStep}
      />
      <StepFormDialog open={Boolean(stepForm)} cadre={viewingCadre} step={stepForm?.step ?? null} onOpenChange={open => { if (!open) setStepForm(null); }} onSave={saveStep} />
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
