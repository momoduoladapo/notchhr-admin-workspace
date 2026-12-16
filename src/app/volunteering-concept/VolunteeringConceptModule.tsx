// ─── NotchHR Volunteering Concept ─────────────────────────────────────────────
// Proposed Volunteering experience at /volunteering/concept, in the Employee Module design: the shared Concept frame
// (Employee navigation shell, header, breadcrumb, the Overview's global filter band), an Employee-style Overview, and
// list filters in the All Employees pattern (a Filter button and filter panel above each list). It uses its own
// records (conceptStore.ts), kept apart from /volunteering.
import { useMemo, useState } from "react";
import { CalendarPlus, ClipboardCheck, HandHeart, LayoutDashboard, RotateCcw, Tags, UserPlus, Users } from "lucide-react";
import type { EmployeeNavigationPreference, NavigationItem } from "../EmployeeNavigation";
import { Button } from "../components/ui/button";
import { toast } from "../lib/toast";
import type { ViewMode } from "../tokens";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../components/ui/alert-dialog";
import { ConceptFrame, useEmployeeFilterPanel } from "../concept-shared/ConceptFrame";
import { ListFilters } from "../concept-shared/ListFilters";
import { ORG_FILTERS, OverviewFilterPanel, useOverviewFilters } from "../concept-shared/OverviewFilters";
import { ConceptEventDialog } from "./conceptDialogs";
import { conceptActions, type CEvent } from "./conceptStore";
import { FacetContext, type FacetGroup, type Selection } from "./facets";
import { CategoriesPage, EventsPage, Overview, RequestsPage, VolunteersPage } from "./pages";

export type VolunteeringConceptPage = "overview" | "events" | "requests" | "categories" | "volunteers";
export const VOLUNTEERING_CONCEPT_PAGES: Array<{ id: VolunteeringConceptPage; label: string; icon: React.ElementType; title: string; description: string }> = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, title: "Volunteering Dashboard", description: "What needs your decision, what is coming up, and how employees are taking part." },
  { id: "events", label: "Volunteering Event", icon: HandHeart, title: "Volunteering Event", description: "Every volunteering event, with its volunteers, hours and status. Open an event to see who is taking part." },
  { id: "requests", label: "Event Requests", icon: ClipboardCheck, title: "Event Requests", description: "Decide employee applications, record attendance and approve volunteering hours." },
  { id: "categories", label: "Categories", icon: Tags, title: "Categories", description: "The categories events are grouped under, and how much each one is used." },
  { id: "volunteers", label: "Volunteers", icon: Users, title: "Volunteers", description: "Each employee's volunteering: events, hours and rating, from the Employee records." },
];
export const volunteeringConceptPageFromPath = (path: string): VolunteeringConceptPage => {
  const slug = path.split("/").filter(Boolean)[2];
  return VOLUNTEERING_CONCEPT_PAGES.find(page => page.id === slug)?.id ?? "overview";
};

const FILTER_KEY = "notchhr-volunteering-concept-overview-filters";

export function VolunteeringConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: VolunteeringConceptPage; onPageChange: (page: VolunteeringConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const [creating, setCreating] = useState<{ kind: CEvent["kind"]; editing: CEvent | null } | null>(null);
  const [resetting, setResetting] = useState(false);
  // List filters (All Employees pattern): each page registers its facets with useFacets and keeps its own selection.
  const [groups, setGroups] = useState<FacetGroup[]>([]);
  const [selections, setSelections] = useState<Partial<Record<VolunteeringConceptPage, Selection>>>({});
  // A hint from the Overview for the page it opens (e.g. the Event Requests tab).
  const [hint, setHint] = useState<string | undefined>();
  const selection = selections[page] ?? {};
  const clean = (next: Selection) => Object.fromEntries(Object.entries(next).filter(([, values]) => values.length));
  const setSelection = (next: Selection) => setSelections(current => ({ ...current, [page]: clean(next) }));
  const facetValue = useMemo(() => ({ groups, setGroups, selection, setSelection }), [groups, selection, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const filters = useOverviewFilters(FILTER_KEY, ORG_FILTERS);
  const panel = useEmployeeFilterPanel("notchhr-volunteering-concept-overview-filters-panel");
  const meta = VOLUNTEERING_CONCEPT_PAGES.find(item => item.id === page)!;
  const navItems: NavigationItem[] = VOLUNTEERING_CONCEPT_PAGES.map(({ id, label, icon }) => ({ id, label, icon }));
  const navigate = (id: string) => { setGroups([]); setHint(undefined); onPageChange(id as VolunteeringConceptPage); };
  /** Opens a page with its list filters preset (the records behind an Overview figure). */
  const openWith = (target: VolunteeringConceptPage, preset?: Selection, nextHint?: string) => {
    setGroups([]);
    if (preset) setSelections(current => ({ ...current, [target]: clean(preset) }));
    setHint(nextHint);
    onPageChange(target);
  };
  const Page = { overview: Overview, events: EventsPage, requests: RequestsPage, categories: CategoriesPage, volunteers: VolunteersPage }[page];

  return (
    <>
      <FacetContext.Provider value={facetValue}>
        <ConceptFrame moduleLabel="Volunteering" moduleId="volunteering-concept" items={navItems} page={page} onNavigate={navigate} overviewId="overview"
          title={meta.title} description={meta.description}
          actions={<>
            <Button type="button" size="sm" variant="ghost" onClick={() => setResetting(true)}><RotateCcw /> Start over</Button>
            <Button type="button" size="sm" onClick={() => setCreating({ kind: "open", editing: null })}><CalendarPlus /> Create Volunteering Event</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setCreating({ kind: "assigned", editing: null })}><UserPlus /> Create Event</Button>
          </>}
          filters={<OverviewFilterPanel state={filters} onPopoverOpenChange={panel.onPopoverOpenChange}
            scopeLabel="Volunteers, and events by the volunteers taking part" />}
          filtersApplied={filters.activeCount > 0 || !filters.defaultRange} filterPanel={panel}
          viewMode={viewMode} navigationPreference={navigationPreference} navigationControl={navigationControl}>
          {/* Events, categories and requests are this Concept's own records (conceptStore.ts); people come from the
              employee records. Nothing is saved to the Volunteering module. */}
          {page !== "overview" && <ListFilters />}
          <div key={page} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
            <Page viewMode={viewMode} filters={filters} hint={hint} onNavigate={navigate} onOpen={openWith}
              onCreate={kind => setCreating({ kind, editing: null })} onEdit={event => setCreating({ kind: event.kind, editing: event })} />
          </div>
        </ConceptFrame>
      </FacetContext.Provider>
      <ConceptEventDialog open={Boolean(creating)} initialKind={creating?.kind ?? "open"} editing={creating?.editing} onClose={() => setCreating(null)} />
      <AlertDialog open={resetting} onOpenChange={setResetting}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader><AlertDialogTitle className="text-base">Start over?</AlertDialogTitle><AlertDialogDescription className="text-xs">Your changes on these pages are removed and the starting events, categories and requests come back.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { conceptActions.reset(); setSelections({}); toast.success("Started over. Your changes were removed."); }}>Reset</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
