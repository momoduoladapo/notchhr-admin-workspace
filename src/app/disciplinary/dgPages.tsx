// Disciplinary & Grievances list pages from Figma: Dashboard (193:42443), Policies with its tabs (193:42704, 193:43022,
// 193:43340, penalties and categories from the Policy Module component 193:47577), Incident Reports (193:43976),
// Cases Management (193:54042), Investigations & Resolutions and Actions & Follow-Ups (component 193:52622),
// Compliance & Records (193:44285) and Query & Responses (193:47084). Reporting & Analytics has no drawn screen.
// The test module and a later Concept can render these pages; `concept` only changes card styling.
import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "../components/ui/button";
import type { ViewMode } from "../tokens";
import {
  ACTIVITY, ACTIVITY_TOOLTIP, CASE_METRICS, DASHBOARD_METRICS, INCIDENT_METRICS, POLICY_METRICS, QUERY_METRICS, RECORD_METRICS,
  useDg, type Case, type Category, type DisciplinaryType, type GrievanceType, type IncidentReport, type Penalty, type Policy, type Query, type RecordRow,
} from "./dgData";
import type { DgDialog } from "./dgDialogs";
import type { DgRoute, PolicyTab } from "./dgRoutes";
import {
  Card, CardHead, DataTable, InertButton, ListPager, ListToolbar, MetricsPanel, Pill, PURPLE, TEXT, TextLink, UnderlineTabs, purpleBtn, useDgList,
  type Column, type RowAction,
} from "./dgUi";

export type DgPageProps = { viewMode: ViewMode; go: (route: DgRoute) => void; openDialog: (dialog: DgDialog) => void; concept?: boolean };

// ─── Column sets ──────────────────────────────────────────────────────────────
const acceptance = (openDialog: DgPageProps["openDialog"]) => (p: Policy) => (
  <span className="flex flex-wrap gap-1.5">
    <button type="button" onClick={() => openDialog({ kind: "acceptance" })} aria-label={`Accepted ${p.accepted}% for ${p.name}: view list`}><Pill value={`Accepted - ${p.accepted}%`} /></button>
    <button type="button" onClick={() => openDialog({ kind: "acceptance" })} aria-label={`Rejected ${p.rejected}% for ${p.name}: view list`}><Pill value={`Rejected - ${p.rejected}%`} /></button>
  </span>
);
export const policyColumns = (openDialog: DgPageProps["openDialog"]): Array<Column<Policy>> => [
  { label: "Policy Name", cell: p => <TextLink onClick={() => openDialog({ kind: "view", entity: "policy", id: p.id })} label={`View policy ${p.name}`}>{p.name}</TextLink> },
  { label: "Policy Category", cell: p => p.category },
  { label: "Employee Acceptance", cell: acceptance(openDialog) },
];
export const crud = <T extends { id: string },>(entity: "policy" | "grievance" | "disciplinary" | "penalty" | "category", openDialog: DgPageProps["openDialog"]) => (): Array<RowAction<T>> => [
  { label: "View", onSelect: r => openDialog({ kind: "view", entity, id: r.id }) },
  { label: "Edit", onSelect: r => openDialog({ kind: "form", entity, editId: r.id }) },
  { label: "Delete", onSelect: r => openDialog({ kind: "delete", entity, id: r.id }) },
];
export const caseColumns = (reporterLabel = "Employee Name"): Array<Column<Case>> => [
  { label: "Case Number", cell: c => c.number }, { label: reporterLabel, cell: c => c.employee }, { label: "Offender", cell: c => c.offender },
  { label: "Grievance Type", cell: c => c.grievanceType }, { label: "Date", cell: c => c.date }, { label: "Status", cell: c => <Pill value={c.status} /> },
];
export const caseActions = (go: DgPageProps["go"], openDialog: DgPageProps["openDialog"]) => (): Array<RowAction<Case>> => [
  { label: "View", onSelect: c => go({ page: "case", caseId: c.id }) },
  { label: "Assign Case", onSelect: c => openDialog({ kind: "assign", caseId: c.id }) },
];
export const queryColumns: Array<Column<Query>> = [
  { label: "Offender", cell: q => q.offender }, { label: "Query Title", cell: q => q.title }, { label: "Grievance Type", cell: q => q.grievanceType },
  { label: "Date", cell: q => q.date }, { label: "Status", cell: q => <Pill value={q.status} /> },
];
export const queryActions = (openDialog: DgPageProps["openDialog"]) => (): Array<RowAction<Query>> => [{ label: "View Query", onSelect: q => openDialog({ kind: "query", id: q.id }) }];
export const incidentColumns = (employeeLabel = "Employee Name"): Array<Column<IncidentReport>> => [
  { label: employeeLabel, cell: r => r.employee }, { label: "Offender", cell: r => r.offender }, { label: "Grievance Type", cell: r => r.grievanceType },
  { label: "Date", cell: r => r.date }, { label: "Status", cell: r => <Pill value={r.status} /> },
];
export const incidentActions = (openDialog: DgPageProps["openDialog"]) => (r: IncidentReport): Array<RowAction<IncidentReport>> => [
  { label: "View", onSelect: x => openDialog({ kind: "incident", id: x.id }) },
  { label: "Acknowledge", onSelect: x => openDialog({ kind: "acknowledge", id: x.id }), disabled: r.status !== "Pending", hint: r.status !== "Pending" ? `Already ${r.status.toLowerCase()}` : undefined },
];

// ─── Dashboard ────────────────────────────────────────────────────────────────
type DashTab = "policies" | "cases" | "queries" | "incidents";
export function ActivityTooltip({ active, label }: { active?: boolean; label?: string }) {
  if (!active) return null;
  return (
    <div className="rounded-md border border-border bg-[var(--c-white)] p-2 text-[11px] shadow-md" style={{ color: TEXT }}>
      <p className="mb-1 font-semibold">{label}</p>
      {ACTIVITY_TOOLTIP.map(([k, v]) => <p key={k}>{k}: {v}</p>)}
    </div>
  );
}
export function Dashboard({ viewMode, go, openDialog, concept }: DgPageProps) {
  const s = useDg();
  const [tab, setTab] = useState<DashTab>("policies");
  const data = ACTIVITY.map(([month, value]) => ({ month: viewMode === "desktop" ? month : month.slice(0, 3), value }));
  const button = tab === "policies" ? <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "form", entity: "policy" })}>Create a Policy</Button>
    : tab === "cases" ? <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "create-case" })}>Create a Case</Button>
      : tab === "queries" ? <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "issue-query" })}>Issue Query</Button>
        : <InertButton hint="Report Incident has no destination in the design" className="h-8 text-xs text-white" style={{ background: PURPLE }}>Report Incident</InertButton>;
  return (
    <div className="grid gap-4">
      <MetricsPanel title="Key Grievance Metrics" figures={DASHBOARD_METRICS} viewMode={viewMode} concept={concept} />
      <Card label="Recent Activities chart" concept={concept}>
        <CardHead title="Recent Activities" />
        <div className="h-64 w-full" role="img" aria-label="Total cases and records by month, January to December">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--c-border-solid)" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: TEXT }} interval={0} angle={viewMode === "mobile" ? -45 : 0} textAnchor={viewMode === "mobile" ? "end" : "middle"} height={viewMode === "mobile" ? 40 : 24} />
              <YAxis domain={[0, 500]} ticks={[0, 100, 200, 300, 400, 500]} tick={{ fontSize: 10, fill: TEXT }} label={viewMode === "mobile" ? undefined : { value: "Total Cases & Records", angle: -90, position: "insideLeft", offset: 20, style: { fontSize: 10, fill: TEXT } }} />
              <Tooltip content={<ActivityTooltip />} />
              <Line type="monotone" dataKey="value" stroke={PURPLE} strokeWidth={2} dot={{ r: 4, fill: PURPLE }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card label="Recent Activities table" concept={concept}>
        <CardHead title="Recent Activities">{button}</CardHead>
        <UnderlineTabs label="Recent activities" value={tab} onChange={setTab} tabs={[["policies", "Policies"], ["cases", "Cases"], ["queries", "Queries"], ["incidents", "Incident Reports"]]} />
        {tab === "policies" && <DashList key="p" rows={s.policies} search={p => `${p.name} ${p.category}`} columns={policyColumns(openDialog)} actions={crud<Policy>("policy", openDialog)} rowLabel={p => p.name} viewMode={viewMode} label="policies" />}
        {tab === "cases" && <DashList key="c" rows={s.cases} search={c => `${c.number} ${c.employee} ${c.offender} ${c.grievanceType}`} columns={caseColumns("Reporter")} actions={caseActions(go, openDialog)} rowLabel={c => c.number} viewMode={viewMode} label="cases" minWidth={860} />}
        {tab === "queries" && <DashList key="q" rows={s.queries} search={q => `${q.offender} ${q.title} ${q.grievanceType}`} columns={queryColumns} actions={queryActions(openDialog)} rowLabel={q => `${q.offender} ${q.title}`} viewMode={viewMode} label="queries" minWidth={820} />}
        {tab === "incidents" && <DashList key="i" rows={s.incidents} search={r => `${r.employee} ${r.offender} ${r.grievanceType}`} columns={incidentColumns("Reporter")} actions={incidentActions(openDialog)} rowLabel={r => `${r.employee} ${r.offender}`} viewMode={viewMode} label="incident reports" minWidth={820} />}
      </Card>
    </div>
  );
}
export function DashList<T extends { id: string }>({ rows, search, columns, actions, rowLabel, viewMode, label, minWidth }: {
  rows: T[]; search: (r: T) => string; columns: Array<Column<T>>; actions: (r: T) => Array<RowAction<T>>; rowLabel: (r: T) => string; viewMode: ViewMode; label: string; minWidth?: number;
}) {
  const list = useDgList(rows, { search });
  return (
    <>
      <ListToolbar list={list} viewMode={viewMode} drawnFilters={["By Type", "By Date", "By Cost"]} />
      <DataTable rows={list.pageRows} offset={list.offset} columns={columns} actions={actions} rowLabel={rowLabel} empty={`No ${label} found`} caption={label} minWidth={minWidth} />
      <ListPager list={list} label={label} />
    </>
  );
}

// ─── Policies ─────────────────────────────────────────────────────────────────
const TABS: Array<[PolicyTab, string]> = [["policies", "Policies"], ["grievance-type", "Grievance Type"], ["disciplinary-type", "Disciplinary Type"], ["penalties", "Disciplinary Penalties"], ["categories", "Categories"]];
export function Policies({ viewMode, go, openDialog, concept, tab }: DgPageProps & { tab: PolicyTab }) {
  const s = useDg();
  const head = (title: string, create: string, entity: "policy" | "grievance" | "disciplinary" | "penalty" | "category") => (
    <CardHead title={title}><Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "form", entity })}>{create}</Button></CardHead>
  );
  return (
    <div className="grid gap-4">
      <MetricsPanel title="Policy Metrics" figures={POLICY_METRICS.figures} lists={POLICY_METRICS.lists} viewMode={viewMode} concept={concept} />
      <Card label="Policies tables" concept={concept}>
        <UnderlineTabs label="Policy lists" value={tab} onChange={t => go({ page: "policies", tab: t })} tabs={TABS} />
        {tab === "policies" && <>{head("All Policies", "Create a Policy", "policy")}
          <DataTable rows={s.policies} columns={policyColumns(openDialog)} actions={crud<Policy>("policy", openDialog)} rowLabel={p => p.name} empty="No policies" caption="All Policies" /></>}
        {tab === "grievance-type" && <>{head("All Grievances Types", "Create a Grievance Type", "grievance")}
          <DataTable<GrievanceType> rows={s.grievanceTypes} columns={[{ label: "Grievance Type", cell: g => g.name }, { label: "Grievance Policy", cell: g => g.policy }]} actions={crud<GrievanceType>("grievance", openDialog)} rowLabel={g => g.name} empty="No grievance types" caption="All Grievance Types" minWidth={560} /></>}
        {tab === "disciplinary-type" && <>{head("All Disciplinary Types", "Create a Disciplinary Type", "disciplinary")}
          <DataTable<DisciplinaryType> rows={s.disciplinaryTypes} columns={[{ label: "Disciplinary Policy", cell: t => t.policy }, { label: "Disciplinary type", cell: t => t.name }]} actions={crud<DisciplinaryType>("disciplinary", openDialog)} rowLabel={t => `${t.name} ${t.id}`} empty="No disciplinary types" caption="All Disciplinary Types" minWidth={560} /></>}
        {tab === "penalties" && <>{head("All Disciplinary Penalties", "Create a Disciplinary Penalty", "penalty")}
          <DataTable<Penalty> rows={s.penalties} columns={[{ label: "Description", cell: p => <TextLink onClick={() => openDialog({ kind: "view", entity: "penalty", id: p.id })} label={`View penalty ${p.name}`}>{p.description.length > 62 ? `${p.description.slice(0, 60)}...` : p.description}</TextLink> }, { label: "Disciplinary type", cell: p => p.name }]} actions={crud<Penalty>("penalty", openDialog)} rowLabel={p => `${p.name} ${p.id}`} empty="No disciplinary penalties" caption="All Disciplinary Penalties" minWidth={620} /></>}
        {tab === "categories" && <>{head("All Categories", "Create a Category", "category")}
          <DataTable<Category> rows={s.categories} columns={[{ label: "Grievance Type", cell: c => c.grievanceTypes.join(", ") }, { label: "Category Name", cell: c => c.name }]} actions={crud<Category>("category", openDialog)} rowLabel={c => `${c.grievanceTypes.join(", ")} ${c.id}`} empty="No categories" caption="All Categories" minWidth={560} /></>}
      </Card>
    </div>
  );
}

// ─── Incident Reports ─────────────────────────────────────────────────────────
export function IncidentReports({ viewMode, openDialog, concept }: DgPageProps) {
  const s = useDg();
  return (
    <div className="grid gap-4">
      <MetricsPanel title="Incident Report Metrics" figures={INCIDENT_METRICS.figures} lists={INCIDENT_METRICS.lists} viewMode={viewMode} concept={concept} />
      <Card label="All Incident Reports" concept={concept}>
        <CardHead title="All Incident Reports" />
        <DataTable rows={s.incidents} columns={incidentColumns()} actions={incidentActions(openDialog)} rowLabel={r => `${r.employee} ${r.offender}`} empty="No incident reports" caption="All Incident Reports" minWidth={820} />
      </Card>
    </div>
  );
}

// ─── Cases Management ─────────────────────────────────────────────────────────
export function Cases({ viewMode, go, openDialog, concept }: DgPageProps) {
  const s = useDg();
  return (
    <div className="grid gap-4">
      <MetricsPanel title="Case Management Metrics" figures={CASE_METRICS.figures} lists={CASE_METRICS.lists} viewMode={viewMode} concept={concept} />
      <Card label="All Cases" concept={concept}>
        <CardHead title="All Cases"><Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "create-case" })}>Create a Case</Button></CardHead>
        <DataTable rows={s.cases} columns={caseColumns()} actions={caseActions(go, openDialog)} rowLabel={c => c.number} empty="No cases" caption="All Cases" minWidth={860} />
      </Card>
    </div>
  );
}

// ─── Investigations & Resolutions ─────────────────────────────────────────────
export function Investigations({ openDialog, concept }: DgPageProps) {
  const s = useDg();
  const columns: Array<Column<Case>> = [
    { label: "Case Number", cell: c => c.number }, { label: "Employee Name", cell: c => c.employee }, { label: "Offender", cell: c => c.offender },
    { label: "Investigator", cell: c => c.investigator }, { label: "Grievance Type", cell: c => c.grievanceType }, { label: "Date", cell: c => c.date },
    { label: "Status", cell: c => <Pill value={c.active ? "Active" : "Inactive"} /> },
  ];
  return (
    <Card label="All Investigations & Resolutions" concept={concept}>
      <CardHead title="All Investigations & Resolutions" />
      <DataTable rows={s.cases} columns={columns} actions={() => [
        { label: "View", onSelect: c => openDialog({ kind: "investigation", caseId: c.id }) },
        { label: "Assign Case", onSelect: c => openDialog({ kind: "assign", caseId: c.id }) },
      ]} rowLabel={c => c.number} empty="No investigations" caption="All Investigations & Resolutions" minWidth={980} />
    </Card>
  );
}

// ─── Actions & Follow-Ups ─────────────────────────────────────────────────────
/** As drawn in the "Actions & Follow-Ups" tab of component 193:52622 (grievance types and the disciplinary types they lead to). */
const ACTION_ROWS = ["Late Coming", "Absenteeism", "Fighting", "Stealing", "Lack of cooperation", "Bullying", "Harassments", "Gossiping", "Impersonation", "Defamation of Character", "Reduce Productivity", "Delayed Submission", "Poor Performance", "Disturbance", "Inefficiency"]
  .map((g, i) => ({ id: `af${i + 1}`, grievance: g, types: g === "Stealing" ? "Termination" : "Deduction, Suspension, Suspension W/O Pay" }));
export function FollowUpsPage({ concept }: DgPageProps) {
  return (
    <Card label="Actions & Follow-Ups" concept={concept}>
      <CardHead title="Actions & Follow-Ups" />
      <DataTable rows={ACTION_ROWS} columns={[{ label: "Grievance Type", cell: r => r.grievance }, { label: "Disciplinary type", cell: r => r.types }]} rowLabel={r => r.grievance} empty="No actions" caption="Actions & Follow-Ups" minWidth={520} />
      <p className="mt-2 text-[10px]" style={{ color: TEXT }}>Sample table from the design. Follow ups for a case are created from the case page.</p>
    </Card>
  );
}

// ─── Reporting & Analytics (no drawn screen) ──────────────────────────────────
export function Reporting({ go, concept }: DgPageProps) {
  return (
    <Card label="Reporting & Analytics" concept={concept}>
      <CardHead title="Reporting & Analytics" />
      <p className="text-[12px]" style={{ color: TEXT }} data-not-designed>This page is not designed in the source file, so it is not built. The dashboard shows the drawn metrics and chart.</p>
      <Button type="button" size="sm" className="mt-3 h-8 text-xs" variant="outline" onClick={() => go({ page: "dashboard" })}>Go to Dashboard</Button>
    </Card>
  );
}

// ─── Compliance & Records ─────────────────────────────────────────────────────
export function Records({ viewMode, go, concept }: DgPageProps) {
  const s = useDg();
  const columns: Array<Column<RecordRow>> = [
    { label: "Employee Name", cell: r => r.employee }, { label: "Grievance Type", cell: r => r.grievanceType }, { label: "Disciplinary Action", cell: r => r.action },
    { label: "Compliance Measure", cell: r => r.compliance },
    { label: "Case Number", cell: r => { const c = s.cases.find(x => x.number === r.caseNumber); return c ? <TextLink onClick={() => go({ page: "case", caseId: c.id })} label={`Open case ${r.caseNumber}`}>{r.caseNumber}</TextLink> : r.caseNumber; } },
    { label: "Date", cell: r => r.date },
  ];
  return (
    <div className="grid gap-4">
      <MetricsPanel title="Records Metrics" figures={RECORD_METRICS.figures} lists={RECORD_METRICS.lists} viewMode={viewMode} concept={concept} />
      <Card label="All Records" concept={concept}>
        <CardHead title="All Records" />
        <DataTable rows={s.records} columns={columns} rowLabel={r => `${r.employee} ${r.caseNumber}`} empty="No records" caption="All Records" minWidth={900} />
      </Card>
    </div>
  );
}

// ─── Query & Responses ────────────────────────────────────────────────────────
export function Queries({ viewMode, openDialog, concept }: DgPageProps) {
  const s = useDg();
  return (
    <div className="grid gap-4">
      <MetricsPanel title="Query & Response Metrics" figures={QUERY_METRICS.figures} lists={QUERY_METRICS.lists} viewMode={viewMode} concept={concept} />
      <Card label="Query and Responses" concept={concept}>
        <CardHead title="Query and Responses"><Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "issue-query" })}>Issue Query</Button></CardHead>
        <DataTable rows={s.queries} columns={queryColumns} actions={queryActions(openDialog)} rowLabel={q => `${q.offender} ${q.title}`} empty="No queries" caption="Query and Responses" minWidth={820} />
      </Card>
    </div>
  );
}
