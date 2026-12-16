// ─── NotchHR Confirmation Concept ─────────────────────────────────────────────
// Confirmation at /confirmation/concept in the Employee Module design (concept-shared/ConceptFrame): the Employee
// navigation shell and header, the Employee global filter band on the Overview (organisation scope plus a reporting
// period over probation end dates), the Employee Overview sections, and the All Employees list filter pattern
// (concept-shared/ListFilters) instead of sidebar filters. Same pages, functions and records as /confirmation.
import { useMemo, useState } from "react";
import { ClipboardList, FileText, LayoutDashboard } from "lucide-react";
import { Button } from "../components/ui/button";
import { type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { type ViewMode } from "../tokens";
import { ConfirmationDialogs, type ConfirmationDialog } from "../confirmation/confirmationDialogs";
import type { EvaluationTab } from "../confirmation/ConfirmationModule";
import { FacetContext, type FacetGroup, type Selection } from "../volunteering-concept/facets";
import { EvaluationsPage, Overview, PoliciesPage } from "./pages";
import { ConceptFrame, useEmployeeFilterPanel } from "../concept-shared/ConceptFrame";
import { CURRENT_PERIOD, ORG_FILTERS, OverviewFilterPanel, useOverviewFilters, type DateRange } from "../concept-shared/OverviewFilters";
import { ListFilters } from "../concept-shared/ListFilters";
import { SEED_EMPLOYEES } from "../concept-shared/people";
import { useScreenViewMode } from "../attendance-concept/ui/kit";

// Global Overview filters: organisation scope plus a reporting period over probation end dates. The default period
// runs from the earliest probation end on record to this month, so the default view shows everyone.
const FIRST_PROBATION_END = SEED_EMPLOYEES.reduce((min, e) => (e.probationEnd && e.probationEnd < min ? e.probationEnd : min), "9999-12-31");
const CONFIRMATION_RANGE: DateRange = { start: { year: Number(FIRST_PROBATION_END.slice(0, 4)), month: Number(FIRST_PROBATION_END.slice(5, 7)) - 1 }, end: CURRENT_PERIOD };

export type ConfirmationConceptPage = "overview" | "policies" | "evaluations";
const PAGES: Array<{ id: ConfirmationConceptPage; label: string; icon: React.ElementType; title: string; description: string }> = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, title: "Confirmation Dashboard", description: "Who is due for confirmation, and who has been confirmed." },
  { id: "policies", label: "Policies", icon: FileText, title: "All Policies", description: "The rules an employee must meet to be confirmed." },
  { id: "evaluations", label: "Evaluations", icon: ClipboardList, title: "Evaluations", description: "Evaluation questions, and where each employee stands." },
];
export const confirmationConceptPageFromPath = (path: string): ConfirmationConceptPage => {
  const slug = path.split("/").filter(Boolean)[2];
  return PAGES.find(page => page.id === slug)?.id ?? "overview";
};

export function ConfirmationConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: ConfirmationConceptPage; onPageChange: (page: ConfirmationConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const [dialog, setDialog] = useState<ConfirmationDialog>(null);
  const [tab, setTab] = useState<EvaluationTab>("unconfirmed");
  const [groups, setGroups] = useState<FacetGroup[]>([]);
  const [selection, setSelectionState] = useState<Selection>({});
  const setSelection = (next: Selection) => setSelectionState(Object.fromEntries(Object.entries(next).filter(([, values]) => values.length)));
  const filterPanel = useEmployeeFilterPanel("notchhr-confirmation-overview-filters-panel");
  const overviewFilters = useOverviewFilters("notchhr-confirmation-concept-filters-v1", ORG_FILTERS, CONFIRMATION_RANGE);
  // List filters belong to the Unconfirmed Employees list, the only list with records to narrow.
  const shown = page === "evaluations" && tab === "unconfirmed" ? groups : [];
  const facetValue = useMemo(() => ({ groups: shown, setGroups, selection, setSelection }), [groups, selection, page, tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const meta = PAGES.find(item => item.id === page)!;
  const navItems: NavigationItem[] = PAGES.map(({ id, label, icon }) => ({ id, label, icon }));
  const navigate = (id: string) => onPageChange(id as ConfirmationConceptPage);
  const openList = (next: EvaluationTab, filters: Selection = {}) => { setTab(next); setSelection(filters); if (page !== "evaluations") onPageChange("evaluations"); };
  const create = (kind: "policy" | "question" | "eligibility", label: string, variant: "default" | "outline" = "default") =>
    <Button type="button" size="sm" variant={variant} onClick={() => setDialog({ kind })}>{label}</Button>;

  return (
    <>
      <FacetContext.Provider value={facetValue}>
        <ConceptFrame moduleLabel="Confirmation" moduleId="confirmation" items={navItems} page={page} onNavigate={navigate} overviewId="overview"
          title={meta.title} description={meta.description}
          viewMode={viewMode} navigationPreference={navigationPreference} navigationControl={navigationControl}
          filters={<OverviewFilterPanel state={overviewFilters} scopeLabel="Employees · probation end dates" initialRange={CONFIRMATION_RANGE} onPopoverOpenChange={filterPanel.onPopoverOpenChange} />}
          filterPanel={filterPanel} filtersApplied={overviewFilters.activeCount > 0 || !overviewFilters.defaultRange}
          actions={<>
            {page === "overview" && <>{create("eligibility", "Confirm Employee")}{create("policy", "Create Evaluation Policy", "outline")}{create("question", "Create Evaluation Question", "outline")}</>}
            {page === "policies" && create("policy", "Create New Policy")}
            {page === "evaluations" && create("question", "Create Evaluation Question")}
          </>}>
          <ListFilters />
          {page === "overview" && <Overview viewMode={viewMode} openList={openList} filters={overviewFilters} />}
          {page === "policies" && <PoliciesPage viewMode={viewMode} openDialog={setDialog} />}
          {page === "evaluations" && <EvaluationsPage viewMode={viewMode} openDialog={setDialog} tab={tab} onTabChange={setTab} />}
        </ConceptFrame>
      </FacetContext.Provider>
      <ConfirmationDialogs concept dialog={dialog} setDialog={setDialog} onQuestionSaved={() => openList("questions")} />
    </>
  );
}
