// Confirmation Concept pages. Same functions, columns, toolbars and records as the Confirmation module; the figures open
// the lists behind them, tabs show how many records each holds and the employee list has filters with counts.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, CalendarClock, ClipboardList, Eye, FileQuestion, Hourglass, UserCheck, UserRound, Users, UserX } from "lucide-react";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { type ViewMode } from "../tokens";
import { TODAY, addDays, fullName, type Employee } from "../workforce";
import { StatusPill, TabBar } from "../attendance/attendanceUi";
import { Card, EmptyNote, Pager, SectionHeader, Td, Th, usePaged } from "../attendance-concept/ui/kit";
import { Bars, ChartCard, ChartRow, Composition, OverviewSection, SummarySection, type SummaryKpi } from "../concept-shared/OverviewKit";
import { EmployeeAvatar } from "../components/EmployeeAvatar";
import { ChartLegend, StatisticsChart } from "../confirmation/StatisticsChart";
import { dueByMonth, dueYears, isDue, matches, policyScope, useConfirmation, useConfirmationEmployees } from "../confirmation/confirmationData";
import type { ConfirmationDialog } from "../confirmation/confirmationDialogs";
import { ActionMenu, Toolbar, useFilters, type EvaluationTab } from "../confirmation/ConfirmationModule";
import { formatDate } from "../volunteering/volunteeringData";
import { useFacets, type FacetDef, type Selection } from "../volunteering-concept/facets";
import { useEmployees } from "../employeeStore";
import { periodText, type OverviewFilterState } from "../concept-shared/OverviewFilters";

const LEAD = "var(--ov-lead, var(--c-purple))";

function Table({ head, children, empty, minWidth = 640 }: { head: string[]; children?: React.ReactNode; empty: string | null; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" style={{ minWidth }}>
        <thead className="border-b border-border bg-muted/40"><tr>{head.map(label => <Th key={label}>{label}</Th>)}</tr></thead>
        <tbody className="divide-y divide-border">{empty ? <tr><td colSpan={head.length} className="px-4"><span className="sticky left-4 block w-fit"><EmptyNote>{empty}</EmptyNote></span></td></tr> : children}</tbody>
      </table>
    </div>
  );
}
/** The original toolbar: rows per page, Search, By Status or By Score, Filter and X. */
const ListToolbar = (props: React.ComponentProps<typeof Toolbar> & { children?: React.ReactNode }) => {
  const { children, ...toolbar } = props;
  return <div className="flex flex-wrap items-center justify-between gap-2 p-4 pb-3"><Toolbar {...toolbar} />{children}</div>;
};
const Person = ({ employee }: { employee: Employee }) => (
  <span className="flex min-w-0 items-center gap-2"><EmployeeAvatar name={fullName(employee)} src={employee.avatar} className="size-7 flex-shrink-0" /><span className="min-w-0 truncate font-semibold">{fullName(employee)}</span></span>
);
const TextLink = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-1 rounded text-[12px] font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: LEAD }}>{children} <ArrowRight className="size-3.5" aria-hidden="true" /></button>
);

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function Overview({ viewMode, openList, filters }: { viewMode: ViewMode; openList: (tab: EvaluationTab, filters?: Selection) => void; filters?: OverviewFilterState }) {
  const { due: allDue, confirmed, pending } = useConfirmationEmployees();
  const { questionSets } = useConfirmation();
  const employees = useEmployees();
  const navigate = useNavigate();
  // Global filters: organisation scope for everyone; the reporting period applies to probation end dates.
  const total = filters ? employees.filter(e => filters.matches(e)).length : employees.length;
  const due = useMemo(() => (filters ? allDue.filter(e => filters.matches(e) && filters.inRange(e.probationEnd)) : allDue), [allDue, filters]);
  // Opening a list carries the organisation filters across as list filters (the list has no period filter).
  const scope: Selection = filters ? Object.fromEntries(["department", "branch", "employmentType"].map(k => [k, filters.values[k] ?? []]).filter(([, v]) => (v as string[]).length)) : {};
  const [yearState, setYear] = useState(Number(TODAY.slice(0, 4)));
  const years = dueYears(due);
  const year = years.includes(yearState) ? yearState : years[0];
  const none = Array<number>(12).fill(0);
  const recent = [...due].sort((a, b) => b.probationEnd!.localeCompare(a.probationEnd!)).slice(0, 5);
  const inScope = filters ? employees.filter(e => filters.matches(e)) : employees;
  const active = inScope.filter(e => e.status === "Active Employee");
  const onProbation = active.filter(e => e.probationEnd && e.probationEnd > TODAY);
  const within30 = onProbation.filter(e => e.probationEnd! <= addDays(TODAY, 30));
  const countBy = (people: Employee[], field: (e: Employee) => string) => {
    const m = new Map<string, number>(); people.forEach(e => m.set(field(e), (m.get(field(e)) ?? 0) + 1));
    return [...m.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  };
  const openDue = (extra: Selection = {}) => openList("unconfirmed", { ...scope, ...extra, due: ["Due"] });
  const kpis: SummaryKpi[] = [
    { label: "Total Employees", value: total, compare: `${active.length} active`, icon: Users, info: "Everyone in your company's records, in the selected organisational scope." },
    { label: "Total Employees Due", value: due.length, compare: "probation ended", icon: UserRound, info: "Active people whose trial period (probation) has ended in the period, and who have not been confirmed yet.", onClick: () => openDue() },
    { label: "Confirmed Employee", value: confirmed.length, compare: "recorded by HR", icon: UserCheck, info: "People HR has confirmed.", onClick: () => openList("confirmed") },
    { label: "Pending Confirmation", value: pending.length, compare: "being evaluated", icon: UserX, info: "People being evaluated now, who are waiting for an answer.", onClick: () => openList("pending") },
    { label: "On Probation", value: onProbation.length, compare: `${active.length ? Math.round(onProbation.length / active.length * 100) : 0}% of active`, icon: Hourglass, info: "Active people whose probation has not ended yet.", onClick: () => openList("unconfirmed", { ...scope, due: ["Not due"] }) },
    { label: "Probation Ending Soon", value: within30.length, compare: "within 30 days", icon: CalendarClock, info: "Active people whose probation ends in the next 30 days.", onClick: () => openList("unconfirmed", { ...scope, due: ["Not due"] }) },
    { label: "Unconfirmed Employees", value: inScope.filter(e => e.status === "Active Employee").length - confirmed.length, compare: "active, not confirmed", icon: ClipboardList, info: "Active people not yet confirmed (due or still on probation).", onClick: () => openList("unconfirmed", scope) },
    { label: "Evaluation Questions", value: questionSets.length, compare: "question sets", icon: FileQuestion, info: "Evaluation question sets HR has created.", onClick: () => openList("questions") },
  ];
  return (
    <>
      <SummarySection title="Confirmation Summary" description="Probation, due confirmations and HR decisions for the selected scope and period." kpis={kpis} />
      <OverviewSection title="Confirmation Analytics" description="Where confirmations are due across the selected organisational scope.">
      <ChartRow layout="trend">
        <ChartCard title="Employee Statistics Chart" description={`${year}, month by month.`} info="Each bar shows how many people were due, waiting or confirmed in that month."
            action={(
              <Select value={String(year)} onValueChange={value => setYear(Number(value))}>
                <SelectTrigger size="sm" className="w-24 text-xs" aria-label="Year"><SelectValue /></SelectTrigger>
                <SelectContent>{years.map(option => <SelectItem key={option} value={String(option)} className="text-xs">{option}</SelectItem>)}</SelectContent>
              </Select>
            )}>
          <div className="mb-5"><ChartLegend /></div>
          <StatisticsChart year={year} data={{ confirmed: none, pending: none, due: dueByMonth(due, year) }} height={220} />
        </ChartCard>
        <ChartCard title="Due by Department" info="People due for confirmation in each department. Click to open them.">
          <Bars data={countBy(due, e => e.department)} unit={["employee", "employees"]} onSelect={d => openDue({ department: [d] })} emptyText="No one in these filters is due for confirmation." />
        </ChartCard>
        <ChartCard title="Due by Branch / Location" info="People due for confirmation at each office.">
          <Bars data={countBy(due, e => e.branch)} unit={["employee", "employees"]} onSelect={b => openDue({ branch: [b] })} emptyText="No one in these filters is due for confirmation." />
        </ChartCard>
      </ChartRow>
      <ChartRow layout="four">
        <ChartCard title="Employment Type" info="People due for confirmation, Fulltime or Outsourced.">
          <Composition data={countBy(due, e => e.category)} unit={["employee", "employees"]} onSelect={t => openDue({ employmentType: [t] })} />
        </ChartCard>
        <ChartCard title="Due by Division"><Bars data={countBy(due, e => e.division)} unit={["employee", "employees"]} emptyText="No one in these filters is due for confirmation." /></ChartCard>
        <ChartCard title="Due by Job Role"><Bars data={countBy(due, e => e.jobRole)} unit={["employee", "employees"]} onSelect={r => openDue({ jobRole: [r] })} emptyText="No one in these filters is due for confirmation." /></ChartCard>
        <ChartCard title="On Probation by Department" info="Active people still on probation."><Bars data={countBy(onProbation, e => e.department)} unit={["employee", "employees"]} emptyText="No one in these filters is on probation." /></ChartCard>
      </ChartRow>
      </OverviewSection>
      <div className="grid items-stretch gap-4" style={{ gridTemplateColumns: viewMode === "desktop" ? "minmax(0,2fr) minmax(0,3fr)" : "minmax(0,1fr)" }}>
        <Card className="flex flex-col">
          <SectionHeader title="Employees Due" description="The latest to finish probation." info="The people whose trial period ended most recently." />
          {recent.length === 0 ? <EmptyNote>{filters && (filters.activeCount || !filters.defaultRange) ? `No one in these filters is due for confirmation (probation ending ${periodText(filters.range)}).` : "No one is due for confirmation."}</EmptyNote> : (
            <ul className="mb-3 divide-y divide-border">
              {recent.map(employee => (
                <li key={employee.id} className="flex items-center justify-between gap-3 py-2 text-[12px]">
                  <button type="button" className="min-w-0 rounded text-left text-[12px] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => navigate(`/all-employees/${employee.id}`)}><Person employee={employee} /></button>
                  <span className="flex-shrink-0">{formatDate(employee.probationEnd!)}</span>
                </li>
              ))}
            </ul>
          )}
          {due.length > 0 && <div className="mt-auto"><TextLink onClick={() => openList("unconfirmed", { ...scope, due: ["Due"] })}>{`View all ${due.length}`}</TextLink></div>}
        </Card>
        <Card padded={false}>
          <div className="p-4 pb-0"><SectionHeader title="Confirmed Employees" info="The people HR has confirmed, with the date and score." action={<TextLink onClick={() => openList("confirmed")}>View all</TextLink>} /></div>
          <ConfirmedList viewMode={viewMode} status={false} />
        </Card>
      </div>
    </>
  );
}

// ─── Confirmed and pending lists ──────────────────────────────────────────────
// Empty until HR records an evaluation or a confirmation, which nothing in the source does yet.
function ConfirmedList({ viewMode, status }: { viewMode: ViewMode; status: boolean }) {
  const filters = useFilters();
  const paged = usePaged<never>([], filters.pageSize, filters.pageSize);
  return (
    <>
      <ListToolbar filters={filters} viewMode={viewMode} byScore><ActionMenu /></ListToolbar>
      <Table minWidth={900} head={["#", "Employee Name", "Date of Confirmation", "Department", "Job Role", ...(status ? ["Status"] : []), "Overall Score", "Confirmation Feedback"]} empty="No confirmed employees found." />
      <Pager paged={paged as never} label="employees" />
    </>
  );
}
function PendingList({ viewMode }: { viewMode: ViewMode }) {
  const filters = useFilters();
  const paged = usePaged<never>([], filters.pageSize, filters.pageSize);
  return (
    <>
      <ListToolbar filters={filters} viewMode={viewMode} statuses={[]} />
      <Table minWidth={900} head={["#", "Employee Name", "Date of Request", "Department", "Job Role", "Status", "Confirmation Feedback"]} empty="No pending evaluations found." />
      <Pager paged={paged as never} label="evaluations" />
    </>
  );
}

// ─── Policies ─────────────────────────────────────────────────────────────────
type ListProps = { viewMode: ViewMode; openDialog: (dialog: ConfirmationDialog) => void };

export function PoliciesPage({ viewMode, openDialog }: ListProps) {
  const { policies } = useConfirmation();
  const filters = useFilters();
  const rows = policies.filter(policy => { const scope = policyScope(policy.appliesTo); return matches(filters.applied.search, scope.appliesTo, scope.for); });
  const paged = usePaged(rows, filters.pageSize, `${filters.pageSize}|${filters.applied.search}`);
  return (
    <Card padded={false}>
      <div className="p-4 pb-0"><SectionHeader title="Policies" info="Each policy says who it is for, the score to reach and when to check it again." /></div>
      <ListToolbar filters={filters} viewMode={viewMode} />
      <Table head={["#", "Applies To", "For", "Next Review Date", "Actions"]} empty={rows.length ? null : policies.length ? "No policies match your search." : "No policies yet. Choose Create New Policy to add the first one."}>
        {paged.rows.map((policy, index) => {
          const scope = policyScope(policy.appliesTo);
          return <tr key={policy.id} className="hover:bg-muted/40"><Td>{paged.offset + index + 1}</Td><Td className="font-semibold">{scope.appliesTo}</Td><Td>{scope.for}</Td><Td>{formatDate(policy.nextReviewDate)}</Td><Td><Button type="button" size="sm" variant="soft" className="h-7 text-[11px]" aria-label={`View policy ${paged.offset + index + 1}`} onClick={() => openDialog({ kind: "view-policy", policy })}><Eye /> View</Button></Td></tr>;
        })}
      </Table>
      <Pager paged={paged as never} label="policies" />
    </Card>
  );
}

// ─── Evaluations ──────────────────────────────────────────────────────────────
function QuestionsList({ viewMode, openDialog }: ListProps) {
  const { questionSets } = useConfirmation();
  const filters = useFilters();
  const rows = questionSets.filter(set => matches(filters.applied.search, set.title));
  const paged = usePaged(rows, filters.pageSize, `${filters.pageSize}|${filters.applied.search}`);
  return (
    <>
      <ListToolbar filters={filters} viewMode={viewMode} />
      <Table head={["#", "Evaluation Question Title", "Date Created", "Actions"]} empty={rows.length ? null : questionSets.length ? "No questions match your search." : "No evaluation questions yet. Choose Create Evaluation Question to add the first one."}>
        {paged.rows.map((set, index) => <tr key={set.id} className="hover:bg-muted/40"><Td>{paged.offset + index + 1}</Td><Td className="font-semibold">{set.title}</Td><Td>{formatDate(set.createdAt)}</Td><Td><Button type="button" size="sm" variant="soft" className="h-7 text-[11px]" aria-label={`View ${set.title}`} onClick={() => openDialog({ kind: "view-question", set })}><Eye /> View</Button></Td></tr>)}
      </Table>
      <Pager paged={paged as never} label="questions" />
    </>
  );
}

const FACETS: FacetDef[] = [
  { key: "due", label: "Confirmation", values: ["Due", "Not due"] },
  { key: "department", label: "Department" },
  { key: "jobRole", label: "Job Role" },
  { key: "branch", label: "Branch" },
  { key: "employmentType", label: "Employment Type" },
];
const pick = (employee: Employee, key: string) => (key === "due" ? (isDue(employee) ? "Due" : "Not due") : key === "department" ? employee.department : key === "branch" ? employee.branch : key === "employmentType" ? employee.category : employee.jobRole);

function UnconfirmedList({ viewMode }: { viewMode: ViewMode }) {
  const navigate = useNavigate();
  const { unconfirmed } = useConfirmationEmployees();
  const filters = useFilters();
  const { search } = filters.applied;
  const filtered = useFacets(unconfirmed, FACETS, pick);
  const rows = useMemo(() => filtered.filter(employee => matches(search, fullName(employee), employee.department, employee.jobRole)), [filtered, search]);
  const resetKey = useMemo(() => ({ rows, size: filters.pageSize }), [rows, filters.pageSize]);
  const paged = usePaged(rows, filters.pageSize, resetKey);
  return (
    <>
      <ListToolbar filters={filters} viewMode={viewMode} statuses={["Unconfirmed"]} />
      <Table minWidth={720} head={["#", "Employee Name", "Department", "Job Role", "Status", "View Profile"]} empty={rows.length ? null : "No employees match the search and filters."}>
        {paged.rows.map((employee, index) => (
          <tr key={employee.id} className="hover:bg-muted/40">
            <Td>{paged.offset + index + 1}</Td><Td><Person employee={employee} /></Td><Td>{employee.department || "N/A"}</Td><Td>{employee.jobRole || "N/A"}</Td>
            <Td><StatusPill tone="neutral">Unconfirmed</StatusPill></Td>
            <Td><Button type="button" size="sm" variant="soft" className="h-7 text-[11px]" aria-label={`View Profile of ${fullName(employee)}`} onClick={() => navigate(`/all-employees/${employee.id}`)}>View Profile</Button></Td>
          </tr>
        ))}
      </Table>
      <Pager paged={paged as never} label="employees" />
    </>
  );
}

export function EvaluationsPage({ tab, onTabChange, ...props }: ListProps & { tab: EvaluationTab; onTabChange: (tab: EvaluationTab) => void }) {
  const { questionSets } = useConfirmation();
  const { unconfirmed, confirmed, pending } = useConfirmationEmployees();
  return (
    <Card padded={false}>
      <TabBar<EvaluationTab> label="Evaluations" active={tab} onChange={onTabChange} tabs={[
        { id: "questions", label: "Evaluation Questions", count: questionSets.length },
        { id: "pending", label: "Pending Evaluations", count: pending.length },
        { id: "confirmed", label: "Confirmed Employees", count: confirmed.length },
        { id: "unconfirmed", label: "Unconfirmed Employees", count: unconfirmed.length },
      ]} />
      {tab === "questions" && <QuestionsList {...props} />}
      {tab === "pending" && <PendingList viewMode={props.viewMode} />}
      {tab === "confirmed" && <ConfirmedList viewMode={props.viewMode} status />}
      {tab === "unconfirmed" && <UnconfirmedList viewMode={props.viewMode} />}
    </Card>
  );
}
