// Employee Shift Report, following the NotchHR test reference (Figma "Employee Shift Report" modal): a header with
// Month, Year, timezone and Export; the employee card (initials, name, job role, Department, Shift Type); four count
// cards (Late Arrival Count, Early Leaves Count, Absences count, Shift Swaps /Changes); Undertime and Overtime hours;
// and the shift table (#, Shift Date, Scheduled Shift, Clock In, Clock Out, Status, Expected Work Hours, Break Time,
// Actual Work Hours, Lateness, Over Time, Under Time, Report Type).
// Every figure comes from calc/report.ts (buildShiftReport), which reads the same day records as every other screen,
// and Export writes exactly the rows shown (reportToCsv).
import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { CardTip } from "../../components/CardTip";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { toast } from "../../lib/toast";
import { C, S } from "../../tokens";
import { MONTHS_LONG } from "../calc/format";
import { REPORT_COLUMNS, buildShiftReport, reportCells, reportToCsv } from "../calc/report";
import { useConcept } from "../state/conceptStore";
import { FILTER_YEARS } from "../state/conceptStore";
import { StatusChip, TEXT } from "./kit";

/** The attendance data's timezone (the snapshot is recorded in Africa/Lagos). Times are not converted to other zones. */
const TIMEZONE = "(UTC+01:00) Africa/Lagos";
const RIGHT = new Set(["Expected Work Hours", "Break Time", "Actual Work Hours", "Lateness", "Over Time", "Under Time"]);

/** "8h 30m" → "8hrs 30mins 0s", the reference's hour-figure format. */
function hoursText(minutes: number) {
  return `${Math.floor(minutes / 60)}hrs ${minutes % 60}mins 0s`;
}

function CountCard({ value, label, color, info }: { value: number; label: string; color: string; info: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-white px-3 py-3">
      <span className="flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 text-[16px] font-bold text-white" style={{ background: color }}>{value.toLocaleString()}</span>
      <span className="text-[12px]" style={{ color: TEXT }}>{label} <CardTip label={label}>{info}</CardTip></span>
    </div>
  );
}

function HoursCard({ minutes, label, color, info }: { minutes: number; label: string; color: string; info: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-white px-3 py-3">
      <span className="whitespace-nowrap rounded-md px-2.5 py-1 text-[13px] font-bold text-white" style={{ background: color }}>{hoursText(minutes)}</span>
      <span className="text-[12px]" style={{ color: TEXT }}>{label} <CardTip label={label}>{info}</CardTip></span>
    </div>
  );
}

/**
 * Opens for one employee. `initialMonth` ("YYYY-MM") is the month shown first, e.g. the month of the row that was
 * clicked; the Month and Year selects change it.
 */
export function EmployeeShiftReportDialog({ employeeId, initialMonth, onClose }: { employeeId: number | null; initialMonth: string; onClose: () => void }) {
  const { engine } = useConcept();
  const [year, setYear] = useState(Number(initialMonth.slice(0, 4)));
  const [monthIndex, setMonthIndex] = useState(Number(initialMonth.slice(5, 7)) - 1);
  // Each opening starts on the month it was opened for.
  useEffect(() => { if (employeeId !== null) { setYear(Number(initialMonth.slice(0, 4))); setMonthIndex(Number(initialMonth.slice(5, 7)) - 1); } }, [employeeId, initialMonth]);
  const employee = employeeId === null ? null : engine.employeeById.get(employeeId) ?? null;
  const report = useMemo(() => (employee ? buildShiftReport(engine, employee.id, year, monthIndex) : null), [engine, employee, year, monthIndex]);
  const initials = employee ? employee.name.split(" ").filter(Boolean).map(part => part[0]).join("").slice(0, 2).toUpperCase() : "";
  const years = FILTER_YEARS.includes(year) ? FILTER_YEARS : [...FILTER_YEARS, year].sort();

  const exportCsv = () => {
    if (!employee || !report) return;
    const url = URL.createObjectURL(new Blob([reportToCsv(report, employee)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `shift-report_${employee.staffId.replace(/\W+/g, "-")}_${year}-${String(monthIndex + 1).padStart(2, "0")}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success(`Shift report for ${employee.name} exported as CSV`);
  };

  const s = report?.summary;
  return (
    <Dialog open={Boolean(employee)} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] gap-0 overflow-hidden p-0 font-['Poppins'] sm:max-w-[min(1100px,calc(100vw-2rem))]">
        {employee && report && s && (
          <div className="flex max-h-[calc(100vh-2rem)] min-w-0 flex-col">
            <DialogHeader className="flex-shrink-0 border-b border-border bg-white px-5 py-4 pr-12 text-left">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <DialogTitle className="text-[18px] font-medium" style={{ color: TEXT }}>Employee Shift Report</DialogTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={String(monthIndex)} onValueChange={value => setMonthIndex(Number(value))}>
                    <SelectTrigger size="sm" className="h-8 w-32 text-[12px]" aria-label="Report month"><SelectValue /></SelectTrigger>
                    <SelectContent className="font-['Poppins']">{MONTHS_LONG.map((month, index) => <SelectItem key={month} value={String(index)} className="text-[12px]">{month}</SelectItem>)}</SelectContent>
                  </Select>
                  <Select value={String(year)} onValueChange={value => setYear(Number(value))}>
                    <SelectTrigger size="sm" className="h-8 w-24 text-[12px]" aria-label="Report year"><SelectValue /></SelectTrigger>
                    <SelectContent className="font-['Poppins']">{years.map(y => <SelectItem key={y} value={String(y)} className="text-[12px]">{y}</SelectItem>)}</SelectContent>
                  </Select>
                  <Select value={TIMEZONE}>
                    <SelectTrigger size="sm" className="h-8 w-56 text-[12px]" aria-label="Report timezone" title="Attendance times are recorded in this timezone."><SelectValue /></SelectTrigger>
                    <SelectContent className="font-['Poppins']"><SelectItem value={TIMEZONE} className="text-[12px]">{TIMEZONE}</SelectItem></SelectContent>
                  </Select>
                  <Button type="button" size="sm" className="h-8 text-[12px]" disabled={!report.rows.length} onClick={exportCsv}><Download /> Export</Button>
                </div>
              </div>
              <DialogDescription className="sr-only">Shift report for {employee.name}, {MONTHS_LONG[monthIndex]} {year}.</DialogDescription>
            </DialogHeader>

            <div className="grid min-h-0 min-w-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-3 overflow-y-auto p-4" style={{ background: C.bg }}>
              {/* Employee card */}
              <section aria-label="Employee" className="flex min-w-0 items-center gap-4 rounded-lg border border-border bg-white p-4">
                <span className="flex size-14 flex-shrink-0 items-center justify-center rounded-full text-[20px] font-semibold" style={{ background: C.magenta100, color: C.magenta }} aria-hidden="true">{initials}</span>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold" style={{ color: TEXT }}>{employee.name} <CardTip label="this report">All about this person’s work in the month you picked. In the table below, each line is one day.</CardTip></div>
                  <div className="text-[11px]" style={{ color: TEXT }}>{employee.jobRole || "N/A"}</div>
                  <div className="mt-2 text-[11px]" style={{ color: TEXT }}><b>Department:</b> {employee.department || "N/A"}</div>
                  <div className="text-[11px]" style={{ color: TEXT }}><b>Shift Type:</b> {report.shiftType}</div>
                </div>
              </section>

              {/* Counts */}
              <section aria-label="Counts" className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <CountCard value={s.lateArrivals} label="Late Arrival Count" info="How many days this person came to work late this month." color={S.success} />
                <CountCard value={s.earlyLeaves} label="Early Leaves Count" info="How many days this person went home before their shift ended." color={S.warning} />
                <CountCard value={s.absences} label="Absences count" info="How many days this person should have worked but did not come. Agreed time off is not counted." color={C.magenta} />
                <CountCard value={s.swapsChanges} label="Shift Swaps /Changes" info="How many days this person’s work time was swapped or changed." color={S.error} />
              </section>
              <section aria-label="Hours" className="flex min-w-0 flex-wrap gap-3">
                <HoursCard minutes={s.undertimeMinutes} label="Undertime Hours" info="Time this person missed from their shifts this month, like leaving early. A smaller number is better." color={S.info} />
                <HoursCard minutes={s.overtimeMinutes} label="Overtime Hours" info="Extra time this person worked this month, on top of their normal shifts." color={C.tertiary} />
              </section>

              {(report.emptyReason || report.coverageNote) && <p className="text-[12px]" style={{ color: TEXT }} role="status">{report.emptyReason ?? report.coverageNote}</p>}

              {/* Shift table */}
              <div className="min-w-0 overflow-x-auto rounded-lg border border-border bg-white">
                <table className="w-full min-w-[1280px]" aria-label={`Shift report, ${employee.name}, ${MONTHS_LONG[monthIndex]} ${year}`}>
                  <thead className="border-b border-border"><tr>{REPORT_COLUMNS.map(column => (
                    <th key={column} scope="col" className={`whitespace-nowrap border-r border-border px-3 py-2.5 text-[11px] font-semibold last:border-r-0 ${RIGHT.has(column) ? "text-right" : "text-left"}`} style={{ color: TEXT }}>{column}</th>
                  ))}</tr></thead>
                  <tbody>
                    {report.rows.length === 0 ? (
                      <tr><td colSpan={REPORT_COLUMNS.length} className="px-3 py-8 text-center text-[12px]" style={{ color: TEXT }}>No shifts in {MONTHS_LONG[monthIndex]} {year}.</td></tr>
                    ) : report.rows.map(row => (
                      <tr key={row.shiftDate} className="border-b border-border last:border-b-0">
                        {reportCells(row).map((value, index) => index === 5
                          ? <td key={index} className="px-3 py-2"><StatusChip status={row.record.status} /></td>
                          : <td key={index} className={`px-3 py-2 text-[11px] ${index >= 6 && index <= 11 ? "whitespace-nowrap text-right tabular-nums" : index === 1 || index === 2 ? "whitespace-nowrap" : ""}`} style={{ color: TEXT }}>{value}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
