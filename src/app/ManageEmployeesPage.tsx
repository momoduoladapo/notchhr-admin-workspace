import { useState, type ReactNode } from "react";
import { BackButton } from "./components/BackButton";
import { ArrowLeft, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Input } from "./components/ui/input";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { C, type ViewMode } from "./tokens";

// Page frame shared by every Manage Employees page.
export function ManageEmployeesLayout({ backLabel, trail, title, description, onBack, viewMode = "desktop", navigationControl, horizontalNavigation, children }: {
  backLabel: string;
  trail?: string;
  title: string;
  description: string;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
  children: ReactNode;
}) {
  const isMobile = viewMode === "mobile";
  return (
    <div className="flex h-full min-h-0 flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" onClick={onBack}><ArrowLeft /> {backLabel}</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            {trail && <>
              <span className="truncate text-[10px] font-medium" style={{ color: C.tertiary400 }}>{trail}</span>
              <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            </>}
            <span className="truncate text-[13px] font-bold" style={{ color: C.tertiary800 }}>Manage Employees</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="mb-4">
            <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary800 }}>{title}</h1>
            <p className="mt-1 text-[11px]" style={{ color: C.tertiary400 }}>{description}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

const PAGE_SIZE = 30;

type AssignableEmployee<Id> = { id: Id; name: string; detail: string; lockedReason?: string };

// Assign employees to a department or branch.
export function EmployeeAssignmentPage<Id extends string | number>({ unitName, unitKind, employees, initialIds, saveLabel, onSave, onBack, ...layout }: {
  unitName: string;
  unitKind: string;
  employees: AssignableEmployee<Id>[];
  initialIds: Id[];
  saveLabel: string;
  onSave: (ids: Id[]) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Id[]>(initialIds);
  const query = search.trim().toLowerCase();
  const filtered = employees.filter(employee => `${employee.name} ${employee.detail}`.toLowerCase().includes(query));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const toggle = (id: Id) => setSelectedIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);

  return (
    <ManageEmployeesLayout backLabel={unitName} title="Manage Employees" description={`Choose employees assigned to ${unitName}.`} onBack={onBack} {...layout}>
      <section className="overflow-hidden rounded-2xl border border-border" style={{ background: C.white }}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <div className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>Employees</div>
            <p className="mt-0.5 text-[9px]" style={{ color: C.tertiary400 }}>{selectedIds.length} selected for this {unitKind}.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: C.tertiary400 }} />
            <Input value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Search employees by name, email or role" aria-label="Search employees" className="h-8 pl-9 text-xs" />
          </div>
        </div>
        <div className="grid min-h-48 content-start gap-1 p-2 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(employee => (
            <label key={employee.id} className={`flex min-w-0 items-center gap-3 rounded-lg px-2 py-2 ${employee.lockedReason ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-muted"}`}>
              <Checkbox checked={selectedIds.includes(employee.id)} disabled={Boolean(employee.lockedReason)} onCheckedChange={() => toggle(employee.id)} aria-label={`Select ${employee.name}`} />
              <EmployeeAvatar name={employee.name} className="size-8" />
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-[11px]" style={{ color: C.tertiary800 }}>{employee.name}</strong>
                <span className="block truncate text-[9px]" style={{ color: C.tertiary400 }}>{employee.lockedReason ?? employee.detail}</span>
              </span>
            </label>
          ))}
          {filtered.length === 0 && <div className="col-span-full py-10 text-center text-xs text-muted-foreground">No employees match your search.</div>}
        </div>
        {pages > 1 && (
          <nav className="flex items-center justify-between gap-2 border-t border-border px-4 py-2" aria-label="Employee pagination">
            <span className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>Page {safePage} of {pages}</span>
            <div className="flex items-center gap-1">
              <Button type="button" variant="soft" size="sm" className="h-7 text-[9px]" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}><ChevronLeft /> Previous</Button>
              <Button type="button" variant="soft" size="sm" className="h-7 text-[9px]" disabled={safePage >= pages} onClick={() => setPage(safePage + 1)}>Next <ChevronRight /></Button>
            </div>
          </nav>
        )}
        <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
          <Button type="button" variant="outline" size="sm" onClick={onBack}>Cancel</Button>
          <Button type="button" size="sm" onClick={() => onSave(selectedIds)}>{saveLabel}</Button>
        </div>
      </section>
    </ManageEmployeesLayout>
  );
}
