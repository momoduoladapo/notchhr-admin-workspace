// The Attendance Overview's module summaries: Attendance Issues, Shift Management and Devices, each with a few figures
// and a link to its page. Figures come only from what those pages hold:
//  · Issues: the Attendance Issues page's own rows and review statuses, for the filters' people and month.
//  · Shifts: today's roster (shift assignments) for the filters' people.
//  · Devices: the Devices List, as a total and by device type. It records each device's details only and never connects
//    to the device, so whether one is on, off or needs attention is not known; the card says so.
import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, CalendarClock, MonitorSmartphone, ShieldAlert } from "lucide-react";
import { CardTip } from "../../components/CardTip";
import { DEVICE_TYPES, useAttendance } from "../../attendance/attendanceData";
import { DEMO_DATE, NOW_MINUTES, resolveSchedule } from "../calc/schedule";
import { inPopulation } from "../calc/metrics";
import { useIssueRows } from "../pages/AttendanceIssues";
import { useConcept } from "../state/conceptStore";
import { Card, LEAD, TEXT } from "./kit";

type Figure = { label: string; value: number };

function SummaryCard({ title, description, info, icon: Icon, to, linkText, figures, note }: { title: string; description: string; info: string; icon: React.ElementType; to: string; linkText: string; figures: Figure[]; note?: string }) {
  return (
    <Card className="relative flex flex-col">
      <div className="mb-2 flex items-start gap-2.5">
        <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-md bg-muted"><Icon className="size-4" style={{ color: TEXT }} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h3 className="flex items-center gap-1 text-[14px] font-semibold leading-tight" style={{ color: TEXT }}>{title} <CardTip label={title}>{info}</CardTip></h3>
          <p className="mt-0.5 text-[12px]" style={{ color: TEXT }}>{description}</p>
        </div>
      </div>
      {/* Rows in a narrow card; side by side when the card spans the page (tablets). */}
      <div className="@container flex-1">
        <dl className="grid @[34rem]:auto-cols-fr @[34rem]:grid-flow-col @[34rem]:gap-4">
          {figures.map(figure => (
            <div key={figure.label} className="flex items-center justify-between gap-3 border-b border-border py-1.5 last:border-b-0 @[34rem]:flex-col-reverse @[34rem]:items-start @[34rem]:justify-end @[34rem]:gap-0.5 @[34rem]:border-b-0">
              <dt className="text-[12px]" style={{ color: TEXT }}>{figure.label}</dt>
              <dd className="text-[16px] font-bold leading-tight tabular-nums" style={{ color: TEXT }}>{figure.value.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
        {note && <p className="mt-1.5 text-[12px]" style={{ color: TEXT }}>{note}</p>}
      </div>
      {/* The link covers the whole card; the tooltip sits above it. */}
      <Link to={to} className="mt-2 inline-flex items-center gap-1 self-start rounded text-[12px] font-semibold after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring" style={{ color: LEAD }}>{linkText} <ArrowRight className="size-3.5" aria-hidden="true" /></Link>
    </Card>
  );
}

/** `month` is the filters' month, YYYY-MM; `monthText` names it. */
export function ModuleSummaryCards({ month, monthText }: { month: string; monthText: string }) {
  const { engine, population, todayRecords } = useConcept();
  const { state } = useAttendance();
  const issueRows = useIssueRows();

  const issues = useMemo(() => {
    const rows = issueRows.filter(row => { const employee = engine.employeeById.get(row.employeeId); return row.date.startsWith(month) && employee && inPopulation(employee, population); });
    const count = (status: string) => rows.filter(row => row.status === status).length;
    return { open: count("Open"), review: count("Under Review"), resolved: count("Resolved") };
  }, [issueRows, engine, population, month]);

  const shifts = useMemo(() => {
    const inUse = new Set<string>(), running = new Set<string>();
    let assigned = 0;
    for (const record of todayRecords) {
      const assignment = resolveSchedule(engine.index, record.employeeId, DEMO_DATE).assignment;
      if (assignment) { assigned += 1; inUse.add(assignment.templateId); }
      if (record.category === "scheduled" && record.shift && record.shift.start <= NOW_MINUTES && NOW_MINUTES < record.shift.end) running.add(record.shift.id);
    }
    return { templates: inUse.size, assigned, unassigned: todayRecords.length - assigned, running: running.size };
  }, [todayRecords, engine]);

  const deviceTypes = [...DEVICE_TYPES.map(type => ({ label: type as string, value: state.devices.filter(device => device.deviceType === type).length })), { label: "Type not set", value: state.devices.filter(device => !device.deviceType).length }].filter(item => item.value > 0);

  return (
    <div className="@container">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @[60rem]:grid-cols-3" data-module-summaries>
        <SummaryCard title="Attendance Issues" icon={ShieldAlert} to="/attendance-concept/attendance-issues" linkText="View Attendance Issues" description={`${monthText}.`}
          info="Problems like coming late or forgetting to clock out. Open means nobody has looked yet. Under Review means someone has started. Resolved means it is finished."
          figures={[{ label: "Open issues", value: issues.open }, { label: "Under Review", value: issues.review }, { label: "Resolved", value: issues.resolved }]} />
        <SummaryCard title="Shift Management" icon={CalendarClock} to="/attendance-concept/shift-management" linkText="View Shift Management" description="Active employees, today."
          info="A shift is a work time. Templates in use are the work times people have today. Some people have no work time yet. Running now means the work time has started and not ended."
          figures={[{ label: "Shift templates in use", value: shifts.templates }, { label: "Employees with a shift template", value: shifts.assigned }, { label: "Employees without a template", value: shifts.unassigned }, { label: "Shift templates running now", value: shifts.running }]} />
        <SummaryCard title="Devices" icon={MonitorSmartphone} to="/attendance-concept/devices-list" linkText="View Devices List" description="Clock-in devices, whole organisation."
          info="The machines people use to clock in. We know how many there are, but not yet if they are on, off or broken."
          figures={[{ label: "Registered devices", value: state.devices.length }, ...deviceTypes]}
          note={`${state.devices.length ? "" : "No devices have been added yet. "}Device status is not recorded.`} />
      </div>
    </div>
  );
}
