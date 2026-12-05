import { useEffect, useMemo, useRef, useState } from "react";
import { BackButton } from "./components/BackButton";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  Grid2X2,
  Home,
  List,
  Plus,
  Search,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Dialog,
} from "./components/ui/dialog";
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
import { C, type ViewMode } from "./tokens";
import { departmentEmployeeIds, type DepartmentRecord } from "./departments";
import { activeCount, useEmployeeChanges } from "./employeeStore";

function DepartmentAvatar({ department, size = "default" }: { department: DepartmentRecord; size?: "default" | "small" }) {
  return (
    <div
      className={`${size === "small" ? "size-9 text-[10px]" : "size-16 text-base"} rounded-full flex items-center justify-center font-semibold flex-shrink-0`}
      style={{ background: C.magenta100, color: C.magenta800, border: `1px solid ${C.magenta200}` }}
      aria-hidden="true"
    >
      {department.initials}
    </div>
  );
}

function formatCreatedAt(value: string | null) {
  if (!value) return "Unavailable";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

function DepartmentDetailsDialog({
  department,
  onOpenChange,
}: {
  department: DepartmentRecord | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(department)} onOpenChange={onOpenChange}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        {department && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3 text-left">
                <DepartmentAvatar department={department} />
                <div>
                  <DialogTitle className="text-base" style={{ color: C.tertiary400 }}>{department.name}</DialogTitle>
                  <DialogDescription className="text-xs mt-1">Frontend prototype department details</DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <div className="grid gap-2.5">
              {[
                { label: "Head of Department (HOD)", value: department.manager ?? "Not assigned", icon: UserRound },
                { label: "Active employees", value: String(activeCount(departmentEmployeeIds(department))), icon: Users },
                { label: "Date created", value: formatCreatedAt(department.createdAt), icon: CalendarDays },
              ].map(item => (
                <div key={item.label} className="rounded-xl border border-border p-3 flex items-center gap-3">
                  <div className="size-9 rounded-xl flex items-center justify-center" style={{ background: C.purple100 }}>
                    <item.icon className="size-4" style={{ color: C.purple }} />
                  </div>
                  <div>
                    <div className="text-[9px]" style={{ color: C.tertiary400 }}>{item.label}</div>
                    <div className="text-[11px] font-semibold mt-0.5" style={{ color: C.tertiary400 }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function AllDepartmentsPage({
  departments,
  onAddDepartment,
  onBack,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  departments: DepartmentRecord[];
  onAddDepartment: () => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  useEmployeeChanges();
  const [search, setSearch] = useState(() => sessionStorage.getItem("notchhr-department-search") ?? "");
  const [presentation, setPresentation] = useState<"grid" | "table">(() =>
    sessionStorage.getItem("notchhr-department-view") === "table" ? "table" : "grid"
  );
  const [pageSize, setPageSize] = useState(() => {
    const stored = Number(sessionStorage.getItem("notchhr-department-page-size"));
    return [6, 12, 20].includes(stored) ? stored : 20;
  });
  const [page, setPage] = useState(() => Math.max(1, Number(sessionStorage.getItem("notchhr-department-page")) || 1));
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentRecord | null>(null);
  const hasMountedFilters = useRef(false);
  const isMobile = viewMode === "mobile";

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? departments.filter(department => department.name.toLowerCase().includes(query)) : departments;
  }, [departments, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = filtered.length === 0 ? 0 : (safePage - 1) * pageSize;
  const pageDepartments = filtered.slice(start, start + pageSize);

  useEffect(() => {
    if (!hasMountedFilters.current) {
      hasMountedFilters.current = true;
      return;
    }
    setPage(1);
  }, [search, pageSize]);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  useEffect(() => sessionStorage.setItem("notchhr-department-search", search), [search]);
  useEffect(() => sessionStorage.setItem("notchhr-department-view", presentation), [presentation]);
  useEffect(() => sessionStorage.setItem("notchhr-department-page-size", String(pageSize)), [pageSize]);
  useEffect(() => sessionStorage.setItem("notchhr-department-page", String(page)), [page]);

  const gridColumns = isMobile
    ? "repeat(2, minmax(0, 1fr))"
    : viewMode === "tablet"
      ? "repeat(3, minmax(0, 1fr))"
      : "repeat(6, minmax(0, 1fr))";

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="icon" onClick={onBack} className="size-7 rounded-lg" aria-label="Return to Department overview">
              <Home className="size-3.5" />
            </Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <Button type="button" variant="ghost" size="sm" onClick={onBack} className="h-7 px-1.5 text-[10px] font-medium">Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <Button type="button" variant="ghost" size="sm" onClick={onBack} className="h-7 px-1.5 text-[10px] font-medium">Department Dashboard</Button>
            {!isMobile && (
              <>
                <ChevronRight size={9} style={{ color: C.tertiary200 }} />
                <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>All Departments</span>
              </>
            )}
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>All Departments</div>
            <p className="text-[11px] mt-1 leading-relaxed" style={{ color: C.tertiary400 }}>
              View and manage the departments currently recorded for your organisation.
            </p>
          </div>
          <Button type="button" size="sm" onClick={onAddDepartment} className="flex-shrink-0">
            <Plus /> Add Department
          </Button>
        </div>

        <section className="rounded-2xl border border-border p-3 mb-4" style={{ background: C.white }}>
          <div className={`grid gap-3 items-center ${isMobile ? "grid-cols-1" : "grid-cols-[auto_1fr_auto]"}`}>
            <div className="flex items-center gap-2">
              <Select value={String(pageSize)} onValueChange={value => setPageSize(Number(value))}>
                <SelectTrigger size="sm" className="w-20" aria-label="Departments per page">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[6, 12, 20].map(size => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
                </SelectContent>
              </Select>
              <span className="text-[10px] whitespace-nowrap" style={{ color: C.tertiary }}>
                Showing {filtered.length === 0 ? 0 : start + 1}–{Math.min(start + pageSize, filtered.length)} of {filtered.length} results
              </span>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
              <Input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search departments"
                aria-label="Search departments"
                className="h-9 pl-9 pr-9 text-xs"
              />
              {search && (
                <Button type="button" variant="ghost" size="icon" onClick={() => setSearch("")} className="absolute right-1 top-1/2 -translate-y-1/2 size-7" aria-label="Clear department search">
                  <X className="size-3.5" />
                </Button>
              )}
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-border p-1" role="group" aria-label="Department view mode">
              <Button
                type="button"
                size="sm"
                variant={presentation === "grid" ? "default" : "ghost"}
                onClick={() => setPresentation("grid")}
                aria-pressed={presentation === "grid"}
                className="h-7 text-[10px]"
              >
                <Grid2X2 /> Grid
              </Button>
              <Button
                type="button"
                size="sm"
                variant={presentation === "table" ? "default" : "ghost"}
                onClick={() => setPresentation("table")}
                aria-pressed={presentation === "table"}
                className="h-7 text-[10px]"
              >
                <List /> Table
              </Button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border overflow-hidden" style={{ background: C.white }}>
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border">
            <div>
              <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>Departments</div>
              <p className="text-[9px] mt-0.5" style={{ color: C.tertiary400 }}>{filtered.length} department{filtered.length === 1 ? "" : "s"} found</p>
            </div>
            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" className="size-7" disabled={safePage <= 1} onClick={() => setPage(current => Math.max(1, current - 1))} aria-label="Previous department page">
                <ChevronLeft />
              </Button>
              <span className="text-[10px] font-semibold min-w-12 text-center" style={{ color: C.tertiary }}>{safePage} of {totalPages}</span>
              <Button type="button" variant="ghost" size="icon" className="size-7" disabled={safePage >= totalPages} onClick={() => setPage(current => Math.min(totalPages, current + 1))} aria-label="Next department page">
                <ChevronRight />
              </Button>
            </div>
          </div>

          {pageDepartments.length === 0 ? (
            <div className="py-12 px-4 flex flex-col items-center text-center">
              <div className="size-12 rounded-2xl flex items-center justify-center mb-3" style={{ background: C.purple100 }}>
                <Search className="size-5" style={{ color: C.purple }} />
              </div>
              <div className="text-[12px] font-semibold" style={{ color: C.tertiary400 }}>No departments found</div>
              <p className="text-[10px] mt-1 mb-3 max-w-sm" style={{ color: C.tertiary400 }}>
                {search ? `No department names match “${search}”. Try a different search.` : "No departments have been added yet."}
              </p>
              {search ? (
                <Button type="button" variant="outline" size="sm" onClick={() => setSearch("")}>Clear search</Button>
              ) : (
                <Button type="button" size="sm" onClick={onAddDepartment}><Plus /> Add Department</Button>
              )}
            </div>
          ) : presentation === "grid" ? (
            <div className="grid gap-3 p-4" style={{ gridTemplateColumns: gridColumns }}>
              {pageDepartments.map(department => (
                <div key={department.id} className="rounded-xl border border-border p-4 flex flex-col items-center text-center transition-colors hover:bg-muted/50">
                  <DepartmentAvatar department={department} />
                  <div className="text-[11px] font-semibold mt-2.5 line-clamp-2" style={{ color: C.tertiary400 }}>{department.name}</div>
                  <div className="w-full mt-3 pt-3 border-t border-border grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-[8px] uppercase tracking-wide" style={{ color: C.tertiary400 }}>Employees</div>
                      <div className="text-[9px] font-medium mt-0.5" style={{ color: C.tertiary }}>
                        {activeCount(departmentEmployeeIds(department))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[8px] uppercase tracking-wide" style={{ color: C.tertiary400 }}>Head of Department (HOD)</div>
                      <div className="text-[9px] font-medium mt-0.5 truncate" style={{ color: C.tertiary }} title={department.manager ?? "Unavailable"}>
                        {department.manager ?? "Unavailable"}
                      </div>
                    </div>
                  </div>
                  <Button type="button" variant="ghost" size="sm" className="h-7 mt-3 text-[9px]" onClick={() => setSelectedDepartment(department)}>
                    <Eye /> View details
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4 text-[10px]">Department</TableHead>
                  <TableHead className="text-[10px]">Head of Department (HOD)</TableHead>
                  <TableHead className="text-[10px] text-center">Employees</TableHead>
                  <TableHead className="px-4 text-[10px]">Date Created</TableHead>
                  <TableHead className="px-4 text-[10px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageDepartments.map(department => (
                  <TableRow key={department.id}>
                    <TableCell className="px-4">
                      <div className="flex items-center gap-2.5">
                        <DepartmentAvatar department={department} size="small" />
                        <span className="text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{department.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[10px]" style={{ color: C.tertiary }}>{department.manager ?? "Unavailable"}</TableCell>
                    <TableCell className="text-[10px] text-center" style={{ color: C.tertiary }}>{activeCount(departmentEmployeeIds(department))}</TableCell>
                    <TableCell className="px-4 text-[10px]" style={{ color: C.tertiary }}>{formatCreatedAt(department.createdAt)}</TableCell>
                    <TableCell className="px-4 text-right">
                      <Button type="button" variant="ghost" size="sm" className="h-7 text-[9px]" onClick={() => setSelectedDepartment(department)}>
                        <Eye /> Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className={`flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-3 px-4 py-3 border-t border-border`}>
            <span className="text-[9px]" style={{ color: C.tertiary400 }}>
              Total departments: {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <Button type="button" variant="outline" size="sm" disabled={safePage <= 1} onClick={() => setPage(current => Math.max(1, current - 1))}>
                <ChevronLeft /> Previous
              </Button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(pageNumber => (
                <Button
                  key={pageNumber}
                  type="button"
                  size="icon"
                  variant={pageNumber === safePage ? "default" : "ghost"}
                  className="size-8"
                  onClick={() => setPage(pageNumber)}
                  aria-label={`Go to department page ${pageNumber}`}
                  aria-current={pageNumber === safePage ? "page" : undefined}
                >
                  {pageNumber}
                </Button>
              ))}
              <Button type="button" variant="outline" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(current => Math.min(totalPages, current + 1))}>
                Next <ChevronRight />
              </Button>
            </div>
          </div>
        </section>
      </div>

      <DepartmentDetailsDialog
        department={selectedDepartment}
        onOpenChange={open => {
          if (!open) setSelectedDepartment(null);
        }}
      />
    </div>
  );
}
