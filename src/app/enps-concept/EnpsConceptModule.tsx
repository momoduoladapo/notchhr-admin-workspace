// ─── NotchHR eNPS Concept ─────────────────────────────────────────────────────
// Proposed eNPS experience at /enps/concept (Admin Workspace: HR manages surveys and reads results), built on the
// Employee Module master template through concept-shared: ConceptFrame (Employee navigation shell, header, the
// Overview's global filter band with "Hide filters panel"), the Employee Overview sections (OverviewKit) and the All
// Employees list filters (ListFilters: a Filter button and a grid panel in the content area, no sidebar filters).
//
// Overview scores come from the quarterly eNPS pulse answered by employees in the directory (results.ts: the
// responses workforce.ts `surveyResult` works out for the Dashboard's eNPS card), so the global filters (department,
// branch, employment type, job role, cadre, reporting period) scope every figure. Survey records, templates and
// insights are the test module's (enps/enpsData store), with its create-survey, template, insight, score and
// respondents dialogs. Viewing a survey uses the Concept's own dialog, which shows totals only (see dialogs.tsx).
// Confidentiality: no screen shows which employee gave which answer, and groups with fewer than five responses show
// no answers or score.
import { useMemo, useState } from "react";
import { ClipboardList, LayoutDashboard } from "lucide-react";
import { Button } from "../components/ui/button";
import type { EmployeeNavigationPreference, NavigationItem } from "../EmployeeNavigation";
import type { ViewMode } from "../tokens";
import { ViewModeContext, useScreenViewMode } from "../attendance-concept/ui/kit";
import { ConceptFrame, useEmployeeFilterPanel } from "../concept-shared/ConceptFrame";
import { ORG_FILTERS, OverviewFilterPanel, useOverviewFilters, type FilterDef } from "../concept-shared/OverviewFilters";
import { SEED_EMPLOYEES } from "../concept-shared/people";
import { EnpsDialogs, type EnpsDialog } from "../enps/enpsDialogs";
import { FacetContext, type FacetGroup, type Selection } from "../volunteering-concept/facets";
import { CADRE_NAMES } from "../workforce";
import { RoundDialog, ViewSurveyDialog, type GroupKey } from "./dialogs";
import { Overview, SurveysPage } from "./pages";

export type EnpsConceptPage = "overview" | "surveys";
const PAGES: Array<{ id: EnpsConceptPage; label: string; icon: React.ElementType; title: string; description: string }> = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, title: "ENPS - Employee Net Promoter Score",
    description: "How likely employees are to recommend the company as a place to work, from the quarterly eNPS pulse, and the surveys HR has created. Use the filters to focus on people and a reporting period. Answers are confidential: only totals are shown." },
  { id: "surveys", label: "Surveys", icon: ClipboardList, title: "All Surveys",
    description: "Every survey HR has created. Open a survey for its questions and response totals, or create one from a blank form or a template." },
];
const NAV: NavigationItem[] = PAGES.map(({ id, label, icon }) => ({ id, label, icon }));
export const enpsConceptPageFromPath = (path: string): EnpsConceptPage => (path.split("/").filter(Boolean)[2] === "surveys" ? "surveys" : "overview");

/** The Employee Overview filters, plus Job Role and Cadre (the test module's other respondent groups). */
const JOB_ROLES = [...new Set(SEED_EMPLOYEES.map(e => e.jobRole))].sort();
const ENPS_FILTERS: FilterDef[] = [
  ...ORG_FILTERS,
  { key: "jobRole", label: "Job Role", options: JOB_ROLES, match: (e, v) => e.jobRole === v },
  { key: "cadre", label: "Cadre", options: CADRE_NAMES, match: (e, v) => e.cadre === v },
];
const FILTER_KEY = "notchhr-enps-concept-overview-filters";
const PANEL_KEY = "notchhr-enps-concept-overview-filters-panel";
const SCOPE_LABEL = "Pulse answers of employees in the filters; surveys by date created and audience";

export function EnpsConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: EnpsConceptPage; onPageChange: (page: EnpsConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const [dialog, setDialog] = useState<EnpsDialog>(null);
  const [round, setRound] = useState<{ key: string; group: GroupKey } | null>(null);
  const filters = useOverviewFilters(FILTER_KEY, ENPS_FILTERS);
  const filterPanel = useEmployeeFilterPanel(PANEL_KEY);
  const [groups, setGroups] = useState<FacetGroup[]>([]);
  const [selection, setSelectionState] = useState<Selection>({});
  const setSelection = (next: Selection) => setSelectionState(Object.fromEntries(Object.entries(next).filter(([, values]) => values.length)));
  const shown = page === "surveys" ? groups : [];
  const facetValue = useMemo(() => ({ groups: shown, setGroups, selection, setSelection }), [groups, selection, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const meta = PAGES.find(item => item.id === page)!;
  const navigate = (id: string) => onPageChange(id as EnpsConceptPage);
  const openSurveys = (next: Selection = {}) => { setSelection(next); onPageChange("surveys"); };
  const scopeText = filters.activeCount ? `${filters.activeCount} filter selections applied` : "Organisation-wide";

  return (
    <FacetContext.Provider value={facetValue}>
      <ConceptFrame moduleLabel="ENPS" moduleId="enps-concept" items={NAV} page={page} onNavigate={navigate} overviewId="overview"
        title={meta.title} description={meta.description}
        actions={<Button type="button" size="sm" onClick={() => setDialog({ kind: "options" })}>Create Survey</Button>}
        filters={<OverviewFilterPanel state={filters} scopeLabel={SCOPE_LABEL} onPopoverOpenChange={filterPanel.onPopoverOpenChange} />}
        filtersApplied={filters.activeCount > 0 || !filters.defaultRange} filterPanel={filterPanel}
        viewMode={previewViewMode} navigationPreference={navigationPreference} navigationControl={navigationControl}>
        {page === "overview"
          ? <Overview filters={filters} openDialog={setDialog} openSurveys={openSurveys} openRound={(key, group = "department") => setRound({ key, group })} />
          : <SurveysPage openDialog={setDialog} onFacet={setSelection} />}
      </ConceptFrame>
      <ViewModeContext.Provider value={viewMode}>
        {/* The test module's dialogs, except viewing a survey: the Concept's own view shows totals only. */}
        <EnpsDialogs concept dialog={dialog?.kind === "view" ? null : dialog} setDialog={setDialog} onFilter={() => undefined} />
        <ViewSurveyDialog view={dialog?.kind === "view" ? dialog : null} onClose={() => setDialog(null)} />
        <RoundDialog key={round ? `${round.key}-${round.group}` : "none"} roundKey={round?.key ?? null} initialGroup={round?.group} match={filters.matches}
          scopeText={scopeText} onClose={() => setRound(null)} onExplain={() => { setRound(null); setDialog({ kind: "score" }); }} />
      </ViewModeContext.Provider>
    </FacetContext.Provider>
  );
}
