import { useEffect, useMemo, useState } from "react";
import { UserCheck as KpiUserCheck, Clock as KpiClock, UserX as KpiUserX, LogOut as KpiLogOut, TimerReset as KpiTimerReset, AlertTriangle as KpiAlertTriangle, Repeat as KpiRepeat, TimerOff as KpiTimerOff } from "lucide-react";
import { ChevronsUpDown, Download } from "lucide-react";
import { EmployeeAvatar } from "../../components/EmployeeAvatar";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { toast } from "../../lib/toast";
import { C, S, type ViewMode } from "../../tokens";
import type { DayRecord } from "../data/types";
import { MONTHS_LONG, formatClock, formatDate, formatDuration, formatPercent, formatShortDate } from "../calc/format";
import { inHistoricalPeriod, summarise } from "../calc/metrics";
import { REPORT_COLUMNS, buildShiftReport, reportCells, reportToCsv } from "../calc/report";
import { DEMO_DATE, NOW_MINUTES, YESTERDAY, assignmentOn } from "../calc/schedule";
import { SHIFT_TEMPLATES, shiftLabel } from "../data/shifts";
import { useConcept } from "../state/conceptStore";
import { CorrectionDialog, correctionKinds } from "../ui/CorrectionDialog";
import { AxisLabels, DayTimeline, TimelineLegend, axisFor } from "../ui/DayTimeline";
import { DayDetail, EmployeeDrawer } from "../ui/EmployeeDrawer";
import { BODY, Card, EmptyNote, FlagChip, INK, Kpi, LEAD, KpiGrid, SectionHeader, Segmented, StatusChip, TEXT, Td, grid } from "../ui/kit";

function EmployeePicker() {
  const { engine, employeeId, setEmployeeId } = useConcept();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const employee = engine.employeeById.get(employeeId)!;
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return engine.dataset.employees.filter(e => !q || e.name.toLowerCase().includes(q) || e.staffId.toLowerCase().includes(q) || e.department.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name)).slice(0, 60);
  }, [engine, query]);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="h-10 w-80 max-w-full justify-between text-[13px] font-normal" role="combobox" aria-expanded={open} aria-label="Select employee">
          <span className="truncate">{employee.name} · {employee.staffId}</span><ChevronsUpDown className="size-4 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0 font-['Poppins']">
        <div className="border-b border-border p-2"><Input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, staff ID or department" className="h-8 text-[12px]" aria-label="Search employees" /></div>
        <ul className="max-h-72 overflow-y-auto p-1" role="listbox" aria-label="Employees">
          {matches.map(e => (
            <li key={e.id}>
              <button type="button" role="option" aria-selected={e.id === employeeId} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted" onClick={() => { setEmployeeId(e.id); setOpen(false); setQuery(""); }}>
                <EmployeeAvatar name={e.name} src={e.avatar} className="size-6" />
                <span className="min-w-0"><span className="block truncate text-[12px] font-medium" style={{ color: INK }}>{e.name}</span><span className="block truncate text-[12px]" style={{ color: TEXT }}>{e.staffId} · {e.department}</span></span>
              </button>
            </li>
          ))}
          {matches.length === 0 && <li className="p-3 text-center text-[12px]" style={{ color: TEXT }}>No employees found.</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function Timeline({ viewMode }: { viewMode: ViewMode }) {
  const { engine, employeeId, period, focus } = useConcept();
  const records = useMemo(() => engine.byEmployee.get(employeeId) ?? [], [engine, employeeId]);
  const inPeriod = useMemo(() => records.filter(r => inHistoricalPeriod(r, period)), [records, period]);
  const shown = useMemo(() => {
    const list = inPeriod.filter(r => r.category !== "not-employed");
    const today = records.find(r => r.date === DEMO_DATE);
    if (period.to === YESTERDAY && today && today.category !== "not-employed") list.push(today);
    return list.reverse();
  }, [inPeriod, records, period]);
  const summary = useMemo(() => summarise(inPeriod), [inPeriod]);
  const [selected, setSelected] = useState<string | null>(focus.employeeDate ?? null);
  const [correcting, setCorrecting] = useState(false);
  useEffect(() => { if (focus.employeeDate) setSelected(focus.employeeDate); }, [focus.employeeDate]);
  useEffect(() => { if (!selected || !shown.some(r => r.date === selected)) setSelected(shown[0]?.date ?? null); }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  const record = selected ? engine.byKey.get(`${employeeId}|${selected}`) ?? null : null;
  const axis = useMemo(() => axisFor(shown), [shown]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <KpiGrid count={6}>
        <Kpi label="Attendance rate" icon={KpiUserCheck} value={formatPercent(summary.attendanceRate)} sub={`${summary.attended} of ${summary.expected} expected days`} />
        <Kpi label="Punctuality" icon={KpiClock} value={formatPercent(summary.punctualityRate)} sub={`${summary.late} late · avg ${summary.averageLateMinutes ?? 0} min`} />
        <Kpi label="Absences" icon={KpiUserX} value={summary.absent} sub={`${summary.onLeave} leave days not counted`} tone={summary.absent ? S.error : undefined} />
        <Kpi label="Early departures" icon={KpiLogOut} value={summary.earlyDepartures} sub="Left before end − threshold" />
        <Kpi label="Overtime / undertime" icon={KpiTimerReset} value={formatDuration(summary.overtimeMinutes)} sub={`Undertime ${formatDuration(summary.undertimeMinutes)}`} />
        <Kpi label="Missing clock-outs" icon={KpiAlertTriangle} value={summary.missingClockOuts} sub="Open sessions to correct" tone={summary.missingClockOuts ? S.error : undefined} />
      </KpiGrid>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4" style={{ gridTemplateColumns: viewMode === "desktop" ? "minmax(0, 1.4fr) minmax(0, 1fr)" : "1fr" }}>
        <Card>
          <SectionHeader title="Daily attendance" description={`${shown.length} days, newest first${period.to === YESTERDAY ? ", including today so far" : ""}. Select a day to see the details.`} />
          <TimelineLegend />
          {shown.length === 0 ? <div className="mt-3"><EmptyNote>This employee has no attendance days in the selected period.</EmptyNote></div> : (
            <div className="mt-3">
              <div className="grid grid-cols-[150px_1fr_72px] gap-2 pb-1 text-[12px]" style={{ color: TEXT }}><span>Date</span><AxisLabels axis={axis} /><span className="text-right">Worked</span></div>
              <ul className="grid max-h-[560px] gap-1 overflow-y-auto pr-1">
                {shown.map(r => (
                  <li key={r.date}>
                    <button type="button" onClick={() => setSelected(r.date)} className="grid w-full grid-cols-[150px_1fr_72px] items-center gap-2 rounded-md px-1 py-1 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ background: r.date === selected ? C.purple100 : undefined }} aria-pressed={r.date === selected}>
                      <span className="min-w-0"><span className="block text-[12px] font-medium" style={{ color: INK }}>{formatDate(r.date, true).replace(` ${DEMO_DATE.slice(0, 4)}`, "")}{r.isToday && " · today"}</span><StatusChip status={r.status} /></span>
                      <DayTimeline record={r} axis={axis} />
                      <span className="text-right text-[12px] tabular-nums" style={{ color: BODY }}>{r.sessions.length ? formatDuration(r.workedMinutes) : "—"}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
        <Card className="self-start">
          <SectionHeader title={record ? formatDate(record.date, true) : "Day detail"} description={record?.isToday ? `Today is in progress (${formatClock(NOW_MINUTES)} snapshot).` : undefined} />
          {record ? <DayDetail record={record} onCorrect={correctionKinds(record).length ? () => setCorrecting(true) : undefined} /> : <p className="text-[12px]" style={{ color: TEXT }}>Select a day.</p>}
        </Card>
      </div>
      <CorrectionDialog open={correcting} record={record} onClose={() => setCorrecting(false)} />
    </div>
  );
}

function ShiftReportView({ viewMode }: { viewMode: ViewMode }) {
  const { engine, employeeId } = useConcept();
  const [year, setYear] = useState(Number(DEMO_DATE.slice(0, 4)));
  const [monthIndex, setMonthIndex] = useState(Number(DEMO_DATE.slice(5, 7)) - 1);
  const [open, setOpen] = useState<DayRecord | null>(null);
  const employee = engine.employeeById.get(employeeId)!;
  const report = useMemo(() => buildShiftReport(engine, employeeId, year, monthIndex), [engine, employeeId, year, monthIndex]);
  const initials = employee.name.split(" ").map(part => part[0]).join("").slice(0, 2);
  const exportCsv = () => {
    const csv = reportToCsv(report, employee);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `shift-report_${employee.staffId.replace(/\W+/g, "-")}_${year}-${String(monthIndex + 1).padStart(2, "0")}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Shift report exported as CSV");
  };
  const s = report.summary;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-14 items-center justify-center rounded-full text-[18px] font-bold" style={{ background: C.purple100, color: LEAD }} aria-hidden="true">{initials}</span>
            <div>
              <div className="text-[18px] font-bold" style={{ color: INK }}>{employee.name}</div>
              <div className="text-[12px]" style={{ color: TEXT }}>{employee.department} · Shift type: <b style={{ color: INK }}>{report.shiftType}</b></div>
              <div className="text-[12px]" style={{ color: TEXT }}>Reporting month: <b style={{ color: INK }}>{MONTHS_LONG[monthIndex]}</b> · Year: <b style={{ color: INK }}>{year}</b></div>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="grid gap-1"><span className="text-[12px] font-medium" style={{ color: TEXT }}>Month</span>
              <Select value={String(monthIndex)} onValueChange={value => setMonthIndex(Number(value))}><SelectTrigger size="sm" className="h-8 w-36 text-[12px]" aria-label="Report month"><SelectValue /></SelectTrigger>
                <SelectContent>{MONTHS_LONG.map((month, index) => <SelectItem key={month} value={String(index)} className="text-[12px]">{month}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="grid gap-1"><span className="text-[12px] font-medium" style={{ color: TEXT }}>Year</span>
              <Select value={String(year)} onValueChange={value => setYear(Number(value))}><SelectTrigger size="sm" className="h-8 w-24 text-[12px]" aria-label="Report year"><SelectValue /></SelectTrigger>
                <SelectContent>{[Number(DEMO_DATE.slice(0, 4)) - 1, Number(DEMO_DATE.slice(0, 4))].map(y => <SelectItem key={y} value={String(y)} className="text-[12px]">{y}</SelectItem>)}</SelectContent></Select>
            </div>
            <Button type="button" size="sm" className="h-8 text-[12px]" disabled={!report.rows.length} onClick={exportCsv}><Download /> Export CSV</Button>
          </div>
        </div>
        <p className="mt-3 text-[13px]" style={{ color: TEXT }}>Report values match the Timeline and the Attendance Register.{report.coverageNote ? ` ${report.coverageNote}` : ""}</p>
      </Card>
      {report.emptyReason ? <EmptyNote>{report.emptyReason}</EmptyNote> : (
        <>
          <KpiGrid count={6}>
            <Kpi label="Late Arrival Count" icon={KpiClock} value={s.lateArrivals} tone={s.lateArrivals ? S.warning : undefined} />
            <Kpi label="Early Leaves Count" icon={KpiLogOut} value={s.earlyLeaves} />
            <Kpi label="Absences Count" icon={KpiUserX} value={s.absences} tone={s.absences ? S.error : undefined} />
            <Kpi label="Shift Swaps / Changes" icon={KpiRepeat} value={s.swapsChanges} />
            <Kpi label="Undertime Hours" icon={KpiTimerOff} value={formatDuration(s.undertimeMinutes)} />
            <Kpi label="Overtime Hours" icon={KpiTimerReset} value={formatDuration(s.overtimeMinutes)} />
          </KpiGrid>
          <Card padded={false}>
            <div className="border-b border-border p-3"><SectionHeader title="Employee Shift Report" description={`${report.rows.length} days in ${MONTHS_LONG[monthIndex]} ${year}. Select a row to inspect the day.`} /></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1280px]">
                <thead className="border-b border-border bg-muted/30"><tr>{REPORT_COLUMNS.map(column => <th key={column} scope="col" className={`whitespace-nowrap px-3 py-2.5 text-[12px] font-semibold ${["Expected Work Hours", "Break Time", "Actual Work Hours", "Lateness", "Over Time", "Under Time"].includes(column) ? "text-right" : "text-left"}`} style={{ color: INK }}>{column}</th>)}</tr></thead>
                <tbody>
                  {report.rows.map(row => {
                    const cells = reportCells(row);
                    return (
                      <tr key={row.shiftDate} className="cursor-pointer border-b border-border hover:bg-muted/30" onClick={() => setOpen(row.record)}>
                        {cells.map((value, index) => index === 5
                          ? <Td key={index}><StatusChip status={row.record.status} /></Td>
                          : <Td key={index} align={index >= 6 && index <= 11 ? "right" : "left"} className={index === 1 || index === 2 ? "whitespace-nowrap" : ""}>{value}</Td>)}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
      <EmployeeDrawer open={Boolean(open)} employeeId={open?.employeeId ?? null} date={open?.date ?? null} onClose={() => setOpen(null)} />
    </div>
  );
}

export function EmployeePage({ viewMode }: { viewMode: ViewMode }) {
  const { engine, employeeId, focus, period } = useConcept();
  const [view, setView] = useState<"timeline" | "report">(focus.employeeView ?? "timeline");
  useEffect(() => { if (focus.employeeView) setView(focus.employeeView); }, [focus.employeeView]);
  const employee = engine.employeeById.get(employeeId)!;
  const assignment = assignmentOn(engine.index, employeeId, DEMO_DATE);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <EmployeeAvatar name={employee.name} src={employee.avatar} className="size-12" />
            <div>
              <div className="text-[16px] font-bold" style={{ color: INK }}>{employee.name}</div>
              <div className="text-[12px]" style={{ color: TEXT }}>{employee.staffId} · {employee.jobRole} · {employee.department} · {employee.branch}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <FlagChip label={employee.category} /><FlagChip label={employee.workArrangement} />
                <FlagChip label={assignment ? `Usual shift: ${shiftLabel(SHIFT_TEMPLATES[assignment.templateId])}` : "No shift assigned"} tone={assignment ? "info" : "warning"} />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2"><EmployeePicker /><Segmented label="Employee view" value={view} onChange={setView} options={[{ value: "timeline", label: "Attendance Timeline" }, { value: "report", label: "Shift Report" }]} /></div>
        </div>
        {view === "timeline" && <p className="mt-2 text-[13px]" style={{ color: TEXT }}>Showing {formatShortDate(period.from)} – {formatShortDate(period.to)}. Change the period in Filters.</p>}
      </Card>
      {view === "timeline" ? <Timeline viewMode={viewMode} /> : <ShiftReportView viewMode={viewMode} />}
    </div>
  );
}
