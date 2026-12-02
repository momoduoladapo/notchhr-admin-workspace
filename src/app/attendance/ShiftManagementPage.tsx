import { useMemo, useState } from "react";
import { CalendarClock, CalendarPlus, Check, Eye, PhoneCall, Pencil, Repeat, Trash2, X } from "lucide-react";
import { DonutChart } from "../lib/charts";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { TableCell, TableRow } from "../components/ui/table";
import { toast } from "../lib/toast";
import { C, S, type ViewMode } from "../tokens";
import {
  ATTENDANCE_TODAY, MONTHS, NOT_ASSIGNED, daysInMonth, formatDay, formatTime, isoDay, minutesOf, pad, round1, shiftLength,
  todayParts, useAttendance, workedHours, type AttendanceState, type ShiftTemplate,
} from "./attendanceData";
import { ColumnChart, DataTable, EmptyState, MonthSelect, OverallSection, PageFrame, SearchBox, SectionTitle, StatusPill, Surface, TEXT, TabBar, TablePagination, YearSelect, cardGrid, cellText, usePagination } from "./attendanceUi";
import { RowActions } from "./AttendanceListPage";
import { shiftTimes } from "./shiftDialogs";

export type ShiftTab = "policies" | "call-in" | "requests";

// Figures for the selected month, all derived from the attendance store.
function monthFigures(state: AttendanceState, year: number, monthIndex: number) {
  const prefix = `${year}-${pad(monthIndex + 1)}`;
  const periodEnd = isoDay(year, monthIndex, daysInMonth(year, monthIndex));
  const templatesByEnd = state.templates.filter(template => template.createdAt <= periodEnd);
  const templates = new Map(state.templates.map(template => [template.id, template]));
  const scheduled = state.assignments.filter(item => item.date.startsWith(prefix) && item.date <= ATTENDANCE_TODAY);
  const status = { "On Time": 0, Late: 0, Absent: 0 };
  let overtime = 0;
  let undertime = 0;
  for (const assignment of scheduled) {
    const template = templates.get(assignment.templateId);
    const record = state.records.find(item => item.employeeId === assignment.employeeId && item.date === assignment.date);
    if (!record) { if (assignment.date < ATTENDANCE_TODAY) status.Absent += 1; continue; }
    if (template && minutesOf(record.timeIn) > minutesOf(template.start)) status.Late += 1; else status["On Time"] += 1;
    if (template && record.timeOut) {
      const diff = workedHours(record) - shiftLength(template);
      if (diff > 0) overtime += diff; else undertime += -diff;
    }
  }
  const requests = state.swapRequests.filter(item => item.requestedOn.startsWith(prefix));
  const approval = { Approved: 0, Declined: 0, Pending: 0 };
  requests.forEach(item => { approval[item.status] += 1; });
  const decided = approval.Approved + approval.Declined;
  return {
    totalShifts: templatesByEnd.length,
    regular: templatesByEnd.filter(template => template.type === "Regular").length,
    callIn: templatesByEnd.filter(template => template.type === "Call-in").length,
    approvedRequests: approval.Approved,
    status: Object.entries(status).map(([name, value]) => ({ name, value })),
    approval: Object.entries(approval).map(([name, value]) => ({ name, value })),
    approvalRate: decided ? Math.round((approval.Approved / decided) * 100) : 0,
    overUnder: [{ name: "Overtime", value: round1(overtime) }, { name: "Undertime", value: round1(undertime) }],
  };
}

const PIE_COLOURS = [C.purple, C.magenta, C.tertiary200];

function DonutPanel({ title, data, emptyMessage, centre }: { title: string; data: Array<{ name: string; value: number }>; emptyMessage: string; centre?: string }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <Surface>
      <SectionTitle title={title} />
      {total === 0 ? <div className="h-[200px]"><EmptyState message={emptyMessage} height="h-full" /></div> : (
        <div className="flex h-[200px] items-center gap-3">
          <div className="relative h-full min-w-0 flex-1">
            <div className="flex h-full items-center justify-center">
              <DonutChart data={data.map((item, index) => ({ ...item, color: PIE_COLOURS[index % PIE_COLOURS.length] }))} size={170} innerRadius={50} outerRadius={76} gap={2} valueLabel="records" textColor={TEXT} />
            </div>
            {centre && <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[16px] font-bold" style={{ color: TEXT }}>{centre}</span>}
          </div>
          <ul className="grid gap-1.5 text-[10px]" style={{ color: TEXT }}>
            {data.map((item, index) => <li key={item.name} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: PIE_COLOURS[index % PIE_COLOURS.length] }} />{item.name}: <strong>{item.value}</strong></li>)}
          </ul>
        </div>
      )}
    </Surface>
  );
}

export function ShiftManagementPage({ viewMode, onModuleHome, onCreateTemplate, onEditTemplate, tab, onTabChange, navigationControl, horizontalNavigation }: {
  viewMode: ViewMode;
  onModuleHome: () => void;
  onCreateTemplate: () => void;
  onEditTemplate: (template: ShiftTemplate) => void;
  tab: ShiftTab;
  onTabChange: (tab: ShiftTab) => void;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const { state, update } = useAttendance();
  const today = todayParts();
  const [year, setYear] = useState(today.year);
  const [monthIndex, setMonthIndex] = useState(today.monthIndex);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [viewing, setViewing] = useState<ShiftTemplate | null>(null);
  const [deleting, setDeleting] = useState<string[] | null>(null);
  const figures = useMemo(() => monthFigures(state, year, monthIndex), [state, year, monthIndex]);
  const nameOf = (id: string) => state.roster.find(employee => employee.id === id)?.name ?? "Unknown employee";
  const policies = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? state.templates.filter(template => [template.name, template.type, template.shiftFor, template.categoryName].some(value => value.toLowerCase().includes(query))) : state.templates;
  }, [state.templates, search]);
  const callIns = state.templates.filter(template => template.type === "Call-in");
  const policyPages = usePagination(policies);
  const callInPages = usePagination(callIns);
  const requestPages = usePagination(state.swapRequests);
  const allSelected = policies.length > 0 && policies.every(template => selected.includes(template.id));
  const templateActions = (template: ShiftTemplate) => [
    { label: "View Template", icon: Eye, onSelect: () => setViewing(template) },
    { label: "Edit Template", icon: Pencil, onSelect: () => onEditTemplate(template) },
    { label: "Delete Template", icon: Trash2, destructive: true, onSelect: () => setDeleting([template.id]) },
  ];
  const usage = (ids: string[]) => state.assignments.filter(item => ids.includes(item.templateId)).length;

  return (
    <PageFrame
      crumb="Shift Management"
      onModuleHome={onModuleHome}
      title="Shift Management"
      description={`Shift setup and requests for ${MONTHS[monthIndex]} ${year}.`}
      actions={<>
        <MonthSelect value={monthIndex} onChange={setMonthIndex} />
        <YearSelect value={year} onChange={setYear} />
        <Button type="button" size="sm" className="h-8 text-[10px]" onClick={onCreateTemplate}><CalendarPlus /> Create Shift Template</Button>
      </>}
      viewMode={viewMode}
      navigationControl={navigationControl}
      horizontalNavigation={horizontalNavigation}
    >
      <OverallSection viewMode={viewMode} cards={[
        { label: "Total Shifts Setup", value: figures.totalShifts, icon: CalendarClock, background: C.purple100, color: C.purple },
        { label: "Total Regular Setup", value: figures.regular, icon: CalendarPlus, background: S.info50, color: S.info },
        { label: "Total Call-in Shifts", value: figures.callIn, icon: PhoneCall, background: S.warning50, color: S.warning },
        { label: "Total Approved Swap/Change Requests", value: figures.approvedRequests, icon: Repeat, background: S.success50, color: S.success },
      ]} />

      <div className="grid gap-4" style={cardGrid(viewMode, 3)}>
        <DonutPanel title="Attendance Status" data={figures.status} emptyMessage="No attendance data for this month" />
        <DonutPanel title="Approval Rate for Swap/Change Requests" data={figures.approval} emptyMessage="No swap/change requests for this month" centre={`${figures.approvalRate}%`} />
        <Surface>
          <SectionTitle title="Overtime vs Undertime" />
          <div className="h-[200px]">
            {figures.overUnder.every(item => item.value === 0) ? <EmptyState message="No overtime or undertime for this month" height="h-full" /> : (
              <ColumnChart data={figures.overUnder} valueLabel="hours" colours={[C.purple, C.magenta]} />
            )}
          </div>
        </Surface>
      </div>

      <Surface>
        <div className="-mx-4 -mt-4 mb-4">
          <TabBar<ShiftTab> label="Shift Management" active={tab} onChange={onTabChange} tabs={[{ id: "policies", label: "All Shift Policies", count: state.templates.length }, { id: "call-in", label: "Call-in Shift", count: callIns.length }, { id: "requests", label: "Change/Swap Request", count: state.swapRequests.length }]} />
        </div>

        {tab === "policies" && (
          <>
            <div className={`mb-3 flex flex-wrap ${viewMode === "mobile" ? "flex-col items-stretch" : "items-center justify-between"} gap-2`}>
              <SearchBox value={search} onChange={value => { setSearch(value); policyPages.setPage(1); }} placeholder="Search shift policies" viewMode={viewMode} />
              {selected.length > 0 && <Button type="button" variant="outline" size="sm" className="text-xs" onClick={() => setDeleting(selected)}><Trash2 /> Delete Selected ({selected.length})</Button>}
            </div>
            <DataTable
              headers={["#", <Checkbox key="all" aria-label="Select all shift policies" checked={allSelected} disabled={policies.length === 0} onCheckedChange={checked => setSelected(checked ? policies.map(template => template.id) : [])} />, "Template Name", "Type", "Shift For", "Category Name", "Date Created", "Action"]}
              minWidth={920}
              rowCount={policies.length}
              emptyMessage={state.templates.length ? "No shift policies match your search" : "No shift policies found"}
              emptyDetail={state.templates.length ? undefined : "Use Create Shift Template to set up a shift policy."}
            >
              {policyPages.pageRows.map((template, index) => (
                <TableRow key={template.id} data-state={selected.includes(template.id) ? "selected" : undefined}>
                  <TableCell className="px-4 text-[10px]">{policyPages.offset + index + 1}</TableCell>
                  <TableCell><Checkbox aria-label={`Select ${template.name}`} checked={selected.includes(template.id)} onCheckedChange={checked => setSelected(current => checked ? [...current, template.id] : current.filter(id => id !== template.id))} /></TableCell>
                  <TableCell {...cellText(true)}>{template.name}</TableCell>
                  <TableCell {...cellText()}>{template.type}</TableCell>
                  <TableCell {...cellText()}>{template.shiftFor}</TableCell>
                  <TableCell {...cellText()}>{template.categoryName || NOT_ASSIGNED}</TableCell>
                  <TableCell {...cellText()}>{formatDay(template.createdAt)}</TableCell>
                  <TableCell className="px-4 text-right"><RowActions label={`Actions for ${template.name}`} items={templateActions(template)} /></TableCell>
                </TableRow>
              ))}
            </DataTable>
            <TablePagination pagination={policyPages} viewMode={viewMode} />
          </>
        )}

        {tab === "call-in" && (
          <>
            <DataTable
              headers={["#", "Template Name", "Shift For", "Category Name", "Shift Start", "Shift End", "Date Created", "Action"]}
              minWidth={880}
              rowCount={callIns.length}
              emptyMessage="No call-in shifts found"
              emptyDetail="Shift templates created with the Call-in type appear here."
            >
              {callInPages.pageRows.map((template, index) => (
                <TableRow key={template.id}>
                  <TableCell className="px-4 text-[10px]">{callInPages.offset + index + 1}</TableCell>
                  <TableCell {...cellText(true)}>{template.name}</TableCell>
                  <TableCell {...cellText()}>{template.shiftFor}</TableCell>
                  <TableCell {...cellText()}>{template.categoryName || NOT_ASSIGNED}</TableCell>
                  <TableCell {...cellText()}>{formatTime(template.start)}</TableCell>
                  <TableCell {...cellText()}>{formatTime(template.end)}</TableCell>
                  <TableCell {...cellText()}>{formatDay(template.createdAt)}</TableCell>
                  <TableCell className="px-4 text-right"><RowActions label={`Actions for ${template.name}`} items={templateActions(template)} /></TableCell>
                </TableRow>
              ))}
            </DataTable>
            <TablePagination pagination={callInPages} viewMode={viewMode} />
          </>
        )}

        {tab === "requests" && (
          <>
            <DataTable
              headers={["#", "Employee Name", "Request Type", "Shift Date", "Requested Shift", "Date Requested", "Status", "Action"]}
              minWidth={900}
              rowCount={state.swapRequests.length}
              emptyMessage="No change/swap requests found"
              emptyDetail="Requests submitted by employees appear here for approval."
            >
              {requestPages.pageRows.map((request, index) => (
                <TableRow key={request.id}>
                  <TableCell className="px-4 text-[10px]">{requestPages.offset + index + 1}</TableCell>
                  <TableCell {...cellText(true)}>{nameOf(request.employeeId)}</TableCell>
                  <TableCell {...cellText()}>{request.requestType}</TableCell>
                  <TableCell {...cellText()}>{formatDay(request.shiftDate)}</TableCell>
                  <TableCell {...cellText()}>{request.requestedShift}</TableCell>
                  <TableCell {...cellText()}>{formatDay(request.requestedOn)}</TableCell>
                  <TableCell><StatusPill tone={request.status === "Approved" ? "success" : request.status === "Declined" ? "error" : "warning"}>{request.status}</StatusPill></TableCell>
                  <TableCell className="px-4 text-right">
                    {request.status === "Pending" ? (
                      <RowActions label={`Actions for ${nameOf(request.employeeId)}'s request`} items={[
                        { label: "Approve", icon: Check, onSelect: () => { update("swapRequests", current => current.map(item => item.id === request.id ? { ...item, status: "Approved" } : item)); toast.success("Request approved."); } },
                        { label: "Decline", icon: X, destructive: true, onSelect: () => { update("swapRequests", current => current.map(item => item.id === request.id ? { ...item, status: "Declined" } : item)); toast.success("Request declined."); } },
                      ]} />
                    ) : <span className="text-[10px]" style={{ color: TEXT }}>—</span>}
                  </TableCell>
                </TableRow>
              ))}
            </DataTable>
            <TablePagination pagination={requestPages} viewMode={viewMode} />
          </>
        )}
      </Surface>

      <Dialog open={Boolean(viewing)} onOpenChange={open => { if (!open) setViewing(null); }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Shift Template</DialogTitle>
            <DialogDescription className="text-xs">{viewing?.name}</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="grid gap-2 rounded-xl border border-border p-4 text-xs" style={{ color: TEXT }}>
              {[
                ["Type", viewing.type], ["Shift For", viewing.shiftFor], ["Category Name", viewing.categoryName || NOT_ASSIGNED],
                ["Shift Times", shiftTimes(viewing)], ["Date Created", formatDay(viewing.createdAt)], ["Assignments", String(usage([viewing.id]))],
              ].map(([label, value]) => <div key={label} className="flex justify-between gap-4"><span>{label}</span><span className="text-right font-semibold">{value}</span></div>)}
            </div>
          )}
          <DialogFooter><Button type="button" variant="outline" onClick={() => setViewing(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={Boolean(deleting)} onOpenChange={open => { if (!open) setDeleting(null); }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting && deleting.length > 1 ? `${deleting.length} Shift Templates` : "Shift Template"}?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting && usage(deleting) > 0 ? `${usage(deleting)} calendar assignment${usage(deleting) === 1 ? "" : "s"} using ${deleting.length > 1 ? "these templates" : "this template"} will also be removed.` : "This removes the shift template only."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (deleting) {
                update("templates", current => current.filter(template => !deleting.includes(template.id)));
                update("assignments", current => current.filter(item => !deleting.includes(item.templateId)));
                setSelected(current => current.filter(id => !deleting.includes(id)));
                toast.success(deleting.length > 1 ? "Shift templates deleted." : "Shift template deleted.");
              }
              setDeleting(null);
            }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageFrame>
  );
}
