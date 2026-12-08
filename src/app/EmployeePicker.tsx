// One way to choose employees for a department, branch, business unit, division or team.
// Built for large organisations: search by name or Staff ID, narrow with filters, page through
// results, see who is already chosen, and remove people easily. Used inside forms (as a large
// dialog) and on the Manage Employees pages (inline), so every structure works the same way.
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, ChevronsUpDown, Search, UserPlus, X } from "lucide-react";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Input } from "./components/ui/input";
import { Switch } from "./components/ui/switch";
import { Label } from "./components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import { useEmployees } from "./employeeStore";
import { fullName, type Employee } from "./workforce";
import { C, S, type ViewMode } from "./tokens";

const PAGE_SIZE = 20;
const ALL = "all";

/** Extra line shown under an employee, e.g. "In Lagos Head Office · moves here when you save". */
export type PickerNote = (employee: Employee) => string | undefined;

const isActive = (employee: Employee) => employee.status === "Active Employee";
const uniqueSorted = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));

/** The picker itself: search, filters, paged list and the chosen people. Controlled. */
export function EmployeePicker({ selectedIds, onChange, unitKind, note, viewMode: previewMode = "desktop" }: {
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  unitKind: string;
  note?: PickerNote;
  viewMode?: ViewMode;
}) {
  const viewMode = useScreenViewMode(previewMode);
  const isMobile = viewMode === "mobile";
  const employees = useEmployees();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState(ALL);
  const [branch, setBranch] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const departments = useMemo(() => uniqueSorted(employees.map(employee => employee.department)), [employees]);
  const branches = useMemo(() => uniqueSorted(employees.map(employee => employee.branch)), [employees]);
  const byName = useMemo(() => [...employees].sort((a, b) => fullName(a).localeCompare(fullName(b))), [employees]);
  const filtered = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    return byName.filter(employee => {
      if (selectedOnly && !selected.has(employee.id)) return false;
      if (department !== ALL && employee.department !== department) return false;
      if (branch !== ALL && employee.branch !== branch) return false;
      if (status === "active" && !isActive(employee)) return false;
      if (status === "inactive" && isActive(employee)) return false;
      const haystack = `${fullName(employee)} ${employee.staffId} ${employee.email} ${employee.jobRole}`.toLowerCase();
      return terms.every(term => haystack.includes(term));
    });
  }, [byName, search, department, branch, status, selectedOnly, selected]);
  useEffect(() => { setPage(1); }, [search, department, branch, status, selectedOnly]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const first = filtered.length ? (safePage - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(filtered.length, safePage * PAGE_SIZE);
  const visibleSelected = visible.filter(employee => selected.has(employee.id)).length;
  const allVisible = visible.length > 0 && visibleSelected === visible.length;
  const chosen = byName.filter(employee => selected.has(employee.id));
  const filtersOn = search || department !== ALL || branch !== ALL || status !== ALL || selectedOnly;

  const toggle = (id: number) => onChange(selected.has(id) ? selectedIds.filter(item => item !== id) : [...selectedIds, id]);
  const togglePage = () => {
    const ids = visible.map(employee => employee.id);
    onChange(allVisible ? selectedIds.filter(id => !ids.includes(id)) : [...new Set([...selectedIds, ...ids])]);
  };
  const clearFilters = () => { setSearch(""); setDepartment(ALL); setBranch(ALL); setStatus(ALL); setSelectedOnly(false); };

  return (
    <div className={`grid min-h-0 gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-[minmax(0,1fr)_260px]"}`}>
      <div className="grid min-w-0 content-start gap-3">
        <div className="grid gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: C.tertiary400 }} />
            <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name or Staff ID" aria-label="Search employees by name or Staff ID" className="h-9 pl-9 pr-9 text-xs" />
            {search && <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 size-7 -translate-y-1/2" onClick={() => setSearch("")} aria-label="Clear search"><X className="size-3.5" /></Button>}
          </div>
          <div className={`grid gap-2 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger size="sm" className="w-full min-w-0 text-xs" aria-label="Filter by department"><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-72"><SelectItem value={ALL}>All departments</SelectItem>{departments.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={branch} onValueChange={setBranch}>
              <SelectTrigger size="sm" className="w-full min-w-0 text-xs" aria-label="Filter by branch"><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-72"><SelectItem value={ALL}>All branches</SelectItem>{branches.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger size="sm" className="w-full min-w-0 text-xs" aria-label="Filter by status"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value={ALL}>Active and inactive</SelectItem><SelectItem value="active">Active only</SelectItem><SelectItem value="inactive">Inactive only</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Switch id="picker-selected-only" checked={selectedOnly} onCheckedChange={setSelectedOnly} />
              <Label htmlFor="picker-selected-only" className="text-[11px] font-medium">Show chosen people only</Label>
            </div>
            {filtersOn && <Button type="button" variant="ghost" size="sm" className="h-7 text-[10px]" onClick={clearFilters}>Clear filters</Button>}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-border" style={{ background: C.white }}>
          <div className="flex items-center gap-3 border-b border-border px-3 py-2">
            <Checkbox checked={visibleSelected > 0 && !allVisible ? "indeterminate" : allVisible} onCheckedChange={togglePage} disabled={!visible.length} aria-label={allVisible ? "Unselect everyone on this page" : "Select everyone on this page"} />
            <span className="text-[10px] font-semibold" style={{ color: C.tertiary400 }}>{allVisible ? "Unselect this page" : "Select this page"}</span>
            <span className="ml-auto text-[10px]" style={{ color: C.tertiary400 }} aria-live="polite">{filtered.length ? `Showing ${first}–${last} of ${filtered.length}` : "No matches"}</span>
          </div>
          <ul className="grid gap-0.5 p-1" aria-label="Employees to choose from">
            {visible.map(employee => {
              const checked = selected.has(employee.id);
              const extra = note?.(employee);
              return (
                <li key={employee.id}>
                  <label className="flex min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-muted" style={checked ? { background: C.purple100 } : undefined}>
                    <Checkbox checked={checked} onCheckedChange={() => toggle(employee.id)} aria-label={`Choose ${fullName(employee)}`} />
                    <EmployeeAvatar name={fullName(employee)} className="size-8" />
                    <span className="min-w-0 flex-1">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <strong className="truncate text-[11px]" style={{ color: C.tertiary400 }}>{fullName(employee)}</strong>
                        <span className="shrink-0 text-[9px]" style={{ color: C.tertiary400 }}>{employee.staffId}</span>
                        {!isActive(employee) && <span className="shrink-0 rounded-full border border-border px-1.5 text-[8px] font-semibold" style={{ color: S.error }}>Inactive</span>}
                      </span>
                      <span className="block truncate text-[9px]" style={{ color: C.tertiary400 }}>{[employee.jobRole, employee.department, employee.branch].filter(Boolean).join(" · ")}</span>
                      {extra && <span className="block truncate text-[9px] font-medium" style={{ color: C.purple }}>{extra}</span>}
                    </span>
                  </label>
                </li>
              );
            })}
            {!visible.length && (
              <li className="px-4 py-10 text-center">
                <div className="text-[12px] font-semibold" style={{ color: C.tertiary400 }}>No one matches</div>
                <p className="mt-1 text-[10px]" style={{ color: C.tertiary400 }}>{filtersOn ? "Try another name or clear the filters." : "There are no employees to choose from yet."}</p>
              </li>
            )}
          </ul>
          {pages > 1 && (
            <nav className="flex items-center justify-between gap-2 border-t border-border px-3 py-2" aria-label="Employee pages">
              <span className="text-[10px] font-medium" style={{ color: C.tertiary400 }}>Page {safePage} of {pages}</span>
              <div className="flex gap-1">
                <Button type="button" variant="soft" size="sm" className="h-7 text-[10px]" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}><ChevronLeft /> Previous</Button>
                <Button type="button" variant="soft" size="sm" className="h-7 text-[10px]" disabled={safePage >= pages} onClick={() => setPage(safePage + 1)}>Next <ChevronRight /></Button>
              </div>
            </nav>
          )}
        </div>
      </div>

      <aside className="flex min-h-0 flex-col rounded-lg border border-border" style={{ background: C.white }} aria-label="Chosen people">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
          <div className="text-[12px] font-bold" style={{ color: C.tertiary400 }} aria-live="polite">{chosen.length} chosen</div>
          {chosen.length > 0 && <Button type="button" variant="ghost" size="sm" className="h-7 text-[10px]" onClick={() => onChange([])}>Remove all</Button>}
        </div>
        {chosen.length ? (
          <ul className={`grid content-start gap-1 overflow-y-auto p-2 ${isMobile ? "max-h-56" : "max-h-[420px]"}`}>
            {chosen.map(employee => (
              <li key={employee.id} className="flex min-w-0 items-center gap-2 rounded-md px-1.5 py-1 hover:bg-muted">
                <EmployeeAvatar name={fullName(employee)} className="size-6" />
                <span className="min-w-0 flex-1 truncate text-[10px] font-medium" style={{ color: C.tertiary400 }}>{fullName(employee)}</span>
                <Button type="button" variant="ghost" size="icon" className="size-6 shrink-0" onClick={() => toggle(employee.id)} aria-label={`Remove ${fullName(employee)}`}><X className="size-3" /></Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-3 text-[10px]" style={{ color: C.tertiary400 }}>Nobody chosen yet. Tick people on the left to add them to this {unitKind}.</p>
        )}
      </aside>
    </div>
  );
}

/** Members of every group of one kind keyed by employee id, for "moves from …" notes. */
export function membershipNote<T extends { id: string; name: string; employeeIds: string[] }>(records: T[], currentId: string | undefined): PickerNote {
  const elsewhere = new Map<string, string>();
  records.forEach(record => { if (record.id !== currentId) record.employeeIds.forEach(id => elsewhere.set(id, record.name)); });
  return employee => {
    const other = elsewhere.get(String(employee.id));
    return other ? `Now in ${other} · moves here when you save` : undefined;
  };
}

/**
 * Saves a group's members where each person may belong to only one group of this kind
 * (department, branch, business unit, division): anyone chosen is taken out of their old group.
 * Adds the group if it is new.
 */
export function assignExclusively<T extends { id: string; employeeIds: string[] }>(records: T[], record: T): T[] {
  const ids = new Set(record.employeeIds);
  const rest = records.filter(item => item.id !== record.id).map(item => item.employeeIds.some(id => ids.has(id)) ? { ...item, employeeIds: item.employeeIds.filter(id => !ids.has(id)) } : item);
  const exists = records.some(item => item.id === record.id);
  return exists ? records.map(item => item.id === record.id ? record : rest.find(other => other.id === item.id)!) : [record, ...rest];
}

/** The picker in a large dialog. Changes apply only when confirmed. */
export function EmployeePickerDialog({ open, onOpenChange, initialIds, onConfirm, unitKind, unitLabel, note, viewMode }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialIds: number[];
  onConfirm: (ids: number[]) => void;
  unitKind: string;
  unitLabel: string;
  note?: PickerNote;
  viewMode?: ViewMode;
}) {
  const [draft, setDraft] = useState<number[]>(initialIds);
  // Start from the saved selection each time the dialog opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) setDraft(initialIds); }, [open]);
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-5xl flex-col gap-0 overflow-hidden p-0 font-['Poppins'] sm:max-w-5xl">
          <DialogHeader className="border-b border-border px-5 py-4 pr-12">
            <DialogTitle className="text-base">Choose employees for {unitLabel}</DialogTitle>
            <DialogDescription className="text-xs">Search by name or Staff ID, or use the filters. Tick everyone who belongs to this {unitKind}.</DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <EmployeePicker selectedIds={draft} onChange={setDraft} unitKind={unitKind} note={note} viewMode={viewMode} />
          </div>
          <DialogFooter className="border-t border-border px-5 py-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="button" onClick={() => { onConfirm([...new Set(draft)]); onOpenChange(false); }}>Save {draft.length} {draft.length === 1 ? "person" : "people"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}

/** A form field button that opens the picker dialog. */
export function EmployeePickerField({ id, selectedIds, onConfirm, unitKind, unitLabel, note, viewMode }: {
  id?: string;
  selectedIds: number[];
  onConfirm: (ids: number[]) => void;
  unitKind: string;
  unitLabel: string;
  note?: PickerNote;
  viewMode?: ViewMode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button id={id} type="button" variant="outline" className="w-full min-w-0 justify-between font-normal" onClick={() => setOpen(true)}>
        <span className="flex min-w-0 items-center gap-2 truncate"><UserPlus className="size-4 shrink-0" />{selectedIds.length ? `${selectedIds.length} ${selectedIds.length === 1 ? "person" : "people"} chosen` : "Choose employees"}</span>
        <ChevronRight className="size-4 shrink-0" />
      </Button>
      <EmployeePickerDialog open={open} onOpenChange={setOpen} initialIds={selectedIds} onConfirm={onConfirm} unitKind={unitKind} unitLabel={unitLabel} note={note} viewMode={viewMode} />
    </>
  );
}

/**
 * Head of a structure: a searchable list of the structure's active members (the Head of Department rule).
 * Shows "Add employees first" until there is someone to choose.
 */
export function HeadPicker({ id, label, memberIds, value, onChange }: {
  id: string;
  label: string;
  memberIds: number[];
  value: number | null;
  onChange: (id: number | null) => void;
}) {
  const employees = useEmployees();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const members = useMemo(() => {
    const ids = new Set(memberIds);
    return employees.filter(employee => ids.has(employee.id) && isActive(employee)).sort((a, b) => fullName(a).localeCompare(fullName(b)));
  }, [employees, memberIds]);
  const current = members.find(employee => employee.id === value) ?? null;
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  const options = members.filter(employee => terms.every(term => `${fullName(employee)} ${employee.staffId} ${employee.jobRole}`.toLowerCase().includes(term)));
  const choose = (next: number | null) => { onChange(next); setOpen(false); setSearch(""); };
  return (
    <Popover open={open} onOpenChange={next => { setOpen(next); if (!next) setSearch(""); }}>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" role="combobox" aria-expanded={open} aria-label={label} disabled={!members.length} className="w-full min-w-0 justify-between font-normal">
          <span className="min-w-0 truncate">{current ? `${fullName(current)}${current.jobRole ? ` · ${current.jobRole}` : ""}` : members.length ? "Not assigned" : "Add employees first"}</span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={8} className="w-[var(--radix-popover-trigger-width)] max-w-[var(--radix-popover-content-available-width)] p-2 font-['Poppins']">
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: C.tertiary400 }} />
          <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name or Staff ID" aria-label={`Search for the ${label}`} className="h-8 pl-9 text-xs" autoFocus />
        </div>
        <ul className="grid max-h-[min(14rem,calc(var(--radix-popover-content-available-height)-4rem))] gap-0.5 overflow-y-auto" role="listbox" aria-label={label}>
          <li>
            <button type="button" role="option" aria-selected={value === null} onClick={() => choose(null)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11px] hover:bg-muted">
              <Check className={`size-3.5 ${value === null ? "opacity-100" : "opacity-0"}`} />Not assigned
            </button>
          </li>
          {options.map(employee => (
            <li key={employee.id}>
              <button type="button" role="option" aria-selected={employee.id === value} onClick={() => choose(employee.id)} className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted">
                <Check className={`size-3.5 shrink-0 ${employee.id === value ? "opacity-100" : "opacity-0"}`} />
                <EmployeeAvatar name={fullName(employee)} className="size-6" />
                {/* Names and roles wrap instead of being cut off, so the list stays as wide as its field. */}
                <span className="min-w-0">
                  <span className="block break-words text-[11px] font-medium" style={{ color: C.tertiary400 }}>{fullName(employee)}</span>
                  <span className="block break-words text-[9px]" style={{ color: C.tertiary400 }}>{[employee.staffId, employee.jobRole].filter(Boolean).join(" · ")}</span>
                </span>
              </button>
            </li>
          ))}
          {!options.length && <li className="px-2 py-4 text-center text-[10px]" style={{ color: C.tertiary400 }}>No one matches. Only active people in this group can lead it.</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
