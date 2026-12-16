// Calendar & Assignment, moved from the NotchHR Test environment (attendance/AttendanceListPage CalendarTab): the
// Calendar / Assignments toggle, month navigation, Edit Mode, the legend (Shift Start, Shift End, Overnight Employee),
// the seven-day grid with "Assigned Employee" per day, the Assignments table with Remove Assignment, the assign dialog
// and the "Assigned Employee" dialog with Edit Assignments. Layout and interactions follow the Test version.
// Added from the Figma reference (buttons the Test version lacks): Monthly View / Weekly View, Export Current Roster
// (outside Edit Mode), Import Template and Download Template (in Edit Mode), and "+ Assign" on each day in Edit Mode.
// Data: the Concept's own roster (shift assignments, leave, holidays and planner changes via resolveSchedule). An
// assignment change is a "Shift planner change" correction, so every figure is recalculated and it can be undone.
// Only days from tomorrow to the end of the planning window can be changed; earlier days are recorded history.
import { useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Download, List, Moon, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Switch } from "../../components/ui/switch";
import { TableCell, TableRow } from "../../components/ui/table";
import { toast } from "../../lib/toast";
import { C, type ViewMode } from "../../tokens";
import { DataTable, TEXT as TEST_TEXT, TablePagination, cellText, usePagination } from "../../attendance/attendanceUi";
import { RowActions } from "../../attendance/AttendanceListPage";
import type { ConceptEmployee, ShiftTemplate, ShiftTemplateId } from "../data/types";
import { SHIFT_TEMPLATES, TEMPLATE_LIST, shiftLabel } from "../data/shifts";
import { MONTHS_LONG, formatDate, formatShortDate, weekdayName } from "../calc/format";
import { DEMO_DATE, FIRST_PLANNABLE, PLAN_END, addDays, datesBetween, resolveSchedule } from "../calc/schedule";
import { useConcept, type NewCorrection } from "../state/conceptStore";

const TEXT = TEST_TEXT;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (year: number, monthIndex: number, day: number) => `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
const daysInMonth = (year: number, monthIndex: number) => new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
const sundayOf = (date: string) => addDays(date, -new Date(`${date}T00:00:00Z`).getUTCDay());
/** "8:00 AM" from minutes after midnight (a shift ending after midnight shows the next day's time). */
const time12 = (minutes: number) => { const m = ((minutes % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${((h + 11) % 12) + 1}:${pad(m % 60)} ${h < 12 ? "AM" : "PM"}`; };
const isOvernight = (template: ShiftTemplate) => template.end > 1440 || template.end < template.start;
const plannable = (date: string) => date >= FIRST_PLANNABLE && date <= PLAN_END;
type Assigned = { employee: ConceptEmployee; template: ShiftTemplate };
const USUAL = "usual", OFF = "off";

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map(row => row.map(value => /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Splits one CSV line, honouring quoted values. */
function parseCsvLine(line: string) {
  const out: string[] = []; let cur = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') quoted = false; else cur += ch; }
    else if (ch === '"') quoted = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out.map(value => value.trim());
}

/**
 * Who works which shift on each date: employed, with a shift (planner changes included). Holidays and leave are left out
 * unless a shift was explicitly assigned for that day (CALCULATION-RULES: "only where a shift was explicitly placed").
 */
function useAssignments(dates: string[]) {
  const { engine } = useConcept();
  return useMemo(() => {
    const map = new Map<string, Assigned[]>();
    for (const date of dates) {
      const list: Assigned[] = [];
      const holiday = engine.holidayName(date);
      for (const employee of engine.dataset.employees) {
        if (employee.joinDate > date || (employee.exitDate && employee.exitDate < date) || (employee.inactiveSince && employee.inactiveSince <= date)) continue;
        const schedule = resolveSchedule(engine.index, employee.id, date, engine.state.planner);
        if (schedule.source !== "planner" && (holiday || engine.leaveType(employee.id, date))) continue;
        if (schedule.template) list.push({ employee, template: schedule.template });
      }
      list.sort((a, b) => a.template.start - b.template.start || a.employee.name.localeCompare(b.employee.name));
      map.set(date, list);
    }
    return map;
  }, [engine, dates]);
}

/** Assign Shift for one date (Test AssignShiftDialog: the date is fixed; choose the employee and the shift). */
function AssignDialog({ date, onClose }: { date: string | null; onClose: () => void }) {
  const { engine, addCorrections } = useConcept();
  const [employeeId, setEmployeeId] = useState("");
  const [query, setQuery] = useState("");
  const [choice, setChoice] = useState("");
  const [tried, setTried] = useState(false);
  const people = useMemo(() => engine.dataset.employees.filter(e => date && e.joinDate <= date && (!e.exitDate || e.exitDate >= date) && !(e.inactiveSince && e.inactiveSince <= date)).sort((a, b) => a.name.localeCompare(b.name)), [engine, date]);
  const shown = people.filter(e => !query.trim() || `${e.name} ${e.staffId} ${e.department}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 100);
  const close = () => { setEmployeeId(""); setQuery(""); setChoice(""); setTried(false); onClose(); };
  const employee = employeeId ? engine.employeeById.get(Number(employeeId)) : undefined;
  const current = employee && date ? resolveSchedule(engine.index, employee.id, date, engine.state.planner) : null;
  const submit = () => {
    setTried(true);
    if (!date || !employee || !choice) return;
    const key = `${employee.id}|${date}`;
    const before = engine.state.planner[key] ?? null;
    const after = choice === USUAL ? null : (choice as ShiftTemplateId | "off");
    if (before === after) { toast.info("That is already the plan for this day."); close(); return; }
    addCorrections([{ kind: "Shift planner change", employeeId: employee.id, date, plannerBefore: before, plannerAfter: after, reason: "Assigned in Calendar & Assignment" }],
      `${employee.name}, ${formatShortDate(date)}: ${after === null ? "back to their usual shift" : after === OFF ? "day off" : shiftLabel(SHIFT_TEMPLATES[after])}`);
    close();
  };
  return (
    <Dialog open={Boolean(date)} onOpenChange={open => { if (!open) close(); }}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Assign Employee</DialogTitle>
          <DialogDescription className="text-xs">{date && `${weekdayName(date)}, ${formatDate(date)}`}. The change is saved to the roster and every figure is recalculated.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="calendar-assign-search" className="text-xs">Employee<span aria-hidden="true" className="text-destructive">*</span></Label>
            <Input id="calendar-assign-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, staff ID or department" className="h-9 text-xs" />
            <Select value={employeeId} onValueChange={setEmployeeId}>
              <SelectTrigger id="calendar-assign-employee" className="h-9 w-full text-xs" aria-label="Employee" aria-invalid={tried && !employeeId}><SelectValue placeholder="Select employee" /></SelectTrigger>
              <SelectContent className="z-[9500] max-h-72">{shown.map(e => <SelectItem key={e.id} value={String(e.id)} className="text-xs">{e.name} · {e.department}</SelectItem>)}</SelectContent>
            </Select>
            {tried && !employeeId && <span className="text-[11px] text-destructive" role="alert">Employee is required</span>}
            {current && <span className="text-[11px]" style={{ color: TEXT }}>Currently: {current.template ? shiftLabel(current.template) : current.assigned ? "Day off" : "No shift assigned"}</span>}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="calendar-assign-shift" className="text-xs">Shift Template<span aria-hidden="true" className="text-destructive">*</span></Label>
            <Select value={choice} onValueChange={setChoice}>
              <SelectTrigger id="calendar-assign-shift" className="h-9 w-full text-xs" aria-invalid={tried && !choice}><SelectValue placeholder="Select shift" /></SelectTrigger>
              <SelectContent className="z-[9500]">
                {TEMPLATE_LIST.map(template => <SelectItem key={template.id} value={template.id} className="text-xs">{shiftLabel(template)}</SelectItem>)}
                <SelectItem value={OFF} className="text-xs">Day off</SelectItem>
                <SelectItem value={USUAL} className="text-xs">Their usual shift</SelectItem>
              </SelectContent>
            </Select>
            {tried && !choice && <span className="text-[11px] text-destructive" role="alert">Shift is required</span>}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={close}>Cancel</Button>
          <Button type="button" onClick={submit}>Assign</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type ImportResult = { applied: number; unchanged: number; errors: string[] } | null;

export function CalendarTab({ viewMode }: { viewMode: ViewMode }) {
  const { engine, addCorrections } = useConcept();
  const [view, setView] = useState<"calendar" | "assignments">("calendar");
  const [period, setPeriod] = useState<"monthly" | "weekly">("monthly");
  const [editMode, setEditMode] = useState(false);
  const [month, setMonth] = useState({ year: Number(DEMO_DATE.slice(0, 4)), monthIndex: Number(DEMO_DATE.slice(5, 7)) - 1 });
  const [week, setWeek] = useState(sundayOf(DEMO_DATE));
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [viewingDate, setViewingDate] = useState<string | null>(null);
  const [imported, setImported] = useState<ImportResult>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { year, monthIndex } = month;
  const totalDays = daysInMonth(year, monthIndex);
  const leading = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const monthDates = useMemo(() => Array.from({ length: totalDays }, (_, i) => isoDay(year, monthIndex, i + 1)), [year, monthIndex, totalDays]);
  const weekDates = useMemo(() => datesBetween(week, addDays(week, 6)), [week]);
  const dates = period === "monthly" ? monthDates : weekDates;
  const byDate = useAssignments(dates);
  const rows = useMemo(() => dates.flatMap(date => (byDate.get(date) ?? []).map(item => ({ date, ...item }))), [dates, byDate]);
  const pages = usePagination(rows);
  const label = period === "monthly" ? `${MONTHS_LONG[monthIndex]} ${year}` : `${formatShortDate(week)} – ${formatShortDate(addDays(week, 6))} ${addDays(week, 6).slice(0, 4)}`;
  const move = (delta: number) => {
    if (period === "weekly") { setWeek(addDays(week, delta * 7)); return; }
    const next = new Date(Date.UTC(year, monthIndex + delta, 1));
    setMonth({ year: next.getUTCFullYear(), monthIndex: next.getUTCMonth() });
  };
  const switchPeriod = (next: "monthly" | "weekly") => {
    if (next === period) return;
    // Keep the same dates in view: weekly opens on the first week of the month shown (or this week); monthly on the week's month.
    if (next === "weekly") setWeek(sundayOf(DEMO_DATE.startsWith(`${year}-${pad(monthIndex + 1)}`) ? DEMO_DATE : isoDay(year, monthIndex, 1)));
    else setMonth({ year: Number(week.slice(0, 4)), monthIndex: Number(addDays(week, 3).slice(5, 7)) - 1 });
    setPeriod(next);
  };
  const removeAssignment = (date: string, employee: ConceptEmployee) => {
    const key = `${employee.id}|${date}`;
    addCorrections([{ kind: "Shift planner change", employeeId: employee.id, date, plannerBefore: engine.state.planner[key] ?? null, plannerAfter: OFF, reason: "Assignment removed in Calendar & Assignment" }],
      `${employee.name}, ${formatShortDate(date)}: assignment removed (day off)`);
  };

  const exportRoster = () => {
    const header = ["Date", "Day", "Staff ID", "Employee Name", "Department", "Branch", "Shift", "Shift Start", "Shift End", "Overnight"];
    const lines = rows.map(row => [row.date, weekdayName(row.date), row.employee.staffId, row.employee.name, row.employee.department, row.employee.branch, row.template.name, time12(row.template.start), time12(row.template.end), isOvernight(row.template) ? "Yes" : "No"]);
    downloadCsv(period === "monthly" ? `roster_${year}-${pad(monthIndex + 1)}.csv` : `roster_week-of-${week}.csv`, [header, ...lines]);
    toast.success(`Roster exported: ${lines.length.toLocaleString()} assignments, ${label}.`);
  };
  const plannableDates = dates.filter(plannable);
  const downloadTemplate = () => {
    // One row per employee and changeable day in view, filled with the current plan, ready to edit and import.
    const target = plannableDates.length ? plannableDates : datesBetween(FIRST_PLANNABLE, addDays(FIRST_PLANNABLE, 6));
    const people = engine.dataset.employees.filter(e => !(e.exitDate && e.exitDate < target[0]) && !(e.inactiveSince && e.inactiveSince <= target[0])).sort((a, b) => a.name.localeCompare(b.name));
    const lines = people.flatMap(e => target.map(date => { const t = resolveSchedule(engine.index, e.id, date, engine.state.planner).template; return [e.staffId, e.name, date, t ? t.code : "OFF"]; }));
    downloadCsv(`roster-template_${target[0]}_${target[target.length - 1]}.csv`, [["Staff ID", "Employee Name", "Date", "Shift Code"], ...lines]);
    toast.success(`Template downloaded: ${people.length.toLocaleString()} employees, ${formatShortDate(target[0])} – ${formatShortDate(target[target.length - 1])}. Shift codes: ${TEMPLATE_LIST.map(t => t.code).join(", ")}, OFF or USUAL.`);
  };
  const importTemplate = async (file: File) => {
    const text = await file.text();
    const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter(line => line.trim());
    const errors: string[] = []; const items: NewCorrection[] = []; let unchanged = 0;
    const head = parseCsvLine(lines[0] ?? "").map(h => h.toLowerCase());
    const col = (name: string) => head.indexOf(name);
    const [iStaff, iDate, iCode] = [col("staff id"), col("date"), col("shift code")];
    if (iStaff < 0 || iDate < 0 || iCode < 0) { setImported({ applied: 0, unchanged: 0, errors: ["The file needs the columns Staff ID, Date and Shift Code. Use Download Template to get the right format."] }); return; }
    const byStaff = new Map(engine.dataset.employees.map(e => [e.staffId.toLowerCase(), e]));
    const byCode = new Map(TEMPLATE_LIST.map(t => [t.code.toLowerCase(), t.id]));
    const seen = new Set<string>();
    lines.slice(1).forEach((line, index) => {
      const cells = parseCsvLine(line); const at = `Row ${index + 2}`;
      const employee = byStaff.get((cells[iStaff] ?? "").toLowerCase()); const date = cells[iDate] ?? ""; const code = (cells[iCode] ?? "").toLowerCase();
      if (!employee) return void errors.push(`${at}: staff ID "${cells[iStaff] ?? ""}" is not on the employee records.`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !plannable(date)) return void errors.push(`${at}: date "${date}" must be from ${FIRST_PLANNABLE} to ${PLAN_END}.`);
      const after = code === "usual" ? null : code === "off" ? OFF : byCode.get(code);
      if (after === undefined) return void errors.push(`${at}: shift code "${cells[iCode] ?? ""}" is not a known shift (${TEMPLATE_LIST.map(t => t.code).join(", ")}, OFF or USUAL).`);
      const key = `${employee.id}|${date}`;
      if (seen.has(key)) return void errors.push(`${at}: ${employee.name} on ${date} appears more than once.`);
      seen.add(key);
      const before = engine.state.planner[key] ?? null;
      const currentTemplate = resolveSchedule(engine.index, employee.id, date, engine.state.planner).template;
      const wouldBe = after === null ? before === null ? currentTemplate?.id ?? OFF : "changed" : after;
      if (before === after || (after !== null && (currentTemplate?.id ?? OFF) === wouldBe)) { unchanged += 1; return; }
      items.push({ kind: "Shift planner change", employeeId: employee.id, date, plannerBefore: before, plannerAfter: after, reason: `Imported from ${file.name}` });
    });
    if (items.length) addCorrections(items, `Roster imported from ${file.name}: ${items.length.toLocaleString()} change${items.length === 1 ? "" : "s"}`);
    setImported({ applied: items.length, unchanged, errors });
  };

  const viewing = viewingDate ? byDate.get(viewingDate) ?? [] : [];
  const cell = (iso: string, index: number, tall: boolean) => {
    const assigned = byDate.get(iso) ?? [];
    const isToday = iso === DEMO_DATE;
    const column = tall ? index : (leading + index) % 7;
    const canAssign = editMode && plannable(iso);
    const shown = assigned.slice(0, tall ? 8 : 1);
    const holiday = engine.holidayName(iso);
    return (
      <div key={iso} className={`relative flex ${tall ? "min-h-[22rem]" : "h-32"} min-w-0 flex-col border-b border-border ${column < 6 ? "border-r" : ""}`}>
        <button type="button" onClick={() => (canAssign ? setEditingDate(iso) : setViewingDate(iso))}
          className={`flex min-h-0 flex-1 flex-col gap-1 p-2 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${canAssign ? "cursor-pointer pb-8" : ""}`}
          aria-label={`${formatDate(iso)}: ${assigned.length ? `${assigned.length} assigned employee${assigned.length === 1 ? "" : "s"}` : "no assigned employee"}${canAssign ? ". Assign employee" : ". View assigned employees"}`}>
          <span className="flex items-center justify-between gap-1">
            <span className={`flex ${tall ? "h-6 px-2" : "size-6"} flex-shrink-0 items-center justify-center whitespace-nowrap rounded-full text-[11px] font-bold`} style={isToday ? { background: C.purple, color: "#fff" } : { color: C.tertiary800 }}>{tall ? `${WEEKDAYS[index].slice(0, 3)} ${Number(iso.slice(8))}` : Number(iso.slice(8))}</span>
            {holiday && <span className="min-w-0 flex-1 truncate text-[9px] font-semibold" style={{ color: C.magenta }}>{holiday}</span>}
            {canAssign && <Pencil className="size-3 flex-shrink-0" style={{ color: TEXT }} />}
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-wide" style={{ color: TEXT }}>Assigned Employee</span>
          {assigned.length === 0 ? <span className="text-[10px]" style={{ color: TEXT }}>None</span> : (
            <span className="grid min-h-0 gap-1 overflow-hidden">
              {shown.map(item => (
                <span key={item.employee.id} className="block rounded bg-muted/50 px-1.5 py-1 text-[9px] leading-tight" style={{ color: TEXT }}>
                  <span className="flex items-center gap-1 truncate font-semibold">{isOvernight(item.template) && <Moon className="size-2.5 flex-shrink-0" aria-label="Overnight" />}<span className="truncate">{item.employee.name}</span></span>
                  <span className="flex gap-1.5"><span style={{ color: C.purple }}>{time12(item.template.start)}</span><span style={{ color: C.magenta }}>{time12(item.template.end)}</span></span>
                </span>
              ))}
              {assigned.length > shown.length && <span className="text-[9px] font-semibold" style={{ color: TEXT }}>+{(assigned.length - shown.length).toLocaleString()} more</span>}
            </span>
          )}
        </button>
        {canAssign && <Button type="button" size="sm" variant="soft" className="absolute bottom-1.5 left-1.5 h-6 px-2 text-[10px]" onClick={() => setEditingDate(iso)} aria-label={`Assign employee on ${formatDate(iso)}`}><Plus className="size-3" /> Assign</Button>}
      </div>
    );
  };

  return (
    <>
      <div className={`mb-3 flex flex-wrap ${viewMode === "mobile" ? "flex-col items-start" : "items-center justify-between"} gap-3`}>
        <div className="flex items-center gap-1 rounded-lg border border-border p-1" role="group" aria-label="Calendar and assignments view">
          <Button type="button" size="sm" variant={view === "calendar" ? "soft" : "ghost"} className="h-7 text-[11px]" aria-pressed={view === "calendar"} onClick={() => setView("calendar")}><CalendarDays /> Calendar</Button>
          <Button type="button" size="sm" variant={view === "assignments" ? "soft" : "ghost"} className="h-7 text-[11px]" aria-pressed={view === "assignments"} onClick={() => setView("assignments")}><List /> Assignments</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <Button type="button" variant="soft" size="icon" className="size-8" aria-label={period === "monthly" ? "Previous month" : "Previous week"} onClick={() => move(-1)}><ChevronLeft /></Button>
            <span className="min-w-32 text-center text-[12px] font-bold" style={{ color: TEXT }} aria-live="polite">{label}</span>
            <Button type="button" variant="soft" size="icon" className="size-8" aria-label={period === "monthly" ? "Next month" : "Next week"} onClick={() => move(1)}><ChevronRight /></Button>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="calendar-edit-mode" checked={editMode} onCheckedChange={setEditMode} />
            <Label htmlFor="calendar-edit-mode" className="text-[11px]" style={{ color: TEXT }}>Edit Mode</Label>
          </div>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px]" style={{ color: TEXT }}>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: C.purple }} />Shift Start</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: C.magenta }} />Shift End</span>
          <span className="flex items-center gap-1.5"><Moon className="size-3" />Overnight Employee</span>
          {editMode && <span className="font-semibold">Select a date from {formatShortDate(FIRST_PLANNABLE)} to {formatShortDate(PLAN_END)} to assign an employee.</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-border p-1" role="group" aria-label="Calendar period">
            <Button type="button" size="sm" variant={period === "monthly" ? "soft" : "ghost"} className="h-7 text-[11px]" aria-pressed={period === "monthly"} onClick={() => switchPeriod("monthly")}>Monthly View</Button>
            <Button type="button" size="sm" variant={period === "weekly" ? "soft" : "ghost"} className="h-7 text-[11px]" aria-pressed={period === "weekly"} onClick={() => switchPeriod("weekly")}>Weekly View</Button>
          </div>
          {editMode ? (
            <>
              <Button type="button" size="sm" variant="outline" className="h-8 text-[11px]" onClick={() => fileRef.current?.click()}><Upload /> Import Template</Button>
              <Button type="button" size="sm" variant="outline" className="h-8 text-[11px]" onClick={downloadTemplate}><Download /> Download Template</Button>
              <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" aria-label="Import roster template file" onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void importTemplate(file); }} />
            </>
          ) : <Button type="button" size="sm" variant="outline" className="h-8 text-[11px]" onClick={exportRoster}><Download /> Export Current Roster</Button>}
        </div>
      </div>

      {view === "calendar" ? (
        <div className="overflow-x-auto">
          <div className={`grid ${period === "weekly" ? "min-w-[980px]" : "min-w-[728px]"} grid-cols-7 overflow-hidden rounded-lg border border-border`} role="grid" aria-label={`${period === "monthly" ? "Monthly" : "Weekly"} calendar, ${label}`}>
            {period === "monthly" && WEEKDAYS.map(day => <div key={day} className="border-b border-border bg-muted/40 px-2 py-2 text-center text-[10px] font-semibold" style={{ color: C.tertiary800 }}>{day}</div>)}
            {period === "monthly" && Array.from({ length: leading }, (_, index) => <div key={`blank-${index}`} className="h-32 border-b border-r border-border bg-muted/20" />)}
            {period === "monthly" ? monthDates.map((iso, index) => cell(iso, index, false)) : weekDates.map((iso, index) => cell(iso, index, true))}
            {period === "monthly" && Array.from({ length: (7 - ((leading + totalDays) % 7)) % 7 }, (_, index) => <div key={`tail-${index}`} className="h-32 border-b border-border bg-muted/20 [&:not(:last-child)]:border-r" />)}
          </div>
        </div>
      ) : (
        <>
          <DataTable headers={["#", "Date", "Employee", "Shift", "Shift Start", "Shift End", "Overnight", "Action"]} minWidth={820} rowCount={rows.length}
            emptyMessage={`No assignments for ${label}`} emptyDetail="Turn on Edit Mode and select a date in the calendar to assign an employee.">
            {pages.pageRows.map((item, index) => (
              <TableRow key={`${item.date}-${item.employee.id}`}>
                <TableCell className="px-4 text-[10px]">{pages.offset + index + 1}</TableCell>
                <TableCell {...cellText()}>{weekdayName(item.date)}, {formatShortDate(item.date)}</TableCell>
                <TableCell {...cellText(true)}>{item.employee.name}</TableCell>
                <TableCell {...cellText()}>{item.template.name}</TableCell>
                <TableCell {...cellText()}>{time12(item.template.start)}</TableCell>
                <TableCell {...cellText()}>{time12(item.template.end)}</TableCell>
                <TableCell {...cellText()}>{isOvernight(item.template) ? "Yes" : "No"}</TableCell>
                <TableCell className="px-4 text-right">
                  {plannable(item.date) ? (
                    <RowActions label={`Actions for ${item.employee.name} on ${formatShortDate(item.date)}`} items={[{ label: "Remove Assignment", icon: Trash2, destructive: true, onSelect: () => removeAssignment(item.date, item.employee) }]} />
                  ) : <span className="text-[10px]" style={{ color: TEXT }} title="Past and current days are recorded history and cannot be changed here.">—</span>}
                </TableCell>
              </TableRow>
            ))}
          </DataTable>
          <TablePagination pagination={pages} viewMode={viewMode} />
        </>
      )}

      <AssignDialog date={editingDate} onClose={() => setEditingDate(null)} />
      <Dialog open={Boolean(viewingDate)} onOpenChange={open => { if (!open) setViewingDate(null); }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Assigned Employee</DialogTitle>
            <DialogDescription className="text-xs">{viewingDate && `${weekdayName(viewingDate)}, ${formatDate(viewingDate)} · ${viewing.length.toLocaleString()} assigned`}</DialogDescription>
          </DialogHeader>
          <div className="max-h-80 overflow-y-auto rounded-xl border border-border p-4 text-xs" style={{ color: TEXT }}>
            {viewing.length === 0 ? "None" : (
              <ul className="grid gap-2">{viewing.map(item => <li key={item.employee.id}><span className="font-semibold">{item.employee.name}</span><span className="block text-[11px]">{item.template.name} · {time12(item.template.start)} – {time12(item.template.end)} · {item.employee.department}</span></li>)}</ul>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setViewingDate(null)}>Close</Button>
            {viewingDate && plannable(viewingDate) && <Button type="button" onClick={() => { const date = viewingDate; setViewingDate(null); setEditMode(true); setEditingDate(date); }}><Pencil /> Edit Assignments</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(imported)} onOpenChange={open => { if (!open) setImported(null); }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Import Template</DialogTitle>
            <DialogDescription className="text-xs">{imported && `${imported.applied.toLocaleString()} change${imported.applied === 1 ? "" : "s"} saved · ${imported.unchanged.toLocaleString()} unchanged · ${imported.errors.length.toLocaleString()} row${imported.errors.length === 1 ? "" : "s"} not imported`}</DialogDescription>
          </DialogHeader>
          {imported && imported.errors.length > 0 && (
            <ul className="max-h-60 list-disc overflow-y-auto pl-5 text-[11px]" style={{ color: TEXT }} aria-label="Rows not imported">{imported.errors.slice(0, 50).map(error => <li key={error}>{error}</li>)}{imported.errors.length > 50 && <li>…and {imported.errors.length - 50} more</li>}</ul>
          )}
          <DialogFooter><Button type="button" onClick={() => setImported(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
