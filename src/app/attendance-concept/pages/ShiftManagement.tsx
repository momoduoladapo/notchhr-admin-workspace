// Shift Management, rebuilt from the NotchHR Test environment (attendance/ShiftManagementPage): Month and Year
// selects, the Overall cards (Total Shifts Setup, Total Regular Setup, Total Call-in Shifts, Total Approved
// Swap/Change Requests), the Attendance Status and Approval Rate donuts, Overtime vs Undertime, and the tabs
// All Shift Policies, Call-in Shift and Change/Swap Request, with the View Template (now with Edit) and Delete dialogs.
// Data is the Concept's: schedule patterns from Create Shift Template, the roster shifts employees are assigned to,
// call-in shifts from Create Call In Shift and day records from the attendance engine. The Concept has no swap/change
// requests, so that tab and the Approval Rate donut show their empty states. Calendar & Assignment is a tab of the
// Attendance List, as in the Test environment. Create Shift Template and Create Call In Shift are in the page header.
import { useMemo, useState } from "react";
import { CalendarClock, CalendarPlus, Check, Eye, Pencil, PhoneCall, Repeat, Trash2, X } from "lucide-react";
import { CardTip } from "../../components/CardTip";
import { DonutChart } from "../../lib/charts";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../../components/ui/alert-dialog";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { TableCell, TableRow } from "../../components/ui/table";
import { toast } from "../../lib/toast";
import { C, type ViewMode } from "../../tokens";
import { ColumnChart, DataTable, EmptyState, MonthSelect, SearchBox, SectionTitle, StatusPill, Surface, TabBar, TablePagination, YearSelect, cardGrid, cellText, usePagination } from "../../attendance/attendanceUi";
import { RowActions } from "../../attendance/AttendanceListPage";
import { TEMPLATE_LIST, shiftLabel, shiftTimes } from "../data/shifts";
import { MONTHS_LONG, formatDate, formatShortDate } from "../calc/format";
import { DEMO_DATE, resolveSchedule } from "../calc/schedule";
import { useConcept } from "../state/conceptStore";
import { ALL_EMPLOYEES, WEEKDAY_NAMES, WEEKDAY_ORDER, clock12, useShiftSetup, type ScheduleTemplate } from "../state/shiftSetup";
import { Kpi, KpiGrid, SectionHeader, TEXT } from "../ui/kit";

export type ShiftManagementTab = "policies" | "call-in" | "requests";

/** The tooltip of the tabbed card, one per tab. */
const TAB_TIPS: Record<ShiftManagementTab, { label: string; text: string }> = {
  policies: { label: "All Shift Policies", text: "A list of all the work times. Each line is one shift. Press the three dots on a line to open it." },
  "call-in": { label: "Call-in Shift", text: "People asked to work at an extra time. “Pending” means nobody has said yes or no yet. Press the three dots to answer." },
  requests: { label: "Change/Swap Request", text: "When someone asks to change or swap a shift, it will be listed here so you can say yes or no. There are none yet." },
};

const NOT_ASSIGNED = "Not Assigned";
const PIE_COLOURS = [C.purple, C.magenta, C.tertiary200];
const pad = (n: number) => String(n).padStart(2, "0");
const monthEnd = (year: number, monthIndex: number) => `${year}-${pad(monthIndex + 1)}-${pad(new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate())}`;
const round1 = (n: number) => Math.round(n * 10) / 10;

/** One row of All Shift Policies: a schedule pattern (editable) or a roster shift in use (view only). */
type Policy = {
  id: string; name: string; type: string; shiftFor: string; categoryName: string; createdAt: string | null;
  times: string; assignments: string; pattern: ScheduleTemplate | null;
};

function patternTimes(pattern: ScheduleTemplate) {
  const days = WEEKDAY_ORDER.filter(day => pattern.workDays.includes(day));
  const first = days[0];
  const same = days.every(day => pattern.times[day]?.start === pattern.times[first]?.start && pattern.times[day]?.end === pattern.times[first]?.end);
  return first === undefined ? "No work days" : same ? `${clock12(pattern.times[first]?.start ?? "")} – ${clock12(pattern.times[first]?.end ?? "")}` : "Varies by day";
}

function DonutPanel({ title, info, data, emptyMessage, centre }: { title: string; info: string; data: Array<{ name: string; value: number }>; emptyMessage: string; centre?: string }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <Surface>
      <SectionTitle title={title} info={info} />
      {total === 0 ? <div className="h-[200px]"><EmptyState message={emptyMessage} height="h-full" /></div> : (
        <div className="flex h-[200px] items-center gap-3">
          <div className="relative h-full min-w-0 flex-1">
            <div className="flex h-full items-center justify-center">
              <DonutChart data={data.map((item, index) => ({ ...item, color: PIE_COLOURS[index % PIE_COLOURS.length] }))} size={170} innerRadius={50} outerRadius={76} gap={2} valueLabel="records" textColor={TEXT} />
            </div>
            {centre && <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[16px] font-bold" style={{ color: TEXT }}>{centre}</span>}
          </div>
          <ul className="grid gap-1.5 text-[10px]" style={{ color: TEXT }}>
            {data.map((item, index) => <li key={item.name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: PIE_COLOURS[index % PIE_COLOURS.length] }} />{item.name}: <strong>{item.value.toLocaleString()}</strong></li>)}
          </ul>
        </div>
      )}
    </Surface>
  );
}

function CallInTab({ viewMode }: { viewMode: ViewMode }) {
  const { engine } = useConcept();
  const { callIns, setCallInStatus } = useShiftSetup();
  const pages = usePagination(callIns);
  return (
    <>
      <DataTable headers={["#", "Employee Name", "Department", "Date", "Start Time", "End Time", "Reason For Call In", "Status", "Action"]} minWidth={960} rowCount={callIns.length}
        emptyMessage="No call-in shifts found" emptyDetail="Use Create Call In Shift to call an employee in outside their usual shift. Requests are listed here for approval.">
        {pages.pageRows.map((item, index) => {
          const employee = engine.employeeById.get(item.employeeId);
          return (
            <TableRow key={item.id}>
              <TableCell className="px-4 text-[10px]">{pages.offset + index + 1}</TableCell>
              <TableCell {...cellText(true)}>{employee?.name ?? "Unknown employee"}</TableCell>
              <TableCell {...cellText()}>{employee?.department ?? ""}</TableCell>
              <TableCell {...cellText()}>{formatShortDate(item.date)}</TableCell>
              <TableCell {...cellText()}>{clock12(item.start)}</TableCell>
              <TableCell {...cellText()}>{clock12(item.end)}</TableCell>
              <TableCell className="max-w-[240px] truncate text-[10px]" title={item.reason}>{item.reason || "—"}</TableCell>
              <TableCell><StatusPill tone={item.status === "Approved" ? "success" : item.status === "Declined" ? "error" : "warning"}>{item.status}</StatusPill></TableCell>
              <TableCell className="px-4 text-right">
                {item.status === "Pending" ? (
                  <RowActions label={`Actions for ${employee?.name ?? "call-in shift"}`} items={[
                    { label: "Approve", icon: Check, onSelect: () => { setCallInStatus(item.id, "Approved"); toast.success("Call-in shift approved."); } },
                    { label: "Decline", icon: X, destructive: true, onSelect: () => { setCallInStatus(item.id, "Declined"); toast.success("Call-in shift declined."); } },
                  ]} />
                ) : <span className="text-[10px]" style={{ color: TEXT }}>—</span>}
              </TableCell>
            </TableRow>
          );
        })}
      </DataTable>
      <TablePagination pagination={pages} viewMode={viewMode} />
    </>
  );
}

export function ShiftManagement({ viewMode, tab, onTabChange, onEditTemplate }: { viewMode: ViewMode; tab: ShiftManagementTab; onTabChange: (tab: ShiftManagementTab) => void; onCreateTemplate?: () => void; onEditTemplate: (id: string) => void }) {
  const { engine } = useConcept();
  const { templates, callIns, deleteTemplate } = useShiftSetup();
  const [year, setYear] = useState(Number(DEMO_DATE.slice(0, 4)));
  const [monthIndex, setMonthIndex] = useState(Number(DEMO_DATE.slice(5, 7)) - 1);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [viewing, setViewing] = useState<Policy | null>(null);
  const [deleting, setDeleting] = useState<string[] | null>(null);
  const prefix = `${year}-${pad(monthIndex + 1)}`;
  const end = monthEnd(year, monthIndex);

  // Employees on each roster shift today, from the shift assignments. Inactive employees keep their old assignment in
  // the records but do not work, so they are not counted (the Attendance Overview counts the same people).
  const inUse = useMemo(() => {
    const counts = new Map<string, number>();
    engine.dataset.employees.forEach(e => { if (engine.byKey.get(`${e.id}|${DEMO_DATE}`)?.category === "not-employed") return; const t = resolveSchedule(engine.index, e.id, DEMO_DATE).assignment?.templateId; if (t) counts.set(t, (counts.get(t) ?? 0) + 1); });
    return counts;
  }, [engine]);

  const allPolicies = useMemo<Policy[]>(() => [
    ...templates.map(pattern => ({
      id: pattern.id, name: pattern.name, type: pattern.type, shiftFor: pattern.appliesTo === ALL_EMPLOYEES ? "Employees" : "Department",
      categoryName: pattern.appliesTo === ALL_EMPLOYEES ? NOT_ASSIGNED : pattern.appliesTo, createdAt: pattern.createdAt, times: patternTimes(pattern),
      assignments: "Not yet assigned on the roster", pattern,
    })),
    ...TEMPLATE_LIST.map(template => ({
      id: `roster:${template.id}`, name: shiftLabel(template), type: template.rota ? "Rotational" : "Regular", shiftFor: "Employees", categoryName: NOT_ASSIGNED,
      createdAt: null, times: shiftTimes(template), assignments: `${(inUse.get(template.id) ?? 0).toLocaleString()} employees today`, pattern: null,
    })),
  ], [templates, inUse]);

  const figures = useMemo(() => {
    const setUp = allPolicies.filter(policy => !policy.createdAt || policy.createdAt <= end);
    const status = { "On Time": 0, Late: 0, Absent: 0 };
    let overtime = 0, undertime = 0;
    for (const record of engine.days) {
      if (!record.historical || !record.date.startsWith(prefix)) continue;
      if (record.status === "On time") status["On Time"] += 1; else if (record.status === "Late") status.Late += 1; else if (record.status === "Absent") status.Absent += 1;
      overtime += record.overtimeMinutes; undertime += record.undertimeMinutes;
    }
    return {
      totalShifts: setUp.length,
      regular: setUp.filter(policy => policy.type === "Regular").length,
      callIn: callIns.filter(item => item.date.startsWith(prefix)).length,
      status: Object.entries(status).map(([name, value]) => ({ name, value })),
      overUnder: [{ name: "Overtime", value: round1(overtime / 60) }, { name: "Undertime", value: round1(undertime / 60) }],
    };
  }, [allPolicies, callIns, engine, prefix, end]);

  const policies = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? allPolicies.filter(policy => [policy.name, policy.type, policy.shiftFor, policy.categoryName].some(value => value.toLowerCase().includes(query))) : allPolicies;
  }, [allPolicies, search]);
  const selectable = policies.filter(policy => policy.pattern);
  const policyPages = usePagination(policies);
  const requestPages = usePagination<never>([]);
  const allSelected = selectable.length > 0 && selectable.every(policy => selected.includes(policy.id));
  const policyActions = (policy: Policy) => policy.pattern ? [
    { label: "View Template", icon: Eye, onSelect: () => setViewing(policy) },
    { label: "Edit Template", icon: Pencil, onSelect: () => onEditTemplate(policy.id) },
    { label: "Delete Template", icon: Trash2, destructive: true, onSelect: () => setDeleting([policy.id]) },
  ] : [{ label: "View Template", icon: Eye, onSelect: () => setViewing(policy) }];
  const pattern = viewing?.pattern ?? null;
  const policyText = (p: ScheduleTemplate["lateness"], afterLabel: string, unit: string) => p.enabled
    ? `${afterLabel} ${p.after} ${unit} · after ${p.escalationThreshold} time(s): ${p.penalty === "Salary Deduction" ? `salary deduction of ${p.deductionAmount}${p.deductionIsPercentage ? "%" : ""}` : `${p.disciplinaryType} (disciplinary action)`}`
    : "Not enabled";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11.5px]" style={{ color: TEXT }}>Shift setup and requests for {MONTHS_LONG[monthIndex]} {year}.</p>
        <div className="flex items-center gap-2">
          <MonthSelect value={monthIndex} onChange={setMonthIndex} />
          <YearSelect value={year} onChange={setYear} />
        </div>
      </div>

      <section className="grid gap-3" aria-label="Overall">
        <SectionHeader title="Overall" />
        <KpiGrid count={4}>
          <Kpi surface="overview" label="Total Shifts Setup" value={figures.totalShifts} icon={CalendarClock} info="How many work times (shifts) you have. It counts the ones you made up to this month and the ones people already use." />
          <Kpi surface="overview" label="Total Regular Setup" value={figures.regular} icon={CalendarPlus} info="Shifts that stay the same every week, like Monday to Friday, 8 to 5." />
          <Kpi surface="overview" label="Total Call-in Shifts" value={figures.callIn} icon={PhoneCall} info="How many times people were asked to come in outside their normal work time this month. Every request counts, even if the answer was no." />
          <Kpi surface="overview" label="Total Approved Swap/Change Requests" value={0} icon={Repeat} info="How many times people were allowed to swap or change a shift. It shows 0 because swaps are not being recorded yet." />
        </KpiGrid>
      </section>

      <div className="grid gap-4" style={cardGrid(viewMode, 3)}>
        <DonutPanel title="Attendance Status" info="How people came to work this month. Each number counts work days: on time, late, or missed. A bigger colour means more days." data={figures.status} emptyMessage="No attendance data for this month" />
        <DonutPanel title="Approval Rate for Swap/Change Requests" info="This will show how many people who asked to swap or change a shift got a yes. It is empty because requests are not being recorded yet." data={[]} emptyMessage="No swap/change requests for this month" />
        <Surface>
          <SectionTitle title="Overtime vs Undertime" info="Overtime is extra time people worked. Undertime is time they missed from their shift. Both are in hours. The taller bar is the bigger one." />
          <div className="h-[200px]">
            {figures.overUnder.every(item => item.value === 0) ? <EmptyState message="No overtime or undertime for this month" height="h-full" /> : (
              <ColumnChart data={figures.overUnder} valueLabel="hours" colours={[C.purple, C.magenta]} />
            )}
          </div>
        </Surface>
      </div>

      <Surface className="relative [&_[role=tablist]]:pr-11">
        <span className="absolute right-0 top-0 z-10 flex h-[42px] w-10 items-center justify-center rounded-tr-xl bg-white"><CardTip label={TAB_TIPS[tab].label}>{TAB_TIPS[tab].text}</CardTip></span>
        <div className="-mx-4 -mt-4 mb-4">
          <TabBar<ShiftManagementTab> label="Shift Management" active={tab} onChange={onTabChange}
            tabs={[{ id: "policies", label: "All Shift Policies", count: allPolicies.length }, { id: "call-in", label: "Call-in Shift", count: callIns.length }, { id: "requests", label: "Change/Swap Request", count: 0 }]} />
        </div>

        {tab === "policies" && (
          <>
            <div className={`mb-3 flex flex-wrap ${viewMode === "mobile" ? "flex-col items-stretch" : "items-center justify-between"} gap-2`}>
              <SearchBox value={search} onChange={value => { setSearch(value); policyPages.setPage(1); }} placeholder="Search shift policies" viewMode={viewMode} />
              {selected.length > 0 && <Button type="button" variant="outline" size="sm" className="text-xs" onClick={() => setDeleting(selected)}><Trash2 /> Delete Selected ({selected.length})</Button>}
            </div>
            <DataTable
              headers={["#", <Checkbox key="all" aria-label="Select all shift policies" checked={allSelected} disabled={selectable.length === 0} onCheckedChange={checked => setSelected(checked ? selectable.map(policy => policy.id) : [])} />, "Template Name", "Type", "Shift For", "Category Name", "Date Created", "Action"]}
              minWidth={920} rowCount={policies.length}
              emptyMessage={allPolicies.length ? "No shift policies match your search" : "No shift policies found"}
              emptyDetail={allPolicies.length ? undefined : "Use Create Shift Template to set up a shift policy."}>
              {policyPages.pageRows.map((policy, index) => (
                <TableRow key={policy.id} data-state={selected.includes(policy.id) ? "selected" : undefined}>
                  <TableCell className="px-4 text-[10px]">{policyPages.offset + index + 1}</TableCell>
                  <TableCell>{policy.pattern
                    ? <Checkbox aria-label={`Select ${policy.name}`} checked={selected.includes(policy.id)} onCheckedChange={checked => setSelected(current => checked ? [...current, policy.id] : current.filter(id => id !== policy.id))} />
                    : <Checkbox aria-label={`${policy.name} is a roster shift and cannot be deleted`} disabled checked={false} />}</TableCell>
                  <TableCell {...cellText(true)}>{policy.name}</TableCell>
                  <TableCell {...cellText()}>{policy.type}</TableCell>
                  <TableCell {...cellText()}>{policy.shiftFor}</TableCell>
                  <TableCell {...cellText()}>{policy.categoryName}</TableCell>
                  <TableCell {...cellText()}>{policy.createdAt ? formatShortDate(policy.createdAt) : "Roster shift"}</TableCell>
                  <TableCell className="px-4 text-right"><RowActions label={`Actions for ${policy.name}`} items={policyActions(policy)} /></TableCell>
                </TableRow>
              ))}
            </DataTable>
            <TablePagination pagination={policyPages} viewMode={viewMode} />
          </>
        )}

        {tab === "call-in" && <CallInTab viewMode={viewMode} />}

        {tab === "requests" && (
          <>
            <DataTable headers={["#", "Employee Name", "Request Type", "Shift Date", "Requested Shift", "Date Requested", "Status", "Action"]} minWidth={900} rowCount={0}
              emptyMessage="No change/swap requests found" emptyDetail="Requests submitted by employees appear here for approval.">
              {null}
            </DataTable>
            <TablePagination pagination={requestPages} viewMode={viewMode} />
          </>
        )}
      </Surface>

      <Dialog open={Boolean(viewing)} onOpenChange={open => { if (!open) setViewing(null); }}>
        <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Shift Template</DialogTitle>
            <DialogDescription className="text-xs">{viewing?.name}</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="grid gap-2 rounded-xl border border-border p-4 text-xs" style={{ color: TEXT }}>
              {([
                ["Type", viewing.type], ["Shift For", viewing.shiftFor], ["Category Name", viewing.categoryName],
                ["Shift Times", viewing.times], ["Date Created", viewing.createdAt ? formatDate(viewing.createdAt) : "Roster shift"], ["Assignments", viewing.assignments],
                ...(pattern ? [
                  ["Work Days", WEEKDAY_ORDER.filter(day => pattern.workDays.includes(day)).map(day => `${WEEKDAY_NAMES[day].slice(0, 3)} ${clock12(pattern.times[day]?.start ?? "")} – ${clock12(pattern.times[day]?.end ?? "")}`).join(", ") || "None"],
                  ["Break Time", `${pattern.breakMinutes} minute(s)`],
                  ["Auto Clock Out", pattern.autoClockOut ? "Enabled" : "Disabled"],
                  ["Lateness Policy", policyText(pattern.lateness, "Grace period", "minute(s)")],
                  ["Absent Policy", policyText(pattern.absence, "Absent after", "hour(s)")],
                  ["Overtime Policy", pattern.overtime.enabled ? `After ${pattern.overtime.thresholdMinutes} minute(s) · rate ${pattern.overtime.rate}${pattern.overtime.isPercentage ? "%" : ""} · ${pattern.overtime.approval} approval` : "Not enabled"],
                  ["Early Clock-In Policy", pattern.earlyClockIn.restrict ? `Restricted · ${pattern.earlyClockIn.bufferMinutes} minute(s) buffer` : "Not restricted"],
                ] : []),
              ] as Array<[string, string]>).map(([label, value]) => <div key={label} className="flex justify-between gap-4"><span>{label}</span><span className="text-right font-semibold">{value}</span></div>)}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setViewing(null)}>Close</Button>
            {pattern && <Button type="button" onClick={() => { const id = pattern.id; setViewing(null); onEditTemplate(id); }}><Pencil /> Edit</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={Boolean(deleting)} onOpenChange={open => { if (!open) setDeleting(null); }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting && deleting.length > 1 ? `${deleting.length} Shift Templates` : "Shift Template"}?</AlertDialogTitle>
            <AlertDialogDescription>This removes the shift template only. Roster assignments are not affected.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (deleting) {
                deleting.forEach(id => deleteTemplate(id));
                setSelected(current => current.filter(id => !deleting.includes(id)));
                toast.success(deleting.length > 1 ? "Shift templates deleted." : "Shift template deleted.");
              }
              setDeleting(null);
            }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
