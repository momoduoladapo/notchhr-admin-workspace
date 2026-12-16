// ─── NotchHR Grievance Concept ────────────────────────────────────────────────
// Proposed Grievance experience at /grievance/concept (old /disciplinary/concept links open the same pages), in the
// Employee Module design language (the master template: Employee Overview and All Employees), using the shared Concept frame and global Overview filters.
// The Overview, Incident Reports, Cases Management, Query & Responses and Compliance & Records are rebuilt on the
// test module's records re-keyed to the employee directory (records.ts), with record pages and the test module's
// workflow actions. Policies and Actions & Follow-Ups are not about people and reuse the test module's own pages and
// dialogs (src/app/disciplinary), which keep working unchanged at /grievance.
//
// Routes (sub-path after /grievance/concept):
//   ""                    Overview
//   "incidents"           Incident Reports        "incidents/<id>"  an incident report (IR-001 …)
//   "cases"               Cases Management        "cases/<id>"      a case (test case numbers without #, e.g. 593094)
//   "queries"             Query & Responses       "queries/<id>"    a query (QR-001 …)
//   "records"             Compliance & Records
//   "policies"            Policies ("policies/<tab>" for grievance-type, disciplinary-type, penalties, categories)
//   "actions"             Actions & Follow-Ups
// Lists also read ?employee=<id>, ?status=, ?type=, ?department=, ?investigation=Active|Inactive and ?pushed=1.
import { useCallback, useState } from "react";
import { ClipboardCheck, FileText, FolderOpen, LayoutDashboard, ListChecks, MessageSquareWarning, ShieldAlert } from "lucide-react";
import { Button } from "../components/ui/button";
import type { EmployeeNavigationPreference, NavigationItem } from "../EmployeeNavigation";
import type { ViewMode } from "../tokens";
import { ConceptFrame, FlashBar, SimulatedNote, useEmployeeFilterPanel, type Crumb, type Flash } from "../concept-shared/ConceptFrame";
import { ORG_FILTERS, OverviewFilterPanel, useOverviewFilters } from "../concept-shared/OverviewFilters";
import { DgDialogs, type DgDialog } from "../disciplinary/dgDialogs";
import { FollowUpsPage, Policies } from "../disciplinary/dgPages";
import { POLICY_TABS, type DgRoute, type PolicyTab } from "../disciplinary/dgRoutes";
import { GrievanceDialogs, type GDialog } from "./dialogs";
import { RecordList, type ListKind } from "./lists";
import { Overview } from "./overview";
import { CasePage, IncidentPage, QueryPage } from "./recordPages";
import { grievanceConceptPath, useGrievance } from "./records";
import { useScreenViewMode } from "../attendance-concept/ui/kit";

export { GRIEVANCE_CONCEPT_BASE, grievanceConceptPath, grievanceRecordsFor } from "./records";
export type { GrievanceRecordRef } from "./records";

export type GrievanceNavId = "overview" | "incidents" | "cases" | "queries" | "records" | "policies" | "actions";
export type GrievanceConceptRoute =
  | { page: Exclude<GrievanceNavId, "policies"> }
  | { page: "policies"; tab: PolicyTab }
  | { page: "incident" | "query" | "case"; id: string };

export const GRIEVANCE_CONCEPT_NAV: Array<NavigationItem & { id: GrievanceNavId }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "incidents", label: "Incident Reports", icon: ShieldAlert },
  { id: "cases", label: "Cases Management", icon: FolderOpen },
  { id: "queries", label: "Query & Responses", icon: MessageSquareWarning },
  { id: "records", label: "Compliance & Records", icon: ClipboardCheck },
  { id: "policies", label: "Policies", icon: FileText },
  { id: "actions", label: "Actions & Follow-Ups", icon: ListChecks },
];
const LABEL = Object.fromEntries(GRIEVANCE_CONCEPT_NAV.map(n => [n.id, n.label])) as Record<GrievanceNavId, string>;

/** The sub-path after /grievance/concept (or /disciplinary/concept), without the query string: "", "cases", "cases/593094". */
export function grievanceConceptPageFromPath(path: string): string {
  const clean = path.split(/[?#]/)[0];
  const m = /^\/(?:grievance|disciplinary)\/concept(?:\/(.*))?$/.exec(clean);
  return (m?.[1] ?? "").replace(/\/+$/, "");
}

/** A sub-path (or a full /grievance/concept address) → the Concept route. Unknown sub-paths open the Overview. */
export function grievanceConceptRouteFromPath(path: string): GrievanceConceptRoute {
  const sub = path.startsWith("/") ? grievanceConceptPageFromPath(path) : path.split(/[?#]/)[0];
  const [first = "", second] = sub.split("/").filter(Boolean).map(p => { try { return decodeURIComponent(p); } catch { return p; } });
  if (second && first === "incidents") return { page: "incident", id: second };
  if (second && first === "queries") return { page: "query", id: second };
  if (second && first === "cases") return { page: "case", id: second.replace(/^#/, "") };
  if (first === "policies") return { page: "policies", tab: POLICY_TABS.includes(second as PolicyTab) ? (second as PolicyTab) : "policies" };
  if (first === "incidents" || first === "cases" || first === "queries" || first === "records" || first === "actions") return { page: first };
  return { page: "overview" };
}

/** The sub-path for a route (pass it to grievanceConceptPath for the full address). */
export function grievanceConceptSubPath(route: GrievanceConceptRoute): string {
  if (route.page === "incident") return `incidents/${encodeURIComponent(route.id)}`;
  if (route.page === "query") return `queries/${encodeURIComponent(route.id)}`;
  if (route.page === "case") return `cases/${encodeURIComponent(route.id)}`;
  if (route.page === "policies") return route.tab === "policies" ? "policies" : `policies/${route.tab}`;
  return route.page === "overview" ? "" : route.page;
}

const navFor = (route: GrievanceConceptRoute): GrievanceNavId =>
  route.page === "incident" ? "incidents" : route.page === "query" ? "queries" : route.page === "case" ? "cases" : route.page;

const META: Record<GrievanceNavId, { title: string; description: string }> = {
  overview: { title: "Grievance", description: "Incident reports, queries and cases across the organisation, linked to the employees they concern." },
  incidents: { title: "Incident Reports", description: "Incidents reported by employees, who they concern and where each one stands." },
  cases: { title: "Cases Management", description: "Every case with its reporter, offenders and investigator. Open a case to run its investigation." },
  queries: { title: "Query & Responses", description: "Queries issued to employees, their response deadlines and responses." },
  records: { title: "Compliance & Records", description: "Cases pushed to employee records, with the disciplinary action and compliance measure." },
  policies: { title: "Policies", description: "Grievance and disciplinary policies, types, penalties and categories (the Grievance test module's pages and dialogs)." },
  actions: { title: "Actions & Follow-Ups", description: "Grievance types and the disciplinary types they lead to (the Grievance test module's table)." },
};
const NOTE = "Demo records: the Grievance test module's incident reports, queries and cases, linked to people in the employee directory for this demo. Changes are kept in this browser session only; nothing is sent to employees.";

export function GrievanceConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  /** The sub-path after /grievance/concept, e.g. "", "cases" or "cases/593094". */
  page: string; onPageChange: (subPath: string) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode); // as the Test module: phones and tablets get their own layout
  const route = grievanceConceptRouteFromPath(page);
  const nav = navFor(route);
  const s = useGrievance();
  const filters = useOverviewFilters("notchhr-grievance-concept-overview-filters", ORG_FILTERS);
  const filterPanel = useEmployeeFilterPanel("notchhr-grievance-concept-overview-filters-panel");
  const [dialog, setDialog] = useState<GDialog>(null);
  const [dgDialog, setDgDialog] = useState<DgDialog>(null);
  const [flash, setFlash] = useState<Flash>(null);
  const dismiss = useCallback(() => setFlash(null), []);
  const open = (sub: string) => { setDialog(null); setDgDialog(null); onPageChange(sub); };
  const onNavigate = (id: string) => open(id === "overview" ? "" : id);
  const done = (message: string, next?: string) => { setDialog(null); setFlash({ tone: "success", message }); if (next) onPageChange(next); };
  // The test module's pages and dialogs navigate with its own routes; they map onto the Concept's.
  const dgGo = (r: DgRoute) => {
    setDgDialog(null);
    if (r.page === "policies") open(r.tab && r.tab !== "policies" ? `policies/${r.tab}` : "policies");
    else if (r.page === "case") open(`cases/${encodeURIComponent(r.caseId)}`);
    else if (r.page === "cases" || r.page === "investigations") open("cases");
    else if (r.page === "queries") open("queries");
    else if (r.page === "incident-reports") open("incidents");
    else if (r.page === "records") open("records");
    else if (r.page === "follow-ups") open("actions");
    else open("");
  };

  let title = META[nav].title;
  let crumbs: Crumb[] | undefined;
  if (route.page === "incident" || route.page === "query" || route.page === "case") {
    crumbs = [{ label: LABEL[nav], onClick: () => open(nav) }];
    if (route.page === "incident") title = `Incident Report ${route.id}`;
    else if (route.page === "query") title = s.queries.find(q => q.id === route.id)?.title ?? `Query ${route.id}`;
    else title = `Case ${s.cases.find(c => c.id === route.id)?.number ?? `#${route.id}`}`;
  }
  const description = route.page === "incident" ? "The report, the people involved, its history and the next workflow step."
    : route.page === "query" ? `Query ${route.id}: the queried employee, the response and the next workflow step.`
      : route.page === "case" ? "Case details, the people involved, the investigation and its history. Actions follow the case's state."
        : META[nav].description;
  const actions = route.page === "cases" ? <Button type="button" size="sm" onClick={() => setDialog({ kind: "create-case" })}>Create a Case</Button>
    : route.page === "queries" ? <Button type="button" size="sm" onClick={() => setDialog({ kind: "issue-query" })}>Issue Query</Button>
      : route.page === "overview" ? <>
          <Button type="button" size="sm" variant="outline" onClick={() => setDialog({ kind: "issue-query" })}>Issue Query</Button>
          <Button type="button" size="sm" onClick={() => setDialog({ kind: "create-case" })}>Create a Case</Button>
        </> : undefined;
  const dgProps = { viewMode, go: dgGo, openDialog: setDgDialog, concept: true };

  return (
    <ConceptFrame moduleLabel="Grievance" moduleId="grievance-concept" items={GRIEVANCE_CONCEPT_NAV} page={nav} onNavigate={onNavigate} overviewId="overview"
      crumbs={crumbs} title={title} description={description} actions={actions}
      filters={<OverviewFilterPanel state={filters} scopeLabel="Grievance records" onPopoverOpenChange={filterPanel.onPopoverOpenChange} />}
      filtersApplied={filters.activeCount > 0 || !filters.defaultRange} filterPanel={filterPanel}
      viewMode={viewMode} navigationPreference={navigationPreference} navigationControl={navigationControl}>
      <FlashBar flash={flash} onDismiss={dismiss} />
      <div key={page} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5" data-grievance-page={route.page}>
        {route.page === "overview" && <Overview filters={filters} onOpen={open} />}
        {(route.page === "incidents" || route.page === "cases" || route.page === "queries" || route.page === "records") && <RecordList kind={route.page as ListKind} onOpen={open} />}
        {route.page === "incident" && <IncidentPage id={route.id} openDialog={setDialog} onOpen={open} />}
        {route.page === "query" && <QueryPage id={route.id} openDialog={setDialog} onOpen={open} />}
        {route.page === "case" && <CasePage id={route.id} openDialog={setDialog} onOpen={open} />}
        {route.page === "policies" && <Policies tab={route.tab} {...dgProps} />}
        {route.page === "actions" && <FollowUpsPage {...dgProps} />}
      </div>
      <SimulatedNote>{route.page === "policies" || route.page === "actions" ? "Sample data from the Grievance test module design; it is shared with /grievance and not linked to employees. Changes are kept in this browser session only." : NOTE}</SimulatedNote>
      <GrievanceDialogs dialog={dialog} onClose={() => setDialog(null)} onDone={done} />
      <DgDialogs dialog={dgDialog} setDialog={setDgDialog} go={dgGo} />
    </ConceptFrame>
  );
}

/** Full address for a route, e.g. grievanceConceptRoutePath({ page: "case", id: "593094" }) → /grievance/concept/cases/593094. */
export const grievanceConceptRoutePath = (route: GrievanceConceptRoute) => grievanceConceptPath(grievanceConceptSubPath(route));
