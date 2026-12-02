import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Eye, List, Moon, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { TableCell, TableRow } from "../components/ui/table";
import { toast } from "../lib/toast";
import { C, type ViewMode } from "../tokens";
import {
  ATTENDANCE_TODAY, MONTHS, WEEKDAYS, daysInMonth, formatDay, formatHours, formatTime, formatWeekday, isOvernight, isoDay,
  nextShift, pad, todayParts, useAttendance, workedHours, type AttendanceRecord,
} from "./attendanceData";
import { DataTable, PageFrame, SearchBox, StatusPill, Surface, TEXT, TabBar, TablePagination, cellText, usePagination } from "./attendanceUi";
import { AssignShiftDialog, shiftTimes } from "./shiftDialogs";

export type AttendanceListTab = "attendance" | "rate" | "calendar";
const ALL = "__all__";

function RowActions({ label, items }: { label: string; items: Array<{ label: string; icon: React.ElementType; onSelect: () => void; destructive?: boolean }> }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="soft" size="icon" className="size-8" aria-label={label}><MoreHorizontal /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 font-['Poppins']">
        {items.map(item => (
          <DropdownMenuItem key={item.label} variant={item.destructive ? "destructive" : "default"} onSelect={item.onSelect} className="text-xs"><item.icon /> {item.label}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
export { RowActions };

// ─── Attendance tab ──────────────────────────────────────────────────────────
function AttendanceTab({ viewMode }: { viewMode: ViewMode }) {
  const { state } = useAttendance();
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [device, setDevice] = useState(ALL);
  const [viewing, setViewing] = useState<AttendanceRecord | null>(null);
  const employee = (id: string) => state.roster.find(item => item.id === id);
  const deviceName = (id: string | null) => (id && state.devices.find(item => item.id === id)?.name) || "—";

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return state.records
      .filter(record => !date || record.date === date)
      .filter(record => device === ALL || record.deviceId === device)
      .filter(record => {
        if (!query) return true;
        const person = employee(record.employeeId);
        return [person?.name, person?.department, person?.branch, person?.team, deviceName(record.deviceId)].some(value => value?.toLowerCase().includes(query));
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.timeIn.localeCompare(a.timeIn));
  }, [state.records, state.devices, state.roster, search, date, device]); // eslint-disable-line react-hooks/exhaustive-deps
  const filtered = Boolean(search.trim() || date || device !== ALL);
  const pagination = usePagination(rows);

  return (
    <>
      <div className={`mb-3 flex flex-wrap ${viewMode === "mobile" ? "flex-col items-stretch" : "items-center justify-between"} gap-2`}>
        <SearchBox value={search} onChange={setSearch} placeholder="Search attendance" viewMode={viewMode} />
        <div className="flex flex-wrap items-center gap-2">
          <Input type="date" value={date} onChange={event => setDate(event.target.value)} className="h-8 w-40 text-xs" aria-label="Filter by date" />
          <Select value={device} onValueChange={setDevice}>
            <SelectTrigger size="sm" className="w-40 text-xs" aria-label="Filter by device"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="text-xs">All Devices</SelectItem>
              {state.devices.map(item => <SelectItem key={item.id} value={item.id} className="text-xs">{item.name}</SelectItem>)}
            </SelectContent>
          </Select>
          {filtered && <Button type="button" variant="ghost" size="sm" className="text-xs" onClick={() => { setSearch(""); setDate(""); setDevice(ALL); }}>Clear</Button>}
        </div>
      </div>
      <DataTable
        headers={["#", "Date", "Name", "Department", "Branch", "Team", "Time In", "Time Out", "Total Time Worked", "Device", "Action"]}
        minWidth={1080}
        rowCount={rows.length}
        emptyMessage={filtered && state.records.length ? "No attendance records match your filters" : "No attendance records found"}
        emptyDetail={state.records.length ? undefined : "Records appear here when employees clock in and out."}
      >
        {pagination.pageRows.map((record, index) => {
          const person = employee(record.employeeId);
          return (
            <TableRow key={record.id}>
              <TableCell className="px-4 text-[10px]">{pagination.offset + index + 1}</TableCell>
              <TableCell {...cellText()}>{formatDay(record.date)}</TableCell>
              <TableCell {...cellText(true)}>{person?.name ?? "Unknown employee"}</TableCell>
              <TableCell {...cellText()}>{person?.department}</TableCell>
              <TableCell {...cellText()}>{person?.branch}</TableCell>
              <TableCell {...cellText()}>{person?.team}</TableCell>
              <TableCell {...cellText()}>{formatTime(record.timeIn)}</TableCell>
              <TableCell {...cellText()}>{record.timeOut ? formatTime(record.timeOut) : "—"}</TableCell>
              <TableCell {...cellText()}>{record.timeOut ? formatHours(workedHours(record)) : "—"}</TableCell>
              <TableCell {...cellText()}>{deviceName(record.deviceId)}</TableCell>
              <TableCell className="px-4 text-right"><RowActions label={`Actions for ${person?.name ?? "record"}`} items={[{ label: "View Record", icon: Eye, onSelect: () => setViewing(record) }]} /></TableCell>
            </TableRow>
          );
        })}
      </DataTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
      <Dialog open={Boolean(viewing)} onOpenChange={open => { if (!open) setViewing(null); }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Attendance Record</DialogTitle>
            <DialogDescription className="text-xs">{viewing && formatDay(viewing.date)}</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="grid gap-2 rounded-xl border border-border p-4 text-xs" style={{ color: TEXT }}>
              {[
                ["Name", employee(viewing.employeeId)?.name ?? "Unknown employee"],
                ["Time In", formatTime(viewing.timeIn)],
                ["Time Out", viewing.timeOut ? formatTime(viewing.timeOut) : "—"],
                ["Total Time Worked", viewing.timeOut ? formatHours(workedHours(viewing)) : "—"],
                ["Device", deviceName(viewing.deviceId)],
              ].map(([label, value]) => <div key={label} className="flex justify-between gap-4"><span>{label}</span><span className="font-semibold">{value}</span></div>)}
            </div>
          )}
          <DialogFooter><Button type="button" variant="outline" onClick={() => setViewing(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── Employee Attendance Rate tab ────────────────────────────────────────────
function AttendanceRateTab({ onAssign, onViewCalendar, viewMode }: { onAssign: (employeeId: string) => void; onViewCalendar: (date: string) => void; viewMode: ViewMode }) {
  const { state } = useAttendance();
  const pagination = usePagination(state.roster);
  return (
    <>
      <DataTable
        headers={["#", "Employee Name", "Department", "Job Role", "Shift Template", "Availability", "Next Shift", "Action"]}
        minWidth={980}
        rowCount={state.roster.length}
        emptyMessage="No employees found"
      >
        {pagination.pageRows.map((employee, index) => {
          const next = nextShift(state, employee.id);
          const available = employee.availability === "Available";
          return (
            <TableRow key={employee.id}>
              <TableCell className="px-4 text-[10px]">{pagination.offset + index + 1}</TableCell>
              <TableCell {...cellText(true)}>{employee.name}</TableCell>
              <TableCell {...cellText()}>{employee.department}</TableCell>
              <TableCell {...cellText()}>{employee.jobRole}</TableCell>
              <TableCell {...cellText()}>{next ? next.template.name : "No Shift Template"}</TableCell>
              <TableCell>
                <StatusPill tone={available ? "success" : "error"}>{employee.availability}</StatusPill>
              </TableCell>
              <TableCell {...cellText()}>{next ? `${formatWeekday(next.assignment.date)}, ${formatDay(next.assignment.date)} · ${shiftTimes(next.template)}` : "No Shift Details Found"}</TableCell>
              <TableCell className="px-4 text-right">
                <RowActions label={`Actions for ${employee.name}`} items={[
                  { label: "Assign Shift", icon: Pencil, onSelect: () => onAssign(employee.id) },
                  ...(next ? [{ label: "View in Calendar", icon: CalendarDays, onSelect: () => onViewCalendar(next.assignment.date) }] : []),
                ]} />
              </TableCell>
            </TableRow>
          );
        })}
      </DataTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
    </>
  );
}

// ─── Calendar & Assignment tab ───────────────────────────────────────────────
function CalendarTab({ month, onMonthChange, viewMode, onCreateTemplate }: {
  month: { year: number; monthIndex: number };
  onMonthChange: (month: { year: number; monthIndex: number }) => void;
  viewMode: ViewMode;
  onCreateTemplate: () => void;
}) {
  const { state, update } = useAttendance();
  const [view, setView] = useState<"calendar" | "assignments">("calendar");
  const [editMode, setEditMode] = useState(false);
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [viewingDate, setViewingDate] = useState<string | null>(null);
  const { year, monthIndex } = month;
  const totalDays = daysInMonth(year, monthIndex);
  const leading = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const prefix = `${year}-${pad(monthIndex + 1)}`;
  const monthAssignments = state.assignments.filter(item => item.date.startsWith(prefix)).sort((a, b) => a.date.localeCompare(b.date));
  const nameOf = (id: string) => state.roster.find(employee => employee.id === id)?.name ?? "Unknown employee";
  const templateOf = (id: string) => state.templates.find(template => template.id === id);
  const shift = (delta: number) => {
    const next = new Date(Date.UTC(year, monthIndex + delta, 1));
    onMonthChange({ year: next.getUTCFullYear(), monthIndex: next.getUTCMonth() });
  };
  const forDay = (iso: string) => monthAssignments.filter(item => item.date === iso);

  return (
    <>
      <div className={`mb-3 flex flex-wrap ${viewMode === "mobile" ? "flex-col items-start" : "items-center justify-between"} gap-3`}>
        <div className="flex items-center gap-1 rounded-lg border border-border p-1" role="group" aria-label="Calendar and assignments view">
          <Button type="button" size="sm" variant={view === "calendar" ? "soft" : "ghost"} className="h-7 text-[11px]" aria-pressed={view === "calendar"} onClick={() => setView("calendar")}><CalendarDays /> Calendar</Button>
          <Button type="button" size="sm" variant={view === "assignments" ? "soft" : "ghost"} className="h-7 text-[11px]" aria-pressed={view === "assignments"} onClick={() => setView("assignments")}><List /> Assignments</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <Button type="button" variant="soft" size="icon" className="size-8" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft /></Button>
            <span className="min-w-32 text-center text-[12px] font-bold" style={{ color: TEXT }} aria-live="polite">{MONTHS[monthIndex]} {year}</span>
            <Button type="button" variant="soft" size="icon" className="size-8" aria-label="Next month" onClick={() => shift(1)}><ChevronRight /></Button>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="calendar-edit-mode" checked={editMode} onCheckedChange={setEditMode} />
            <Label htmlFor="calendar-edit-mode" className="text-[11px]" style={{ color: TEXT }}>Edit Mode</Label>
          </div>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px]" style={{ color: TEXT }}>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: C.purple }} />Shift Start</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: C.magenta }} />Shift End</span>
        <span className="flex items-center gap-1.5"><Moon className="size-3" />Overnight Employee</span>
        {editMode && <span className="font-semibold">Select a date to assign an employee.</span>}
      </div>

      {view === "calendar" ? (
        <div className="overflow-x-auto">
          <div className="grid min-w-[728px] grid-cols-7 overflow-hidden rounded-lg border border-border">
            {WEEKDAYS.map(day => (
              <div key={day} className="border-b border-border bg-muted/40 px-2 py-2 text-center text-[10px] font-semibold" style={{ color: C.tertiary800 }}>{day}</div>
            ))}
            {Array.from({ length: leading }, (_, index) => <div key={`blank-${index}`} className="h-32 border-b border-r border-border bg-muted/20" />)}
            {Array.from({ length: totalDays }, (_, index) => {
              const day = index + 1;
              const iso = isoDay(year, monthIndex, day);
              const assigned = forDay(iso);
              const isToday = iso === ATTENDANCE_TODAY;
              const column = (leading + index) % 7;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => (editMode ? setEditingDate(iso) : setViewingDate(iso))}
                  className={`flex h-32 min-w-0 flex-col gap-1 border-b border-border p-2 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${column < 6 ? "border-r" : ""} ${editMode ? "cursor-pointer" : ""}`}
                  aria-label={`${formatDay(iso)}: ${assigned.length ? assigned.map(item => nameOf(item.employeeId)).join(", ") : "no assigned employee"}${editMode ? ". Assign employee" : ""}`}
                >
                  <span className="flex items-center justify-between">
                    <span className="flex size-6 items-center justify-center rounded-full text-[11px] font-bold" style={isToday ? { background: C.purple, color: "#fff" } : { color: C.tertiary800 }}>{day}</span>
                    {editMode && <Pencil className="size-3" style={{ color: TEXT }} />}
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-wide" style={{ color: TEXT }}>Assigned Employee</span>
                  {assigned.length === 0 ? (
                    <span className="text-[10px]" style={{ color: TEXT }}>None</span>
                  ) : (
                    <span className="grid min-h-0 gap-1 overflow-y-auto">
                      {assigned.map(item => {
                        const template = templateOf(item.templateId);
                        return (
                          <span key={item.id} className="block rounded bg-muted/50 px-1.5 py-1 text-[9px] leading-tight" style={{ color: TEXT }}>
                            <span className="flex items-center gap-1 truncate font-semibold">{template && isOvernight(template) && <Moon className="size-2.5 flex-shrink-0" aria-label="Overnight" />}{nameOf(item.employeeId)}</span>
                            {template && <span className="flex gap-1.5"><span style={{ color: C.purple }}>{formatTime(template.start)}</span><span style={{ color: C.magenta }}>{formatTime(template.end)}</span></span>}
                          </span>
                        );
                      })}
                    </span>
                  )}
                </button>
              );
            })}
            {Array.from({ length: (7 - ((leading + totalDays) % 7)) % 7 }, (_, index) => <div key={`tail-${index}`} className="h-32 border-b border-border bg-muted/20 [&:not(:last-child)]:border-r" />)}
          </div>
        </div>
      ) : (
        <DataTable
          headers={["#", "Date", "Employee", "Shift", "Shift Start", "Shift End", "Overnight", "Action"]}
          minWidth={820}
          rowCount={monthAssignments.length}
          emptyMessage={`No assignments for ${MONTHS[monthIndex]} ${year}`}
          emptyDetail="Turn on Edit Mode and select a date in the calendar to assign an employee."
        >
          {monthAssignments.map((item, index) => {
            const template = templateOf(item.templateId);
            return (
              <TableRow key={item.id}>
                <TableCell className="px-4 text-[10px]">{index + 1}</TableCell>
                <TableCell {...cellText()}>{formatWeekday(item.date)}, {formatDay(item.date)}</TableCell>
                <TableCell {...cellText(true)}>{nameOf(item.employeeId)}</TableCell>
                <TableCell {...cellText()}>{template?.name ?? "Deleted template"}</TableCell>
                <TableCell {...cellText()}>{template ? formatTime(template.start) : "—"}</TableCell>
                <TableCell {...cellText()}>{template ? formatTime(template.end) : "—"}</TableCell>
                <TableCell {...cellText()}>{template && isOvernight(template) ? "Yes" : "No"}</TableCell>
                <TableCell className="px-4 text-right">
                  <RowActions label={`Actions for ${nameOf(item.employeeId)} on ${formatDay(item.date)}`} items={[
                    { label: "Remove Assignment", icon: Trash2, destructive: true, onSelect: () => { update("assignments", current => current.filter(assignment => assignment.id !== item.id)); toast.success("Assignment removed."); } },
                  ]} />
                </TableCell>
              </TableRow>
            );
          })}
        </DataTable>
      )}

      <AssignShiftDialog open={Boolean(editingDate)} date={editingDate} onOpenChange={open => { if (!open) setEditingDate(null); }} onCreateTemplate={onCreateTemplate} />
      <Dialog open={Boolean(viewingDate)} onOpenChange={open => { if (!open) setViewingDate(null); }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Assigned Employee</DialogTitle>
            <DialogDescription className="text-xs">{viewingDate && `${formatWeekday(viewingDate)}, ${formatDay(viewingDate)}`}</DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-border p-4 text-xs" style={{ color: TEXT }}>
            {viewingDate && forDay(viewingDate).length === 0 ? "None" : (
              <ul className="grid gap-2">{viewingDate && forDay(viewingDate).map(item => {
                const template = templateOf(item.templateId);
                return <li key={item.id}><span className="font-semibold">{nameOf(item.employeeId)}</span>{template && <span className="block text-[11px]">{template.name} · {shiftTimes(template)}</span>}</li>;
              })}</ul>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setViewingDate(null)}>Close</Button>
            <Button type="button" onClick={() => { const date = viewingDate; setViewingDate(null); setEditMode(true); setEditingDate(date); }}><Pencil /> Edit Assignments</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AttendanceListPage({ viewMode, onModuleHome, onCreateTemplate, tab, onTabChange, navigationControl, horizontalNavigation }: {
  viewMode: ViewMode;
  onModuleHome: () => void;
  onCreateTemplate: () => void;
  tab: AttendanceListTab;
  onTabChange: (tab: AttendanceListTab) => void;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const { state } = useAttendance();
  const [calendarMonth, setCalendarMonth] = useState(todayParts);
  const [assigning, setAssigning] = useState<string | null>(null);
  return (
    <PageFrame
      crumb="Attendance List"
      onModuleHome={onModuleHome}
      title="Attendance List"
      description="Attendance records, employee shift availability and the monthly assignment calendar."
      viewMode={viewMode}
      navigationControl={navigationControl}
      horizontalNavigation={horizontalNavigation}
    >
      <Surface>
        <div className="-mx-4 -mt-4 mb-4">
          <TabBar<AttendanceListTab>
            label="Attendance List"
            active={tab}
            onChange={onTabChange}
            tabs={[{ id: "attendance", label: "Attendance", count: state.records.length }, { id: "rate", label: "Employee Attendance Rate", count: state.roster.length }, { id: "calendar", label: "Calendar & Assignment", count: state.assignments.length }]}
          />
        </div>
        {tab === "attendance" && <AttendanceTab viewMode={viewMode} />}
        {tab === "rate" && (
          <AttendanceRateTab
            onAssign={setAssigning}
            viewMode={viewMode}
            onViewCalendar={date => {
              const [year, month] = date.split("-").map(Number);
              setCalendarMonth({ year, monthIndex: month - 1 });
              onTabChange("calendar");
            }}
          />
        )}
        {tab === "calendar" && <CalendarTab month={calendarMonth} onMonthChange={setCalendarMonth} viewMode={viewMode} onCreateTemplate={onCreateTemplate} />}
      </Surface>
      <AssignShiftDialog open={Boolean(assigning)} employeeId={assigning} onOpenChange={open => { if (!open) setAssigning(null); }} onCreateTemplate={onCreateTemplate} />
    </PageFrame>
  );
}
