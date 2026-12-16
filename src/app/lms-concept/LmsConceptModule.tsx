// ─── NotchHR LMS Concept ──────────────────────────────────────────────────────
// Proposed LMS experience at /lms/concept. Employee Module is the master template: the page frame is
// concept-shared/ConceptFrame (Employee navigation shell, header, the Overview's global filter band with "Hide filters
// panel"), the Dashboard uses the Employee Overview sections, and the course lists' filters use the All Employees
// "Filter" button and filter grid (concept-shared/ListFilters). Same pages, functions, dialogs and records as /lms,
// plus an employee-linked learner progress Dashboard and a Learners page.
import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { Button } from "../components/ui/button";
import type { EmployeeNavigationPreference, NavigationItem } from "../EmployeeNavigation";
import type { ViewMode } from "../tokens";
import { ViewModeContext, useScreenViewMode } from "../attendance-concept/ui/kit";
import { FacetContext, type FacetGroup, type Selection } from "../volunteering-concept/facets";
import { LMS_NAV, lmsPageFromPath, type LmsPage } from "../lms/LmsModule";
import { LmsDialogs, type LmsDialog } from "../lms/lmsDialogs";
import { CoursesPage, Recommendations, StudyReports, UploadPage, type PageProps } from "./pages";
import { ORG_FILTERS, OverviewFilterPanel, useOverviewFilters } from "../concept-shared/OverviewFilters";
import { ConceptFrame, useEmployeeFilterPanel } from "../concept-shared/ConceptFrame";
import { ListFilters } from "../concept-shared/ListFilters";
import { LearnersPage, LmsOverviewPage } from "./LmsPeople";

export type LmsConceptPage = LmsPage | "learners";
export const lmsConceptPageFromPath = (path: string): LmsConceptPage => (path.split("/").filter(Boolean)[2] === "learners" ? "learners" : lmsPageFromPath(path, 2));
/** The Test menu with the Concept's Learners page after Dashboard. */
export const LMS_CONCEPT_NAV: Array<NavigationItem & { id: LmsConceptPage }> = [...LMS_NAV.slice(0, 1), { id: "learners", label: "Learners", icon: Users }, ...LMS_NAV.slice(1)];
const FILTER_KEY = "notchhr-lms-concept-overview-filters";
const PANEL_KEY = "notchhr-lms-concept-overview-filters-panel";

const META: Record<LmsConceptPage, { title: string; description: string }> = {
  dashboard: { title: "LMS - Learning Management System", description: "Course enrolment and progress across your employees. Use the filters to focus on people and a reporting period." },
  learners: { title: "Learners", description: "Every employee's course enrolments and progress. Select a person to open their employee profile." },
  "upload-course": { title: "Upload Course", description: "Add a course with its video, transcript and test." },
  courses: { title: "Courses", description: "Every course, published or not. Recommend a course or change whether it is published." },
  "study-reports": { title: "Study Report", description: "How many employees are studying or have completed each course." },
  recommendations: { title: "Recommendation", description: "Courses recommended to employees." },
  "published-courses": { title: "Published Courses", description: "Courses employees can see." },
  "unpublished-courses": { title: "Unpublished Courses", description: "Courses employees cannot see yet." },
};
const FILTERED: LmsConceptPage[] = ["courses", "study-reports", "published-courses", "unpublished-courses"];

export function LmsConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: LmsConceptPage; onPageChange: (page: LmsConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const [dialog, setDialog] = useState<LmsDialog>(null);
  const filters = useOverviewFilters(FILTER_KEY, ORG_FILTERS);
  const filterPanel = useEmployeeFilterPanel(PANEL_KEY);
  const [groups, setGroups] = useState<FacetGroup[]>([]);
  const [selection, setSelectionState] = useState<Selection>({});
  const setSelection = (next: Selection) => setSelectionState(Object.fromEntries(Object.entries(next).filter(([, values]) => values.length)));
  const shown = FILTERED.includes(page) ? groups : [];
  const facetValue = useMemo(() => ({ groups: shown, setGroups, selection, setSelection }), [groups, selection, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const meta = META[page];
  // Each list keeps its own filters: changing page clears the selection.
  const navigate = (id: string) => { setSelection({}); onPageChange(id as LmsConceptPage); };
  const props: PageProps = { viewMode, openDialog: setDialog, onNavigate: navigate };

  return (
    <FacetContext.Provider value={facetValue}>
      <ConceptFrame moduleLabel="LMS" moduleId="lms" items={LMS_CONCEPT_NAV} page={page} onNavigate={navigate} overviewId="dashboard"
        title={meta.title} description={meta.description}
        actions={page === "courses" ? <Button type="button" size="sm" onClick={() => setDialog({ kind: "upload" })}>Upload Course</Button> : undefined}
        filters={<OverviewFilterPanel state={filters} scopeLabel="Course enrolments" onPopoverOpenChange={filterPanel.onPopoverOpenChange} />}
        filtersApplied={filters.activeCount > 0 || !filters.defaultRange} filterPanel={filterPanel}
        viewMode={previewViewMode} navigationPreference={navigationPreference} navigationControl={navigationControl}>
        {page === "dashboard" && <LmsOverviewPage filters={filters} />}
        {page === "learners" && <LearnersPage />}
        {page !== "dashboard" && page !== "learners" && (
          <>
            <ListFilters />
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
              {page === "upload-course" && <UploadPage {...props} />}
              {page === "courses" && <CoursesPage key="all" {...props} scope="all" />}
              {page === "study-reports" && <StudyReports {...props} />}
              {page === "recommendations" && <Recommendations {...props} />}
              {page === "published-courses" && <CoursesPage key="published" {...props} scope="published" />}
              {page === "unpublished-courses" && <CoursesPage key="unpublished" {...props} scope="unpublished" />}
            </div>
          </>
        )}
      </ConceptFrame>
      <ViewModeContext.Provider value={viewMode}>
        <LmsDialogs concept dialog={dialog} setDialog={setDialog} onNavigate={navigate} />
      </ViewModeContext.Provider>
    </FacetContext.Provider>
  );
}
