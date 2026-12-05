import { useEffect, useState, type FormEvent } from "react";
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
import type { BranchEmployee } from "./branches";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import type { TeamRecord } from "./teams";
import { C, type ViewMode } from "./tokens";
import {
  StructureOverviewOverall,
  StructureOverviewStrength,
  StructureRecentCard,
  StructureRecentGrid,
  StructureRecentSection,
} from "./StructureOverviewSections";
import { activeCount, useEmployees } from "./employeeStore";
import { fullName } from "./workforce";

/** Searches the whole Employee Directory (all eligible employees, not only those shown first) by name, email, Staff ID, job role or department. */
function EmployeeMultiSelect({
  selectedIds,
  onChange,
  teams = [],
  currentTeamId,
}: {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  teams?: TeamRecord[];
  currentTeamId?: string;
}) {
  const [search, setSearch] = useState("");
  const directory = useEmployees();
  const teamOf = new Map<string, string[]>();
  teams.forEach(team => {
    if (team.id === currentTeamId) return;
    team.employeeIds.forEach(id => teamOf.set(id, [...(teamOf.get(id) ?? []), team.name]));
  });
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = directory.filter(employee => {
    const haystack = [fullName(employee), employee.email, employee.staffId, employee.jobRole, employee.department].join(" ").toLowerCase();
    return terms.every(term => haystack.includes(term));
  }).map(employee => ({ id: String(employee.id), name: fullName(employee), email: employee.email, staffId: employee.staffId, jobRole: employee.jobRole, department: employee.department, active: employee.status === "Active Employee" }));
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
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name, email, Staff ID, job role or department" aria-label="Search employees" className="h-8 pl-9 text-xs" />
        </div>
        <div className="px-1 pb-1 text-[9px]" style={{ color: C.tertiary400 }} aria-live="polite">
          {search ? `${filtered.length} of ${directory.length} employees match` : `${directory.length} employees in the directory`}
        </div>
        <div className="max-h-64 overflow-y-auto grid gap-1">
          {filtered.map(employee => {
            const otherTeams = teamOf.get(employee.id);
            return (
              <Label key={employee.id} className="rounded-lg px-2 py-2 cursor-pointer hover:bg-muted">
                <Checkbox checked={selectedIds.includes(employee.id)} onCheckedChange={() => toggle(employee.id)} />
                <EmployeeAvatar name={employee.name} className="size-8" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[11px] font-semibold truncate" style={{ color: C.tertiary400 }}>{employee.name}</span>
                    {!employee.active && <span className="shrink-0 rounded-full border border-border px-1.5 text-[8px] font-medium" style={{ color: C.tertiary400 }}>Inactive</span>}
                  </div>
                  <div className="text-[9px] font-normal truncate" style={{ color: C.tertiary400 }}>{[employee.staffId, employee.jobRole, employee.department].filter(Boolean).join(" · ")}</div>
                  {otherTeams && <div className="text-[9px] font-normal truncate" style={{ color: C.tertiary400 }}>Currently in {otherTeams.join(", ")}</div>}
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

function SelectedEmployeeChips({
  employeeIds,
  onChange,
}: {
  employeeIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const directory = useEmployees();
  const selectedEmployees = directory.filter(employee => employeeIds.includes(String(employee.id))).map(employee => ({ id: String(employee.id), firstName: employee.firstName, lastName: employee.lastName }));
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

function TeamFormDialog({
  open,
  team,
  teams,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  team: TeamRecord | null;
  teams: TeamRecord[];
  onOpenChange: (open: boolean) => void;
  onSave: (team: TeamRecord) => void;
}) {
  const [name, setName] = useState("");
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName(team?.name ?? "");
      setEmployeeIds(team?.employeeIds ?? []);
      setError("");
    }
  }, [open, team]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalizedName = name.trim().replace(/\s+/g, " ");
    if (!normalizedName) {
      setError("Team Name is required.");
      return;
    }
    if (teams.some(item => item.id !== team?.id && item.name.toLowerCase() === normalizedName.toLowerCase())) {
      setError("A team with this name already exists.");
      return;
    }
    const currentDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date());
    onSave({
      id: team?.id ?? `team-${Date.now()}`,
      name: normalizedName,
      employeeIds: [...new Set(employeeIds)],
      dateAdded: team?.dateAdded ?? currentDate,
    });
    onOpenChange(false);
    toast.success(team ? "Team updated successfully." : "Team added successfully.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">{team ? "Edit Team" : "Add Team"}</DialogTitle>
          <DialogDescription className="text-xs">Enter the team name and assign employees from the Employee Directory.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="team-name" className="text-xs">Team Name <span className="text-destructive">*</span></Label>
            <Input
              id="team-name"
              value={name}
              onChange={event => {
                setName(event.target.value);
                if (error) setError("");
              }}
              placeholder="Enter team name"
              maxLength={100}
              aria-invalid={Boolean(error)}
            />
          </div>
          <div className="grid gap-2">
            <Label className="text-xs">Add Employee(s)</Label>
            <EmployeeMultiSelect selectedIds={employeeIds} onChange={setEmployeeIds} teams={teams} currentTeamId={team?.id} />
            <SelectedEmployeeChips employeeIds={employeeIds} onChange={setEmployeeIds} />
          </div>
          {error &&<p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{team ? "Save Changes" : "Add Team"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddEmployeesDialog({
  team,
  teams,
  onOpenChange,
  onSave,
}: {
  team: TeamRecord | null;
  teams: TeamRecord[];
  onOpenChange: (open: boolean) => void;
  onSave: (ids: string[]) => void;
}) {
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  useEffect(() => setEmployeeIds(team?.employeeIds ?? []), [team]);
  return (
    <Dialog open={Boolean(team)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Add Employee</DialogTitle>
          <DialogDescription className="text-xs">Select employees to assign to {team?.name}.</DialogDescription>
        </DialogHeader>
        {team && (
          <div className="grid gap-3">
            <EmployeeMultiSelect selectedIds={employeeIds} onChange={setEmployeeIds} teams={teams} currentTeamId={team.id} />
            <SelectedEmployeeChips employeeIds={employeeIds} onChange={setEmployeeIds} />
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" onClick={() => {
            onSave([...new Set(employeeIds)]);
            onOpenChange(false);
            toast.success("Team employees updated.");
          }}>Save Employees</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TeamActions({
  team,
  onView,
  onEdit,
  onDelete,
  onAddEmployee,
}: {
  team: TeamRecord;
  onView: (team: TeamRecord) => void;
  onEdit: (team: TeamRecord) => void;
  onDelete: (team: TeamRecord) => void;
  onAddEmployee: (team: TeamRecord) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="soft" size="icon" className="size-8" aria-label={`Actions for ${team.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => onView(team)}><Eye /> View Team</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onEdit(team)}><Edit3 /> Edit Team</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(team)}><Trash2 /> Delete Team</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAddEmployee(team)}><UserPlus /> Add Employee</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TeamPage({
  teams,
  onChange,
  onViewTeam,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  teams: TeamRecord[];
  onChange: (teams: TeamRecord[]) => void;
  onViewTeam: (teamId: string) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const [presentation, setPresentation] = useState<"grid" | "list">(() => sessionStorage.getItem("notchhr-team-view") === "list" ? "list" : "grid");
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamRecord | null>(null);
  const [deletingTeam, setDeletingTeam] = useState<TeamRecord | null>(null);
  const [assigningTeam, setAssigningTeam] = useState<TeamRecord | null>(null);
  const isMobile = viewMode === "mobile";
  const overviewItems = teams.map(team => ({ id: team.id, name: team.name, value: activeCount(team.employeeIds) }));
  const filteredTeams = teams.filter(team => team.name.toLowerCase().includes(search.toLowerCase()));
  const totalPages = Math.max(1, Math.ceil(filteredTeams.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageTeams = filteredTeams.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  useEffect(() => setPage(1), [search]);

  const changeView = (view: "grid" | "list") => {
    setPresentation(view);
    sessionStorage.setItem("notchhr-team-view", view);
  };
  const saveTeam = (team: TeamRecord) => {
    const exists = teams.some(item => item.id === team.id);
    onChange(exists ? teams.map(item => item.id === team.id ? team : item) : [team, ...teams]);
  };
  const actions = {
    onView: (team: TeamRecord) => onViewTeam(team.id),
    onEdit: (team: TeamRecord) => {
      setEditingTeam(team);
      setFormOpen(true);
    },
    onDelete: setDeletingTeam,
    onAddEmployee: setAssigningTeam,
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>Setup Teams</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>Setup Teams</div>
            <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>Review team coverage, recent additions, and workforce distribution.</p>
          </div>
          <Button type="button" size="sm" onClick={() => {
            setEditingTeam(null);
            setFormOpen(true);
          }}><Plus /> Add Team</Button>
        </div>

        <StructureOverviewOverall items={overviewItems} itemLabel="Teams" valueLabel="Employees" viewMode={viewMode} />

        <StructureRecentSection
          title="Recently Created Teams"
          description="The latest teams added to your organisation."
          viewMode={viewMode}
          controls={(
            <div className={`flex ${isMobile ? "flex-col" : "items-center"} gap-2`}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
              <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search teams" className="h-8 pl-9 pr-8 text-xs w-full sm:w-56" />
              {search && <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 size-6" onClick={() => setSearch("")} aria-label="Clear team search"><X className="size-3" /></Button>}
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label="Recently created teams view">
              <Button type="button" size="icon" variant={presentation === "grid" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("grid")} aria-label="Grid View" aria-pressed={presentation === "grid"}><Grid2X2 /></Button>
              <Button type="button" size="icon" variant={presentation === "list" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("list")} aria-label="List View" aria-pressed={presentation === "list"}><List /></Button>
            </div>
          </div>
          )}
        >
          {filteredTeams.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <div className="size-12 rounded-2xl mx-auto flex items-center justify-center" style={{ background: C.purple100 }}>
                <Users className="size-5" style={{ color: C.purple }} />
              </div>
              <div className="text-[12px] font-semibold mt-3">{search ? "No teams found" : "No teams configured"}</div>
              <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>{search ? "Try a different team name." : "Add a team to start organising employees."}</p>
            </div>
          ) : presentation === "grid" ? (
            <StructureRecentGrid viewMode={viewMode}>
              {pageTeams.map(team => (
                <StructureRecentCard
                  key={team.id}
                  name={team.name}
                  summary={`${activeCount(team.employeeIds)} active employees`}
                  metadata={`Added ${team.dateAdded}`}
                  actions={<TeamActions team={team} {...actions} />}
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
                {pageTeams.map((team, index) => (
                  <TableRow key={team.id}>
                    <TableCell className="px-4 text-[10px]">{(safePage - 1) * pageSize + index + 1}</TableCell>
                    <TableCell className="text-[11px] font-semibold">{team.name}</TableCell>
                    <TableCell className="text-[10px] text-center">{activeCount(team.employeeIds)}</TableCell>
                    <TableCell className="text-[10px]">{team.dateAdded}</TableCell>
                    <TableCell className="px-4 text-right"><TeamActions team={team} {...actions} /></TableCell>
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
        <StructureOverviewStrength items={overviewItems} title="Team Strength" description="Available employee distribution by team." valueLabel="Employees" viewMode={viewMode} />
      </div>

      <TeamFormDialog open={formOpen} team={editingTeam} teams={teams} onOpenChange={setFormOpen} onSave={saveTeam} />
      <AddEmployeesDialog
        team={assigningTeam}
        teams={teams}
        onOpenChange={open => {
          if (!open) setAssigningTeam(null);
        }}
        onSave={employeeIds => {
          if (assigningTeam) saveTeam({ ...assigningTeam, employeeIds });
        }}
      />
      <AlertDialog open={Boolean(deletingTeam)} onOpenChange={open => {
        if (!open) setDeletingTeam(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team?</AlertDialogTitle>
            <AlertDialogDescription>Delete {deletingTeam?.name}? Employees will remain in the organisation and Employee Directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (deletingTeam) {
                onChange(teams.filter(item => item.id !== deletingTeam.id));
                toast.success("Team deleted.");
                setDeletingTeam(null);
              }
            }}>Delete Team</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function TransferDialog({
  employee,
  currentTeam,
  teams,
  onOpenChange,
  onTransfer,
}: {
  employee: BranchEmployee | null;
  currentTeam: TeamRecord;
  teams: TeamRecord[];
  onOpenChange: (open: boolean) => void;
  onTransfer: (destinationId: string) => void;
}) {
  const [destinationId, setDestinationId] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    setDestinationId("");
    setSearch("");
  }, [employee]);
  const destinations = teams.filter(team =>
    team.id !== currentTeam.id
    && team.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <Dialog open={Boolean(employee)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Transfer Employee</DialogTitle>
          <DialogDescription className="text-xs">Transfer {employee?.firstName} {employee?.lastName} from {currentTeam.name}.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label className="text-xs">Destination Team</Label>
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search destination teams" />
          <div className="max-h-44 overflow-y-auto rounded-lg border border-border p-1">
            {destinations.map(team => {
              const alreadyAssigned = employee ? team.employeeIds.includes(employee.id) : false;
              return (
                <Button
                  key={team.id}
                  type="button"
                  variant={destinationId === team.id ? "secondary" : "ghost"}
                  className="w-full justify-between text-xs"
                  disabled={alreadyAssigned}
                  onClick={() => setDestinationId(team.id)}
                >
                  <span>{team.name}</span>
                  {alreadyAssigned && <span className="text-[9px] text-muted-foreground">Already assigned</span>}
                </Button>
              );
            })}
            {destinations.length === 0 && <div className="py-6 text-center text-xs text-muted-foreground">No destination teams found.</div>}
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

export function TeamDetailsPage({
  teamId,
  teams,
  onChange,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
  onViewEmployee,
}: {
  teamId: string;
  teams: TeamRecord[];
  onChange: (teams: TeamRecord[]) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
}) {
  const team = teams.find(item => item.id === teamId);
  const [search, setSearch] = useState("");
  const [addingEmployees, setAddingEmployees] = useState(false);
  const [removingEmployee, setRemovingEmployee] = useState<BranchEmployee | null>(null);
  const [transferringEmployee, setTransferringEmployee] = useState<BranchEmployee | null>(null);
  const directory = useEmployees();
  const isMobile = viewMode === "mobile";

  if (!team) {
    return (
      <div className="h-full flex items-center justify-center font-['Poppins']">
        <div className="text-center">
          <div className="text-sm font-semibold">Team not found</div>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onBack}>Back to All Teams</Button>
        </div>
      </div>
    );
  }

  // Current employees only (exited employees are not team members), with their latest details and status.
  const employees = team.employeeIds
    .map(id => directory.find(employee => String(employee.id) === id))
    .filter((employee): employee is NonNullable<typeof employee> => Boolean(employee))
    .map(employee => ({ id: String(employee.id), firstName: employee.firstName, lastName: employee.lastName, email: employee.email, jobRole: employee.jobRole, active: employee.status === "Active Employee" }));
  const filtered = employees.filter(employee => {
    const query = search.toLowerCase();
    return `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(query)
      || employee.email.toLowerCase().includes(query)
      || employee.jobRole.toLowerCase().includes(query);
  });
  const updateTeamEmployees = (employeeIds: string[]) => {
    onChange(teams.map(item => item.id === team.id ? { ...item, employeeIds: [...new Set(employeeIds)] } : item));
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Button type="button" variant="ghost" size="sm" onClick={onBack}><ArrowLeft /> All Teams</Button>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>{team.name}</div>
            <div className="flex items-center gap-3 mt-1 text-[10px]" style={{ color: C.tertiary400 }}>
              <span className="flex items-center gap-1"><Users className="size-3" /> {activeCount(employees.map(employee => employee.id))} active employees{employees.length > activeCount(employees.map(employee => employee.id)) ? ` · ${employees.length - activeCount(employees.map(employee => employee.id))} inactive` : ""}</span>
              <span className="flex items-center gap-1"><CalendarDays className="size-3" /> Added {team.dateAdded}</span>
            </div>
          </div>
          <Button type="button" size="sm" onClick={() => setAddingEmployees(true)}><UserPlus /> Add Employee</Button>
        </div>

        <section className="rounded-2xl border border-border overflow-hidden" style={{ background: C.white }}>
          <div className={`flex ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-3 px-4 py-3 border-b border-border`}>
            <div>
              <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>Employee List</div>
              <p className="text-[9px] mt-0.5" style={{ color: C.tertiary400 }}>{employees.length} employee{employees.length === 1 ? "" : "s"} assigned to this team.</p>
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
              <p className="text-[10px] mt-1" style={{ color: C.tertiary400 }}>{search ? "Try a different search." : "Use Add Employee to assign employees to this team."}</p>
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
                  <TableHead className="text-[10px]">Status</TableHead>
                  <TableHead className="w-16 px-4 text-[10px] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((employee, index) => (
                  <TableRow key={employee.id} tabIndex={0} role="link" onClick={() => onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, department: team.name })} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onViewEmployee?.({ name: `${employee.firstName} ${employee.lastName}`, email: employee.email, jobRole: employee.jobRole, department: team.name }); } }} className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                    <TableCell className="px-4 text-[10px]">{index + 1}</TableCell>
                    <TableCell className="text-[10px] font-semibold">{employee.firstName}</TableCell>
                    <TableCell className="text-[10px]">{employee.lastName}</TableCell>
                    <TableCell className="text-[10px] max-w-72 truncate" title={employee.email}>{employee.email}</TableCell>
                    <TableCell className="text-[10px]">{employee.jobRole}</TableCell>
                    <TableCell className="text-[10px]">{employee.active ? "Active" : <span className="rounded-full border border-border px-1.5 py-0.5 text-[9px] font-medium" title="Temporarily inactive: stays in the team but is not counted in its active headcount">Inactive</span>}</TableCell>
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
        team={addingEmployees ? team : null}
        teams={teams}
        onOpenChange={setAddingEmployees}
        onSave={updateTeamEmployees}
      />
      <AlertDialog open={Boolean(removingEmployee)} onOpenChange={open => {
        if (!open) setRemovingEmployee(null);
      }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Employee?</AlertDialogTitle>
            <AlertDialogDescription>Remove {removingEmployee?.firstName} {removingEmployee?.lastName} from {team.name}? The employee will remain in the Employee Directory.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (removingEmployee) {
                updateTeamEmployees(team.employeeIds.filter(id => id !== removingEmployee.id));
                toast.success("Employee removed from team.");
                setRemovingEmployee(null);
              }
            }}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <TransferDialog
        employee={transferringEmployee}
        currentTeam={team}
        teams={teams}
        onOpenChange={open => {
          if (!open) setTransferringEmployee(null);
        }}
        onTransfer={destinationId => {
          if (!transferringEmployee || destinationId === team.id) return;
          onChange(teams.map(item => {
            if (item.id === team.id) return { ...item, employeeIds: item.employeeIds.filter(id => id !== transferringEmployee.id) };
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
