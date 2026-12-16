// ─── NotchHR Learning & Development Concept ───────────────────────────────────
// Proposed L&D experience at /learning-development/concept. Employee Module is the master template: the page frame is
// concept-shared/ConceptFrame (Employee navigation shell, header, the Overview's global filter band with "Hide filters
// panel"), the Overview uses the Employee Overview sections, and list filters use the All Employees "Filter" button
// and filter grid (concept-shared/ListFilters). Same pages, functions, dialogs and records as /learning-development,
// plus an employee-linked Overview and a Participants page.
import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { Button } from "../components/ui/button";
import type { EmployeeNavigationPreference, NavigationItem } from "../EmployeeNavigation";
import type { ViewMode } from "../tokens";
import { ViewModeContext, useScreenViewMode } from "../attendance-concept/ui/kit";
import { FacetContext, type FacetGroup, type Selection } from "../volunteering-concept/facets";
import { LD_DESCRIPTION, LD_NAV, LdPageContent, ldPageFromPath, type LdPage } from "../learning-development/LdModule";
import { LdDialogs, type LdDialog } from "../learning-development/ldDialogs";
import { ORG_FILTERS, OverviewFilterPanel, useOverviewFilters } from "../concept-shared/OverviewFilters";
import { ConceptFrame, useEmployeeFilterPanel } from "../concept-shared/ConceptFrame";
import { ListFilters } from "../concept-shared/ListFilters";
import { LdOverviewPage, ParticipantsPage, RecentActivitiesSection } from "./LdPeople";

export type LdConceptPage = LdPage | "participants";
export const ldConceptPageFromPath = (path: string): LdConceptPage => (path.split("/").filter(Boolean)[2] === "participants" ? "participants" : ldPageFromPath(path, 2));
/** The Test menu with the Concept's Participants page after Overview. */
export const LD_CONCEPT_NAV: Array<NavigationItem & { id: LdConceptPage }> = [...LD_NAV.slice(0, 1), { id: "participants", label: "Participants", icon: Users }, ...LD_NAV.slice(1)];
const TITLES: Record<LdConceptPage, string> = { overview: "Learning & Development", participants: "Participants", trainings: "Trainings", requests: "Training Requests", feedback: "Feedback", courses: "Courses", budget: "Expenditure" };
const DESCRIPTIONS: Partial<Record<LdConceptPage, string>> = {
  overview: "Training across your employees: who was invited and trained, requests and spend. Use the filters to focus on people and a reporting period.",
  participants: "Every employee's training invitations and requests. Select a person to open their employee profile.",
};
const FACET_PAGES: LdConceptPage[] = ["trainings", "requests", "courses", "budget"];
const FILTER_KEY = "notchhr-ld-concept-overview-filters";
const PANEL_KEY = "notchhr-ld-concept-overview-filters-panel";

export function LdConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: LdConceptPage; onPageChange: (page: LdConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const [dialog, setDialog] = useState<LdDialog>(null);
  const filters = useOverviewFilters(FILTER_KEY, ORG_FILTERS);
  const filterPanel = useEmployeeFilterPanel(PANEL_KEY);
  const [groups, setGroups] = useState<FacetGroup[]>([]);
  const [selection, setSelectionState] = useState<Selection>({});
  const setSelection = (next: Selection) => setSelectionState(Object.fromEntries(Object.entries(next).filter(([, values]) => values.length)));
  const shown = FACET_PAGES.includes(page) ? groups : [];
  const facetValue = useMemo(() => ({ groups: shown, setGroups, selection, setSelection }), [groups, selection, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const navigate = (id: string) => { setSelectionState({}); onPageChange(id as LdConceptPage); };
  const primary = page === "courses" ? { label: "Create Course", open: () => setDialog({ kind: "create-course" }) }
    : page === "budget" ? { label: "Create Budget", open: () => setDialog({ kind: "create-budget" }) }
    : page === "requests" || page === "participants" ? null : { label: "Create Training", open: () => setDialog({ kind: "create-training" }) };

  return (
    <FacetContext.Provider value={facetValue}>
      <ConceptFrame moduleLabel="Learning & Development" moduleId="learning-development" items={LD_CONCEPT_NAV} page={page} onNavigate={navigate} overviewId="overview"
        title={TITLES[page]} description={DESCRIPTIONS[page] ?? LD_DESCRIPTION}
        actions={primary ? <Button type="button" size="sm" onClick={primary.open}>{primary.label}</Button> : undefined}
        filters={<OverviewFilterPanel state={filters} scopeLabel="Training records" onPopoverOpenChange={filterPanel.onPopoverOpenChange} />}
        filtersApplied={filters.activeCount > 0 || !filters.defaultRange} filterPanel={filterPanel}
        viewMode={previewViewMode} navigationPreference={navigationPreference} navigationControl={navigationControl}>
        {page === "overview" ? <LdOverviewPage filters={filters} activities={<RecentActivitiesSection viewMode={viewMode} openDialog={setDialog} onNavigate={navigate} />} />
          : page === "participants" ? <ParticipantsPage />
          : <>
              <ListFilters />
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
                <LdPageContent page={page} viewMode={viewMode} openDialog={setDialog} onNavigate={navigate} concept />
              </div>
            </>}
      </ConceptFrame>
      <ViewModeContext.Provider value={viewMode}>
        <LdDialogs concept dialog={dialog} setDialog={setDialog} onNavigate={navigate} />
      </ViewModeContext.Provider>
    </FacetContext.Provider>
  );
}
