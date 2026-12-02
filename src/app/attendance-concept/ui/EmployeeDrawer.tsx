import { useMemo, useState } from "react";
import { ArrowRight, History, Wrench } from "lucide-react";
import { EmployeeAvatar } from "../../components/EmployeeAvatar";
import { Button } from "../../components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import type { DayRecord } from "../data/types";
import { formatClock, formatDate, formatDuration, formatPercent, formatShortDate } from "../calc/format";
import { inHistoricalPeriod, summarise } from "../calc/metrics";
import { DEMO_DATE, assignmentOn } from "../calc/schedule";
import { SHIFT_TEMPLATES, shiftLabel, shiftTimes } from "../data/shifts";
import { useConcept } from "../state/conceptStore";
import { CorrectionDialog, correctionKinds } from "./CorrectionDialog";
import { AxisLabels, DayTimeline, axisFor } from "./DayTimeline";
import { BODY, FlagChip, INK, STATUS_META, StatusChip, TEXT } from "./kit";

export function flagLabels(record: DayRecord): Array<{ label: string; tone: "warning" | "error" | "info" | "neutral" }> {
  const flags: Array<{ label: string; tone: "warning" | "error" | "info" | "neutral" }> = [];
  if (record.flags.late) flags.push({ label: `Late ${record.lateMinutes} min`, tone: "warning" });
  if (record.flags.earlyDeparture) flags.push({ label: `Left ${record.earlyMinutes} min early`, tone: "warning" });
  if (record.flags.missingClockOut) flags.push({ label: "Missing clock-out", tone: "error" });
  if (record.flags.overtime) flags.push({ label: `Overtime ${formatDuration(record.overtimeMinutes)}`, tone: "info" });
  if (record.flags.undertime) flags.push({ label: `Undertime ${formatDuration(record.undertimeMinutes)}`, tone: "warning" });
  if (record.flags.unscheduledWork) flags.push({ label: "Unscheduled work", tone: "neutral" });
  if (record.flags.holidayWork) flags.push({ label: "Holiday work", tone: "neutral" });
  if (record.flags.restDayWork) flags.push({ label: "Rest-day work", tone: "neutral" });
  if (record.corrected) flags.push({ label: "Corrected", tone: "info" });
  return flags;
}

/** Selected-day detail: schedule, sessions, breaks, hours and flags. */
export function DayDetail({ record, onCorrect }: { record: DayRecord; onCorrect?: () => void }) {
  const axis = axisFor([record]);
  const flags = flagLabels(record);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2"><StatusChip status={record.status} /><span className="text-[12px]" style={{ color: TEXT }}>{STATUS_META[record.status].hint}</span></div>
        {onCorrect && <Button type="button" size="sm" variant="soft" className="h-8 text-[12px]" onClick={onCorrect}><Wrench /> Correct</Button>}
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
        <div><dt style={{ color: TEXT }}>Shift</dt><dd className="font-semibold" style={{ color: INK }}>{record.shift ? <>{record.shift.name}, {shiftTimes(record.shift)}{record.overridden && <span className="block text-[12px] font-normal">{record.overridden.kind === "Swap" ? "Swapped with a colleague for this day" : "Changed for this day only"}</span>}</> : record.status === "Rest day" ? "Day off" : record.status === "Public holiday" ? record.holidayName : "No shift assigned"}</dd></div>
        <div><dt style={{ color: TEXT }}>Scheduled hours</dt><dd className="font-semibold tabular-nums" style={{ color: INK }}>{record.expectedMinutes ? formatDuration(record.expectedMinutes) : "—"}</dd></div>
        <div><dt style={{ color: TEXT }}>Worked</dt><dd className="font-semibold tabular-nums" style={{ color: INK }}>{formatDuration(record.workedMinutes)}{record.hasOpenSession && <span className="block text-[12px] font-normal">Not complete until the clock-out is added</span>}</dd></div>
        <div><dt style={{ color: TEXT }}>Breaks</dt><dd className="font-semibold tabular-nums" style={{ color: INK }}>{formatDuration(record.breakMinutes)}</dd></div>
        {record.leaveType && <div><dt style={{ color: TEXT }}>Leave</dt><dd className="font-semibold" style={{ color: INK }}>{record.leaveType}</dd></div>}
      </dl>
      <div>
        <AxisLabels axis={axis} />
        <DayTimeline record={record} axis={axis} height={26} />
      </div>
      {record.sessions.length > 0 ? (
        <div>
          <h4 className="mb-1 text-[13px] font-semibold" style={{ color: INK }}>Clock times</h4>
          <ol className="grid gap-1 text-[13px]" style={{ color: BODY }} aria-label="Clock times">
            {[...record.sessions].sort((a, b) => a.inAt - b.inAt).map((session, i, list) => (
              <li key={session.id}>
                {i > 0 && list[i - 1].outAt !== null && <span className="mb-1 block pl-3 text-[12px]" style={{ color: TEXT }}>Break, {formatDuration(session.inAt - list[i - 1].outAt!)}</span>}
                <span className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border px-3 py-1.5">
                  <span className="tabular-nums">In <b>{formatClock(session.inAt)}</b> · Out <b>{session.outAt === null ? (record.flags.missingClockOut ? "missing" : "still clocked in") : formatClock(session.outAt)}</b>{session.simulatedCorrection && " · corrected"}</span>
                  <span className="text-[12px]" style={{ color: TEXT }}>{session.source}</span>
                </span>
              </li>
            ))}
          </ol>
          {record.sessions.length > 1 && <p className="mt-1 text-[12px]" style={{ color: TEXT }}>The person clocked out and back in during the day, usually for a break. This is still one shift.</p>}
        </div>
      ) : <p className="text-[13px]" style={{ color: TEXT }}>No clock-ins on this day.</p>}
      {flags.length > 0 && <div className="flex flex-wrap gap-1.5">{flags.map(flag => <FlagChip key={flag.label} label={flag.label} tone={flag.tone} />)}</div>}
    </div>
  );
}

export function EmployeeDrawer({ open, employeeId, date, onClose }: { open: boolean; employeeId: number | null; date: string | null; onClose: () => void }) {
  const { engine, period, corrections, go, setEmployeeId } = useConcept();
  const [correcting, setCorrecting] = useState(false);
  const employee = employeeId !== null ? engine.employeeById.get(employeeId) : undefined;
  const records = useMemo(() => (employeeId !== null ? engine.byEmployee.get(employeeId) ?? [] : []), [engine, employeeId]);
  const record = date && employeeId !== null ? engine.byKey.get(`${employeeId}|${date}`) ?? null : null;
  const summary = useMemo(() => summarise(records.filter(r => inHistoricalPeriod(r, period))), [records, period]);
  const recent = useMemo(() => records.filter(r => r.category !== "not-employed" && (!date || r.date <= date)).slice(-14), [records, date]);
  const history = corrections.filter(item => item.employeeId === employeeId && item.kind !== "Shift planner change").sort((a, b) => b.seq - a.seq);
  if (!employee) return null;
  const assignment = assignmentOn(engine.index, employee.id, date ?? DEMO_DATE);
  return (
    <Sheet open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <SheetContent side="right" className="w-full overflow-y-auto font-['Poppins'] sm:max-w-[520px]">
        <SheetHeader className="border-b border-border">
          <div className="flex items-center gap-3">
            <EmployeeAvatar name={employee.name} src={employee.avatar} className="size-11" />
            <div className="min-w-0">
              <SheetTitle className="text-[16px]" style={{ color: INK }}>{employee.name}</SheetTitle>
              <SheetDescription className="text-[12px]">{employee.staffId} · {employee.jobRole}</SheetDescription>
            </div>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
            <div><dt style={{ color: TEXT }}>Department</dt><dd style={{ color: INK }}>{employee.department}</dd></div>
            <div><dt style={{ color: TEXT }}>Branch</dt><dd style={{ color: INK }}>{employee.branch}</dd></div>
            <div><dt style={{ color: TEXT }}>Employment type</dt><dd style={{ color: INK }}>{employee.category} · {employee.workArrangement}</dd></div>
            <div><dt style={{ color: TEXT }}>Usual shift</dt><dd style={{ color: INK }}>{assignment ? shiftLabel(SHIFT_TEMPLATES[assignment.templateId]) : "No shift assigned"}</dd></div>
          </dl>
        </SheetHeader>
        <div className="grid gap-5 p-4">
          <section>
            <h3 className="mb-2 text-[13px] font-semibold" style={{ color: INK }}>Attendance summary · {formatShortDate(period.from)} – {formatShortDate(period.to)}</h3>
            <div className="grid grid-cols-3 gap-2 text-[12px]">
              {[["Attendance", formatPercent(summary.attendanceRate)], ["Punctuality", formatPercent(summary.punctualityRate)], ["Expected days", String(summary.expected)], ["Late", String(summary.late)], ["Absent", String(summary.absent)], ["Overtime", formatDuration(summary.overtimeMinutes)]].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-border p-2"><div style={{ color: TEXT }}>{label}</div><div className="text-[15px] font-semibold tabular-nums" style={{ color: INK }}>{value}</div></div>
              ))}
            </div>
          </section>
          {record && (
            <section>
              <h3 className="mb-2 text-[13px] font-semibold" style={{ color: INK }}>{formatDate(record.date, true)}</h3>
              <DayDetail record={record} onCorrect={correctionKinds(record).length ? () => setCorrecting(true) : undefined} />
            </section>
          )}
          <section>
            <h3 className="mb-2 text-[13px] font-semibold" style={{ color: INK }}>Recent pattern (last {recent.length} days)</h3>
            <ul className="flex flex-wrap gap-1" aria-label="Recent days">
              {recent.map(r => {
                const meta = STATUS_META[r.status];
                return <li key={r.date} className="inline-flex min-w-12 flex-col items-center gap-0.5 rounded-md px-1 py-1 text-[12px]" style={{ background: meta.bg, color: meta.fg }} title={`${formatDate(r.date, true)}: ${r.status}`}><meta.icon className="size-3.5" aria-hidden="true" /><span>{formatShortDate(r.date)}</span><span className="sr-only">{r.status}</span></li>;
              })}
            </ul>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[12px]" style={{ color: TEXT }}>
              {[...new Set(recent.map(r => r.status))].map(status => { const meta = STATUS_META[status]; return <span key={status} className="inline-flex items-center gap-1"><meta.icon className="size-3.5" style={{ color: meta.fg }} aria-hidden="true" />{status}</span>; })}
            </div>
          </section>
          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: INK }}><History className="size-4" /> Correction history</h3>
            {history.length === 0 ? <p className="text-[12px]" style={{ color: TEXT }}>No corrections for this employee.</p> : (
              <ul className="grid gap-2">
                {history.map(item => (
                  <li key={item.id} className="rounded-lg border border-border p-2 text-[12px]" style={{ color: BODY }}>
                    <div className="font-semibold" style={{ color: INK }}>{item.kind} · {formatDate(item.date)}</div>
                    {item.before !== undefined && item.after !== undefined && <div>{formatClock(item.before ?? null)} → {formatClock(item.after ?? null)}</div>}
                    <div style={{ color: TEXT }}>Reason: {item.reason}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <Button type="button" variant="outline" onClick={() => { setEmployeeId(employee.id); onClose(); go("employee", { employeeDate: date, employeeView: "timeline" }); }}>Open full timeline and shift report <ArrowRight /></Button>
        </div>
        <CorrectionDialog open={correcting} record={record} onClose={() => setCorrecting(false)} />
      </SheetContent>
    </Sheet>
  );
}
