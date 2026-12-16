// Attendance List, brought across from the Attendance module (src/app/attendance/AttendanceListPage.tsx).
// It keeps that page's three tabs, table columns, table search / date / device filters, row actions and the
// View Record dialog, and reads the same attendance records as the Attendance Overview, so both pages agree.
// It has no global filters (those are on the Overview only); its table search and filters narrow the records.
//  - Attendance: one row per employee per day with a shift, leave or a clock-in, from the first recorded day to today.
//  - Employee Attendance Rate: everyone on the employee records (inactive employees included, shown as
//    Unavailable), their shift, availability, attendance rate over the recorded days and next shift.
//  - Calendar & Assignment: the same weekly and monthly roster as Shift Management.
import { useMemo, useState } from "react";
import { FileText } from "lucide-react";
import { CardTip } from "../../components/CardTip";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { TableCell, TableRow } from "../../components/ui/table";
import { toast } from "../../lib/toast";
import { type ViewMode } from "../../tokens";
import { DataTable, SearchBox, StatusPill, TabBar, TablePagination, cellText, usePagination } from "../../attendance/attendanceUi";
import { RowActions } from "../../attendance/AttendanceListPage";
import type { ConceptEmployee, DayRecord, DayStatus, SessionSource, ShiftTemplateId } from "../data/types";
import { SHIFT_TEMPLATES, TEMPLATE_LIST, shiftLabel, shiftTimes } from "../data/shifts";
import { formatDate, formatDuration, formatPercent, formatShortDate, weekdayName } from "../calc/format";
import { groupRecords, summarise } from "../calc/metrics";
import { DEMO_DATE, FIRST_PLANNABLE, NOW_MINUTES, PERIOD_START, PLAN_END, YESTERDAY, assignmentOn, addDays, resolveSchedule } from "../calc/schedule";
import { useConcept } from "../state/conceptStore";
import { clock12 } from "../state/shiftSetup";
import { Card, TEXT } from "../ui/kit";
import { EmployeeShiftReportDialog } from "../ui/EmployeeShiftReportDialog";
import { CalendarTab } from "./CalendarAssignment";

export type AttendanceListTab = "attendance" | "rate" | "calendar";
const ALL = "__all__";
const DEVICES: SessionSource[] = ["Web", "Mobile app", "Biometric terminal"];

/** Minutes from midnight of the work date as "8:05 AM"; a time after midnight is marked "(next day)". */
const timeOf = (minutes: number | null) => {
  if (minutes === null) return "—";
  const within = ((minutes % 1440) + 1440) % 1440;
  const text = clock12(`${String(Math.floor(within / 60)).padStart(2, "0")}:${String(within % 60).padStart(2, "0")}`);
  return minutes >= 1440 ? `${text} (next day)` : text;
};
const devicesOf = (record: DayRecord) => [...new Set(record.sessions.map(session => session.source))];
const employed = (employee: ConceptEmployee, date: string) => employee.joinDate <= date && (!employee.exitDate || employee.exitDate > date);
const isInactive = (employee: ConceptEmployee) => Boolean(employee.inactiveSince && employee.inactiveSince <= DEMO_DATE);

// ─── Attendance tab ──────────────────────────────────────────────────────────
function AttendanceTab({ viewMode, records }: { viewMode: ViewMode; records: DayRecord[] }) {
  const { engine } = useConcept();
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [device, setDevice] = useState(ALL);
  // The row's one action opens that employee's Employee Shift Report, on the month of the row's date.
  const [report, setReport] = useState<{ employeeId: number; month: string } | null>(null);
  const person = (id: number) => engine.employeeById.get(id);
  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records
      .filter(record => !date || record.date === date)
      .filter(record => device === ALL || record.sessions.some(session => session.source === device))
      .filter(record => {
        if (!query) return true;
        const employee = person(record.employeeId);
        return [employee?.name, employee?.staffId, employee?.department, employee?.branch, employee?.team, ...devicesOf(record)].some(value => value?.toLowerCase().includes(query));
      });
  }, [records, search, date, device]); // eslint-disable-line react-hooks/exhaustive-deps
  const filtered = Boolean(search.trim() || date || device !== ALL);
  const pagination = usePagination(rows);

  return (
    <>
      <div className={`mb-3 flex flex-wrap ${viewMode === "mobile" ? "flex-col items-stretch" : "items-center justify-between"} gap-2`}>
        <SearchBox value={search} onChange={setSearch} placeholder="Search attendance" viewMode={viewMode} />
        <div className="flex flex-wrap items-center gap-2">
          <Input type="date" value={date} min={PERIOD_START} max={DEMO_DATE} onChange={event => setDate(event.target.value)} className="h-8 w-40 text-xs" aria-label="Filter by date" />
          <Select value={device} onValueChange={setDevice}>
            <SelectTrigger size="sm" className="w-40 text-xs" aria-label="Filter by device"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="text-xs">All Devices</SelectItem>
              {DEVICES.map(item => <SelectItem key={item} value={item} className="text-xs">{item}</SelectItem>)}
            </SelectContent>
          </Select>
          {filtered && <Button type="button" variant="ghost" size="sm" className="text-xs" onClick={() => { setSearch(""); setDate(""); setDevice(ALL); }}>Clear</Button>}
        </div>
      </div>
      <DataTable
        headers={["#", "Date", "Name", "Department", "Branch", "Team", "Time In", "Time Out", "Total Time Worked", "Device", "Action"]}
        minWidth={1180}
        rowCount={rows.length}
        emptyMessage={filtered && records.length ? "No attendance records match your filters" : "No attendance records found"}
        emptyDetail={records.length ? "Clear the search and table filters to see every record." : "Records appear here when employees have a shift, leave or a clock-in."}
      >
        {pagination.pageRows.map((record, index) => {
          const employee = person(record.employeeId);
          return (
            <TableRow key={record.key}>
              <TableCell className="px-4 text-[10px]">{pagination.offset + index + 1}</TableCell>
              <TableCell {...cellText()}>{formatShortDate(record.date)}</TableCell>
              <TableCell {...cellText(true)}>{employee?.name ?? "Unknown employee"}</TableCell>
              <TableCell {...cellText()}>{employee?.department}</TableCell>
              <TableCell {...cellText()}>{employee?.branch}</TableCell>
              <TableCell {...cellText()}>{employee?.team}</TableCell>
              <TableCell {...cellText()}>{timeOf(record.firstIn)}</TableCell>
              <TableCell {...cellText()}>{record.hasOpenSession ? "Still clocked in" : timeOf(record.lastOut)}</TableCell>
              <TableCell {...cellText()}>{record.workedMinutes > 0 ? formatDuration(record.workedMinutes) : "—"}</TableCell>
              <TableCell {...cellText()}>{devicesOf(record).join(", ") || "—"}</TableCell>
              <TableCell className="px-4 text-right"><RowActions label={`Actions for ${employee?.name ?? "record"} on ${formatShortDate(record.date)}`} items={[{ label: "View Employee Shift Report", icon: FileText, onSelect: () => setReport({ employeeId: record.employeeId, month: record.date.slice(0, 7) }) }]} /></TableCell>
            </TableRow>
          );
        })}
      </DataTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
      <EmployeeShiftReportDialog employeeId={report?.employeeId ?? null} initialMonth={report?.month ?? DEMO_DATE.slice(0, 7)} onClose={() => setReport(null)} />
    </>
  );
}

// ─── Employee Attendance Rate tab ────────────────────────────────────────────
type NextShift = { date: string; label: string } | null;

function AttendanceRateTab({ viewMode, people }: { viewMode: ViewMode; people: ConceptEmployee[] }) {
  const { engine } = useConcept();
  // The row's one action, as in the reference: Employee Shift Report for that employee (current month first).
  const [reportFor, setReportFor] = useState<number | null>(null);
  const planner = engine.state.planner;
  // Attendance rate over every recorded, finished day.
  const periodRecords = useMemo(() => engine.days.filter(record => record.historical && record.category !== "not-employed"), [engine]);
  const [search, setSearch] = useState("");
  const byEmployee = useMemo(() => groupRecords(periodRecords, record => String(record.employeeId)), [periodRecords]);
  const nextShift = (employee: ConceptEmployee): NextShift => {
    if (isInactive(employee)) return null;
    for (let date = DEMO_DATE; date <= PLAN_END; date = addDays(date, 1)) {
      const template = resolveSchedule(engine.index, employee.id, date, planner).template;
      if (!template || engine.leaveType(employee.id, date) || engine.holidayName(date)) continue;
      if (date === DEMO_DATE && template.start <= NOW_MINUTES) continue;
      return { date, label: `${weekdayName(date)}, ${formatShortDate(date)} · ${shiftTimes(template)}` };
    }
    return null;
  };
  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return people.filter(employee => !query || [employee.name, employee.staffId, employee.department, employee.jobRole].some(value => value.toLowerCase().includes(query)));
  }, [people, search]);
  const pagination = usePagination(rows);
  return (
    <>
      <div className={`mb-3 flex flex-wrap ${viewMode === "mobile" ? "flex-col items-stretch" : "items-center justify-between"} gap-2`}>
        <SearchBox value={search} onChange={setSearch} placeholder="Search employees" viewMode={viewMode} />
        <span className="text-[11px]" style={{ color: TEXT }}>Attendance rate: days attended out of days expected, {formatShortDate(PERIOD_START)} – {formatShortDate(YESTERDAY)} (completed days)</span>
      </div>
      <DataTable
        headers={["#", "Employee Name", "Department", "Job Role", "Shift Template", "Availability", "Attendance Rate", "Next Shift", "Action"]}
        minWidth={1100}
        rowCount={rows.length}
        emptyMessage={people.length ? "No employees match your search" : "No employees found"}
        emptyDetail={people.length ? undefined : "No one is on the employee records."}
      >
        {pagination.pageRows.map((employee, index) => {
          const inactive = isInactive(employee);
          const assignment = assignmentOn(engine.index, employee.id, DEMO_DATE);
          const template = assignment ? SHIFT_TEMPLATES[assignment.templateId] : null;
          const next = nextShift(employee);
          const summary = summarise(byEmployee.get(String(employee.id)) ?? []);
          return (
            <TableRow key={employee.id}>
              <TableCell className="px-4 text-[10px]">{pagination.offset + index + 1}</TableCell>
              <TableCell {...cellText(true)}>{employee.name}</TableCell>
              <TableCell {...cellText()}>{employee.department}</TableCell>
              <TableCell {...cellText()}>{employee.jobRole}</TableCell>
              <TableCell {...cellText()}>{template ? shiftLabel(template) : "No Shift Template"}</TableCell>
              <TableCell><StatusPill tone={inactive ? "error" : "success"}>{inactive ? "Unavailable" : "Available"}</StatusPill></TableCell>
              <TableCell {...cellText()}>{summary.expected ? `${formatPercent(summary.attendanceRate)} (${summary.attended}/${summary.expected})` : inactive ? "Inactive" : "No expected days"}</TableCell>
              <TableCell {...cellText()}>{next ? next.label : "No Shift Details Found"}</TableCell>
              <TableCell className="px-4 text-right">
                <RowActions label={`Actions for ${employee.name}`} items={[{ label: "View Employee Shift Report", icon: FileText, onSelect: () => setReportFor(employee.id) }]} />
              </TableCell>
            </TableRow>
          );
        })}
      </DataTable>
      <TablePagination pagination={pagination} viewMode={viewMode} />
      <EmployeeShiftReportDialog employeeId={reportFor} initialMonth={DEMO_DATE.slice(0, 7)} onClose={() => setReportFor(null)} />
    </>
  );
}

/** Assign Shift: plans one employee's shift (or a day off) on a future date, as the Shift Management calendar does. */
export function AssignShiftDialog({ employee, onClose }: { employee: ConceptEmployee | null; onClose: () => void }) {
  const { engine, addCorrections } = useConcept();
  const [date, setDate] = useState(FIRST_PLANNABLE);
  const [choice, setChoice] = useState<string>("");
  const [tried, setTried] = useState(false);
  const close = () => { setDate(FIRST_PLANNABLE); setChoice(""); setTried(false); onClose(); };
  const dateError = !date ? "Date is required" : date < FIRST_PLANNABLE || date > PLAN_END ? `Choose a date from ${formatShortDate(FIRST_PLANNABLE)} to ${formatShortDate(PLAN_END)}` : "";
  const choiceError = choice ? "" : "Shift is required";
  const submit = () => {
    setTried(true);
    if (!employee || dateError || choiceError) return;
    const key = `${employee.id}|${date}`;
    const before = engine.state.planner[key] ?? null;
    const after = choice === "usual" ? null : (choice as ShiftTemplateId | "off");
    if (before === after) { toast.info("That is already the plan for this day."); close(); return; }
    addCorrections([{ kind: "Shift planner change", employeeId: employee.id, date, plannerBefore: before, plannerAfter: after, reason: "Assigned from the Attendance List" }],
      `${employee.name}, ${formatShortDate(date)}: ${after === null ? "back to their usual shift" : after === "off" ? "day off" : shiftLabel(SHIFT_TEMPLATES[after])}`);
    close();
  };
  return (
    <Dialog open={Boolean(employee)} onOpenChange={open => { if (!open) close(); }}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Assign Shift</DialogTitle>
          <DialogDescription className="text-xs">{employee?.name} · {employee?.department}. The change shows in Shift Management › Calendar &amp; Assignment.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="assign-date" className="text-xs">Date<span aria-hidden="true" className="text-destructive">*</span></Label>
            <Input id="assign-date" type="date" min={FIRST_PLANNABLE} max={PLAN_END} value={date} onChange={event => setDate(event.target.value)} className="h-9 text-xs" aria-invalid={tried && Boolean(dateError)} />
            {tried && dateError && <span className="text-[11px] text-destructive" role="alert">{dateError}</span>}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="assign-shift" className="text-xs">Shift<span aria-hidden="true" className="text-destructive">*</span></Label>
            <Select value={choice} onValueChange={setChoice}>
              <SelectTrigger id="assign-shift" className="h-9 w-full text-xs" aria-invalid={tried && Boolean(choiceError)}><SelectValue placeholder="Select shift" /></SelectTrigger>
              <SelectContent className="z-[9500]">
                {TEMPLATE_LIST.map(template => <SelectItem key={template.id} value={template.id} className="text-xs">{shiftLabel(template)}</SelectItem>)}
                <SelectItem value="off" className="text-xs">Day off</SelectItem>
                <SelectItem value="usual" className="text-xs">Their usual shift</SelectItem>
              </SelectContent>
            </Select>
            {tried && choiceError && <span className="text-[11px] text-destructive" role="alert">{choiceError}</span>}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={close}>Cancel</Button>
          <Button type="button" onClick={submit}>Assign Shift</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AttendanceList({ viewMode, tab, onTabChange }: { viewMode: ViewMode; tab: AttendanceListTab; onTabChange: (tab: AttendanceListTab) => void }) {
  const { engine } = useConcept();
  // Rows for the Attendance tab: days with a shift, leave or a clock-in, newest first.
  const records = useMemo(() => engine.days
    .filter(record => record.date >= PERIOD_START && record.date <= DEMO_DATE && record.category !== "not-employed")
    .filter(record => record.sessions.length > 0 || record.category === "scheduled" || record.category === "leave")
    .sort((a, b) => b.date.localeCompare(a.date) || (b.firstIn ?? -1) - (a.firstIn ?? -1) || a.employeeId - b.employeeId), [engine]);
  // Everyone on the employee records today (inactive employees included).
  const people = useMemo(() => engine.dataset.employees.filter(employee => employed(employee, DEMO_DATE)).sort((a, b) => a.name.localeCompare(b.name)), [engine]);
  return (
    <Card padded={false} className="relative [&_[role=tablist]]:pr-11">
      <span className="absolute right-0 top-0 z-10 flex h-[42px] w-10 items-center justify-center rounded-tr-xl bg-white"><CardTip label={tab === "attendance" ? "Attendance" : tab === "rate" ? "Employee Attendance Rate" : "Calendar & Assignment"}>{tab === "attendance"
        ? "Shows who came to work and when. Each line is one person on one day."
        : tab === "rate" ? "Shows how often each person comes to work. 100% means they never missed a work day."
          : "Shows who is working on each day. Press a day to see everyone’s name."}</CardTip></span>
      <TabBar<AttendanceListTab> label="Attendance List" active={tab} onChange={onTabChange}
        tabs={[{ id: "attendance", label: "Attendance", count: records.length }, { id: "rate", label: "Employee Attendance Rate", count: people.length }, { id: "calendar", label: "Calendar & Assignment" }]} />
      <div className="p-4" role="tabpanel" aria-label={tab === "attendance" ? "Attendance" : tab === "rate" ? "Employee Attendance Rate" : "Calendar & Assignment"}>
        {tab === "attendance" && <AttendanceTab viewMode={viewMode} records={records} />}
        {tab === "rate" && <AttendanceRateTab viewMode={viewMode} people={people} />}
        {tab === "calendar" && <CalendarTab viewMode={viewMode} />}
      </div>
    </Card>
  );
}
