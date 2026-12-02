import { useEffect, useMemo, useState, type FormEvent } from "react";
import { BackButton } from "./components/BackButton";
import {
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
import type { CadreRecord } from "./cadres";
import {
  StructureOverviewOverall,
  StructureOverviewStrength,
  StructureRecentCard,
  StructureRecentGrid,
  StructureRecentSection,
} from "./StructureOverviewSections";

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
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onSelect={() => onView(cadre)}><Eye /> View Cadre</DropdownMenuItem>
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
  const [level, setLevel] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName(cadre?.name ?? "");
      setLevel(cadre ? String(cadre.level) : "");
      setError("");
    }
  }, [open, cadre]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalizedName = name.trim().replace(/\s+/g, " ");
    if (!normalizedName) {
      setError("Cadre Name is required.");
      return;
    }
    if (!/^\d+$/.test(level) || Number(level) < 1 || !Number.isSafeInteger(Number(level))) {
      setError("Level must be a positive whole number.");
      return;
    }
    if (cadres.some(item => item.id !== cadre?.id && item.name.toLowerCase() === normalizedName.toLowerCase())) {
      setError("A cadre with this name already exists.");
      return;
    }

    const currentDate = new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date());
    onSave({
      id: cadre?.id ?? `cadre-${Date.now()}`,
      name: normalizedName,
      level: Number(level),
      numberOfSteps: cadre?.numberOfSteps ?? 0,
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
            {cadre ? "Update the cadre name and level." : "Enter the cadre name and level."}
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
                if (error) setError("");
              }}
              placeholder="Enter cadre name"
              maxLength={100}
              aria-invalid={Boolean(error)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cadre-level" className="text-xs">Level <span className="text-destructive">*</span></Label>
            <Input
              id="cadre-level"
              type="number"
              min={1}
              step={1}
              value={level}
              onChange={event => {
                setLevel(event.target.value);
                if (error) setError("");
              }}
              placeholder="Enter level"
              aria-invalid={Boolean(error)}
            />
          </div>
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{cadre ? "Save Changes" : "Add Cadre"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CadreViewDialog({
  cadre,
  onOpenChange,
}: {
  cadre: CadreRecord | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(cadre)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Cadre Details</DialogTitle>
          <DialogDescription className="text-xs">Review the selected cadre record.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 rounded-xl border border-border p-4 text-xs">
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Cadre Name</span><span className="font-semibold text-right">{cadre?.name}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Seniority</span><span className="font-medium">{cadre?.level}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Number of Steps</span><span className="font-medium">{cadre?.numberOfSteps}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Created At</span><span className="font-medium">{cadre?.createdAt}</span></div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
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
  const [viewingCadre, setViewingCadre] = useState<CadreRecord | null>(null);
  const [deletingCadre, setDeletingCadre] = useState<CadreRecord | null>(null);
  const isMobile = viewMode === "mobile";
  const overviewItems = cadres.map(cadre => ({ id: cadre.id, name: cadre.name, value: cadre.numberOfSteps }));
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return cadres;
    return cadres.filter(cadre =>
      cadre.name.toLowerCase().includes(query) || String(cadre.level).includes(query)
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
    const exists = cadres.some(item => item.id === cadre.id);
    onChange(exists
      ? cadres.map(item => item.id === cadre.id ? cadre : item)
      : [...cadres, cadre]);
  };
  const actions = {
    onView: setViewingCadre,
    onEdit: (cadre: CadreRecord) => {
      setEditingCadre(cadre);
      setFormOpen(true);
    },
    onDelete: setDeletingCadre,
  };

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
          }}><Plus /> Add Cadre</Button>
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
                  summary={`${cadre.numberOfSteps} steps`}
                  metadata={`Level ${cadre.level} · ${cadre.createdAt}`}
                  actions={<CadreActions cadre={cadre} {...actions} />}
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
                      <TableCell className="text-[10px] text-center">{cadre.numberOfSteps}</TableCell>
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
      <CadreViewDialog cadre={viewingCadre} onOpenChange={open => {
        if (!open) setViewingCadre(null);
      }} />
      <AlertDialog open={Boolean(deletingCadre)} onOpenChange={open => {
        if (!open) setDeletingCadre(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Cadre?</AlertDialogTitle>
            <AlertDialogDescription>Delete {deletingCadre?.name}? This action only removes the selected cadre record.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (deletingCadre) {
                onChange(cadres.filter(cadre => cadre.id !== deletingCadre.id));
                toast.success("Cadre deleted.");
                setDeletingCadre(null);
              }
            }}>Delete Cadre</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
