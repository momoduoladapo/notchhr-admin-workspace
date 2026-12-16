// NotchHR Confirmation module at /confirmation: the existing Confirmation experience, rebuilt from the Figma captures
// (file section 96:14553, 16 frames). Three pages, as in the source menu: Dashboard, Policies and Evaluations. It uses
// the Employee navigation shell and the shared module components, like Attendance, Events and Volunteering.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { ChevronDown, ClipboardList, Eye, FileText, LayoutDashboard, UserCheck, UserRound, Users, UserX } from "lucide-react";
import { Button } from "../components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { C, type ViewMode } from "../tokens";
import { TODAY, fullName } from "../workforce";
import { EmptyState, SearchBox, StatCard, StatusPill, Surface, TabBar, TablePagination, cardGrid, cellText, usePagination } from "../attendance/attendanceUi";
import { RowActions } from "../attendance/AttendanceListPage";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { EventsFrame } from "../events/eventsUi";
import { formatDate } from "../volunteering/volunteeringData";
import { dueByMonth, dueYears, matches, policyScope, useConfirmation, useConfirmationEmployees } from "./confirmationData";
import { ConfirmationDialogs, type ConfirmationDialog } from "./confirmationDialogs";
import { ChartLegend, StatisticsChart } from "./StatisticsChart";

export type ConfirmationPage = "dashboard" | "policies" | "evaluations";
export type EvaluationTab = "questions" | "pending" | "confirmed" | "unconfirmed";
export const CONFIRMATION_NAV: Array<NavigationItem & { id: ConfirmationPage }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "policies", label: "Policies", icon: FileText },
  { id: "evaluations", label: "Evaluations", icon: ClipboardList },
];
export const confirmationPageFromPath = (path: string): ConfirmationPage => {
  const slug = path.split("/").filter(Boolean)[1];
  return CONFIRMATION_NAV.find(item => item.id === slug)?.id ?? "dashboard";
};

const TEXT = C.tertiary400;
const ANY = "any";
type PageProps = { viewMode: ViewMode; openDialog: (dialog: ConfirmationDialog) => void };

// ─── Shared table pieces ──────────────────────────────────────────────────────
function RecordsTable({ headers, rowCount, emptyMessage, minWidth = 900, children }: { headers: string[]; rowCount: number; emptyMessage: string; minWidth?: number; children?: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <Table style={{ minWidth }}>
        <TableHeader><TableRow>{headers.map(header => <TableHead key={header} className={`text-[10px] ${header === "#" ? "w-10 px-3" : ""}`}>{header}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {children}
          {rowCount === 0 && <TableRow><TableCell colSpan={headers.length} className="p-0"><EmptyState message={emptyMessage} /></TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );
}

type Filters = { search: string; status: string; score: string };
const NO_FILTERS: Filters = { search: "", status: ANY, score: "" };
/** Pages that start again at 1 when the rows per page or the results change. */
function useListPages<T>(rows: T[], pageSize: number) {
  const pagination = usePagination(rows, pageSize);
  const { setPage } = pagination;
  useEffect(() => setPage(1), [pageSize, rows.length, setPage]);
  return pagination;
}
export function useFilters() {
  const [draft, setDraft] = useState(NO_FILTERS);
  const [applied, setApplied] = useState(NO_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  return { draft, setDraft, applied, setApplied, pageSize, setPageSize };
}

/** The source toolbar: rows per page, Search, By Status or "> By Score", then Filter (applies) and X (clears). */
export function Toolbar({ filters, viewMode, statuses, byScore }: { filters: ReturnType<typeof useFilters>; viewMode: ViewMode; statuses?: string[]; byScore?: boolean }) {
  const { draft, setDraft, applied, setApplied, pageSize, setPageSize } = filters;
  const changed = JSON.stringify([draft, applied]) !== JSON.stringify([NO_FILTERS, NO_FILTERS]);
  const clear = () => { setDraft(NO_FILTERS); setApplied(NO_FILTERS); };
  return (
    <form className={`flex flex-wrap items-center gap-2 ${viewMode === "mobile" ? "w-full flex-col items-stretch" : ""}`} onSubmit={event => { event.preventDefault(); setApplied(draft); }}>
      <Select value={String(pageSize)} onValueChange={value => setPageSize(Number(value))}>
        <SelectTrigger size="sm" className="w-20 text-xs" aria-label="Rows per page"><SelectValue /></SelectTrigger>
        <SelectContent>{[10, 25, 50].map(size => <SelectItem key={size} value={String(size)} className="text-xs">{size}</SelectItem>)}</SelectContent>
      </Select>
      <SearchBox value={draft.search} onChange={search => setDraft({ ...draft, search })} placeholder="Search" viewMode={viewMode} />
      {statuses && (
        <Select value={draft.status} onValueChange={status => setDraft({ ...draft, status })}>
          <SelectTrigger size="sm" className="w-44 text-xs" aria-label="By Status"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value={ANY} className="text-xs">By Status</SelectItem>{statuses.map(status => <SelectItem key={status} value={status} className="text-xs">{status}</SelectItem>)}</SelectContent>
        </Select>
      )}
      {byScore && (
        <span className="flex items-center gap-1.5">
          <span className="text-xs font-semibold" style={{ color: TEXT }} aria-hidden="true">&gt;</span>
          <Input type="number" value={draft.score} onChange={e => setDraft({ ...draft, score: e.target.value })} placeholder="By Score" aria-label="By Score, greater than" className="h-8 w-32 text-xs" />
        </span>
      )}
      <Button type="submit" size="sm" variant="soft" className="h-8 text-xs">Filter</Button>
      <Button type="button" size="sm" className="h-8 px-3 text-xs text-white hover:opacity-90" style={{ background: C.magenta }} aria-label="Clear filters" disabled={!changed} onClick={clear}>X</Button>
    </form>
  );
}

/** The source "Action" menu of the Confirmed Employees tables. The captures show it closed, so its items are not known. */
export function ActionMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button type="button" size="sm" className="h-8 gap-1 text-xs text-white hover:opacity-90" style={{ background: C.magenta }}>Action <ChevronDown /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="font-['Poppins']"><DropdownMenuItem className="text-xs" disabled>No actions available</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
  );
}

function ConfirmedTable({ viewMode, status }: { viewMode: ViewMode; status: boolean }) {
  const filters = useFilters();
  const pagination = useListPages<never>([], filters.pageSize);
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><Toolbar filters={filters} viewMode={viewMode} byScore /><ActionMenu /></div>
      <RecordsTable headers={["#", "Employee Name", "Date of Confirmation", "Department", "Job Role", ...(status ? ["Status"] : []), "Overall Score", "Confirmation Feedback"]} rowCount={0} emptyMessage="No confirmed employees found" />
      <TablePagination pagination={pagination as never} viewMode={viewMode} />
    </>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ viewMode }: PageProps) {
  const { total, due, confirmed, pending } = useConfirmationEmployees();
  const [year, setYear] = useState(Number(TODAY.slice(0, 4)));
  const none = Array<number>(12).fill(0);
  return (
    <>
      <Surface variant="overview">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Analytics</h2>
          <Select value={String(year)} onValueChange={value => setYear(Number(value))}>
            <SelectTrigger size="sm" className="w-24 text-xs" aria-label="Year"><SelectValue placeholder="Year" /></SelectTrigger>
            <SelectContent>{dueYears(due).map(option => <SelectItem key={option} value={String(option)} className="text-xs">{option}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="grid gap-4" style={cardGrid(viewMode)}>
          <StatCard surface="overview" label="Total Employees" value={total} icon={Users} viewMode={viewMode} />
          <StatCard surface="overview" label="Total Employees Due" value={due.length} icon={UserRound} viewMode={viewMode} />
          <StatCard surface="overview" label="Confirmed Employee" value={confirmed.length} icon={UserCheck} viewMode={viewMode} />
          <StatCard surface="overview" label="Pending Confirmation" value={pending.length} icon={UserX} viewMode={viewMode} />
        </div>
      </Surface>
      <Surface variant="overview">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Employee Statistics Chart</h2>
          <ChartLegend />
        </div>
        <StatisticsChart year={year} data={{ confirmed: none, pending: none, due: dueByMonth(due, year) }} />
      </Surface>
      <Surface>
        <h2 className="mb-3 text-[13px] font-bold" style={{ color: C.tertiary800 }}>Confirmed Employees</h2>
        <ConfirmedTable viewMode={viewMode} status={false} />
      </Surface>
    </>
  );
}

// ─── Policies ─────────────────────────────────────────────────────────────────
function Policies({ viewMode, openDialog }: PageProps) {
  const { policies } = useConfirmation();
  const filters = useFilters();
  const rows = policies.filter(policy => { const scope = policyScope(policy.appliesTo); return matches(filters.applied.search, scope.appliesTo, scope.for); });
  const pagination = useListPages(rows, filters.pageSize);
  return (
    <Surface>
      <div className="mb-3"><Toolbar filters={filters} viewMode={viewMode} /></div>
      <RecordsTable headers={["#", "Applies To", "For", "Next Review Date", "Actions"]} rowCount={rows.length} emptyMessage={policies.length ? "No policies match your search" : "No policies found"} minWidth={640}>
        {pagination.pageRows.map((policy, index) => {
          const scope = policyScope(policy.appliesTo);
          return (
            <TableRow key={policy.id}>
              <TableCell className="px-3 text-[10px]">{pagination.offset + index + 1}</TableCell>
              <TableCell {...cellText(true)}>{scope.appliesTo}</TableCell>
              <TableCell {...cellText()}>{scope.for}</TableCell>
              <TableCell {...cellText()}>{formatDate(policy.nextReviewDate)}</TableCell>
              <TableCell><RowActions label={`Actions for policy ${index + 1}`} items={[{ label: "View", icon: Eye, onSelect: () => openDialog({ kind: "view-policy", policy }) }]} /></TableCell>
            </TableRow>
          );
        })}
      </RecordsTable>
      <TablePagination pagination={pagination as never} viewMode={viewMode} />
    </Surface>
  );
}

// ─── Evaluations ──────────────────────────────────────────────────────────────
function QuestionsTab({ viewMode, openDialog }: PageProps) {
  const { questionSets } = useConfirmation();
  const filters = useFilters();
  const rows = questionSets.filter(set => matches(filters.applied.search, set.title));
  const pagination = useListPages(rows, filters.pageSize);
  return (
    <>
      <div className="mb-3"><Toolbar filters={filters} viewMode={viewMode} /></div>
      <RecordsTable headers={["#", "Evaluation Question Title", "Date Created", "Actions"]} rowCount={rows.length} emptyMessage={questionSets.length ? "No questions match your search" : "No evaluation questions found"} minWidth={560}>
        {pagination.pageRows.map((set, index) => (
          <TableRow key={set.id}>
            <TableCell className="px-3 text-[10px]">{pagination.offset + index + 1}</TableCell>
            <TableCell {...cellText(true)}>{set.title}</TableCell>
            <TableCell {...cellText()}>{formatDate(set.createdAt)}</TableCell>
            <TableCell><RowActions label={`Actions for ${set.title}`} items={[{ label: "View", icon: Eye, onSelect: () => openDialog({ kind: "view-question", set }) }]} /></TableCell>
          </TableRow>
        ))}
      </RecordsTable>
      <TablePagination pagination={pagination as never} viewMode={viewMode} />
    </>
  );
}

function PendingTab({ viewMode }: PageProps) {
  const filters = useFilters();
  const pagination = useListPages<never>([], filters.pageSize);
  return (
    <>
      <div className="mb-3"><Toolbar filters={filters} viewMode={viewMode} statuses={[]} /></div>
      <RecordsTable headers={["#", "Employee Name", "Date of Request", "Department", "Job Role", "Status", "Confirmation Feedback"]} rowCount={0} emptyMessage="No pending evaluations found" />
      <TablePagination pagination={pagination as never} viewMode={viewMode} />
    </>
  );
}

function UnconfirmedTab({ viewMode }: PageProps) {
  const navigate = useNavigate();
  const { unconfirmed } = useConfirmationEmployees();
  const filters = useFilters();
  const rows = unconfirmed.filter(employee => matches(filters.applied.search, fullName(employee), employee.department, employee.jobRole));
  const pagination = useListPages(rows, filters.pageSize);
  return (
    <>
      <div className="mb-3"><Toolbar filters={filters} viewMode={viewMode} statuses={["Unconfirmed"]} /></div>
      <RecordsTable headers={["#", "Employee Name", "Department", "Job Role", "Status", "View Profile"]} rowCount={rows.length} emptyMessage="No employees match your search" minWidth={760}>
        {pagination.pageRows.map((employee, index) => (
          <TableRow key={employee.id}>
            <TableCell className="px-3 text-[10px]">{pagination.offset + index + 1}</TableCell>
            <TableCell {...cellText(true)}>{fullName(employee)}</TableCell>
            <TableCell {...cellText()}>{employee.department || "N/A"}</TableCell>
            <TableCell {...cellText()}>{employee.jobRole || "N/A"}</TableCell>
            <TableCell><StatusPill tone="neutral">Unconfirmed</StatusPill></TableCell>
            <TableCell><Button type="button" size="sm" className="h-7 text-[10px]" aria-label={`View Profile of ${fullName(employee)}`} onClick={() => navigate(`/all-employees/${employee.id}`)}>View Profile</Button></TableCell>
          </TableRow>
        ))}
      </RecordsTable>
      <TablePagination pagination={pagination as never} viewMode={viewMode} />
    </>
  );
}

const TABS: Array<{ id: EvaluationTab; label: string }> = [
  { id: "questions", label: "Evaluation Questions" },
  { id: "pending", label: "Pending Evaluations" },
  { id: "confirmed", label: "Confirmed Employees" },
  { id: "unconfirmed", label: "Unconfirmed Employees" },
];
function Evaluations({ tab, onTabChange, ...props }: PageProps & { tab: EvaluationTab; onTabChange: (tab: EvaluationTab) => void }) {
  return (
    <Surface>
      <div className="-mx-4 -mt-4 mb-4"><TabBar<EvaluationTab> label="Evaluations" active={tab} onChange={onTabChange} tabs={TABS} /></div>
      {tab === "questions" && <QuestionsTab {...props} />}
      {tab === "pending" && <PendingTab {...props} />}
      {tab === "confirmed" && <ConfirmedTable viewMode={props.viewMode} status />}
      {tab === "unconfirmed" && <UnconfirmedTab {...props} />}
    </Surface>
  );
}

// ─── Module ───────────────────────────────────────────────────────────────────
const TITLES: Record<ConfirmationPage, string> = { dashboard: "Confirmation", policies: "All Policies", evaluations: "Evaluation Questions" };
const CRUMBS: Record<ConfirmationPage, string> = { dashboard: "", policies: "Policies", evaluations: "Questions" };

export function ConfirmationModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: ConfirmationPage; onPageChange: (page: ConfirmationPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const [dialog, setDialog] = useState<ConfirmationDialog>(null);
  const [tab, setTab] = useState<EvaluationTab>("questions");
  const navigate = (id: string) => onPageChange(id as ConfirmationPage);
  const props: PageProps = { viewMode, openDialog: setDialog };
  const button = (label: string, kind: "policy" | "question" | "eligibility", pink = false) =>
    <Button type="button" size="sm" className={`h-8 text-xs ${pink ? "text-white hover:opacity-90" : ""}`} style={pink ? { background: C.magenta } : undefined} onClick={() => setDialog({ kind })}>{label}</Button>;
  const actions = page === "dashboard" ? <>{button("Create Evaluation Policy", "policy")}{button("Create Evaluation Confirmation Question", "question", true)}{button("Confirm Employee", "eligibility")}</>
    : page === "policies" ? button("Create New Policy", "policy") : button("Create Confirmation Evaluation Question", "question");
  return (
    <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={CONFIRMATION_NAV} menuLabel="Confirmation">
      <EventsFrame
        crumbs={[{ label: "Confirmation", onClick: page === "dashboard" ? undefined : () => onPageChange("dashboard") }, ...(page === "dashboard" ? [] : [{ label: CRUMBS[page] }])]}
        title={TITLES[page]} actions={actions} viewMode={viewMode} navigationControl={navigationControl}
        horizontalNavigation={navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={CONFIRMATION_NAV} /> : null}>
        {page === "dashboard" && <Dashboard {...props} />}
        {page === "policies" && <Policies {...props} />}
        {page === "evaluations" && <Evaluations {...props} tab={tab} onTabChange={setTab} />}
      </EventsFrame>
      <ConfirmationDialogs dialog={dialog} setDialog={setDialog} onQuestionSaved={() => { setTab("questions"); if (page !== "evaluations") onPageChange("evaluations"); }} />
    </EmployeeNavigationShell>
  );
}
