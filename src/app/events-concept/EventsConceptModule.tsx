// ─── NotchHR Events Concept ───────────────────────────────────────────────────
// Proposed Events experience at /events/concept, in the Employee Module design: the shared Concept frame (Employee
// navigation shell, header, breadcrumb, the Overview's global filter band), an Employee-style Overview, and list
// filters in the All Employees pattern (a Filter button and filter panel above each list).
// It reads and writes the same session records as the existing Events module at /events.
import { useMemo, useState } from "react";
import { CalendarDays, CalendarPlus, FileText, Flag, LayoutDashboard, PartyPopper, TableProperties } from "lucide-react";
import type { EmployeeNavigationPreference, NavigationItem } from "../EmployeeNavigation";
import { Button } from "../components/ui/button";
import type { ViewMode } from "../tokens";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { ConceptFrame, useEmployeeFilterPanel } from "../concept-shared/ConceptFrame";
import { ListFilters } from "../concept-shared/ListFilters";
import { ORG_FILTERS, OverviewFilterPanel, useOverviewFilters } from "../concept-shared/OverviewFilters";
import { CompanyEventDialog, PublicHolidayDialog, TemplateDialog } from "../events/eventDialogs";
import { CalendarPage, Celebrations, Overview, Register, Templates } from "./pages";
import { FacetContext, type FacetGroup, type Selection } from "../volunteering-concept/facets";

export type EventsConceptPage = "overview" | "calendar" | "register" | "celebrations" | "templates";
export const EVENTS_CONCEPT_PAGES: Array<{ id: EventsConceptPage; label: string; icon: React.ElementType; title: string; description: string }> = [
  { id: "overview", label: "Events Overview", icon: LayoutDashboard, title: "Events Overview", description: "What is coming up, what needs setting up, and the events and celebrations in the reporting period at a glance." },
  { id: "calendar", label: "Events Calendar", icon: CalendarDays, title: "Events Calendar", description: "Company events, public holidays, birthdays and work anniversaries on one calendar." },
  { id: "register", label: "Events & Holidays", icon: TableProperties, title: "Events & Holidays", description: "Every company event and public holiday in one list, with its notification." },
  { id: "celebrations", label: "Birthdays & Anniversaries", icon: PartyPopper, title: "Birthdays & Anniversaries", description: "Employee birthdays and work anniversaries from the Employee records." },
  { id: "templates", label: "Templates & Notifications", icon: FileText, title: "Templates & Notifications", description: "Message templates and the anniversary notification setup." },
];
export const eventsConceptPageFromPath = (path: string): EventsConceptPage => {
  const slug = path.split("/").filter(Boolean)[2];
  return EVENTS_CONCEPT_PAGES.find(page => page.id === slug)?.id ?? "overview";
};

export type CreateKind = "event" | "holiday" | "template";

export function EventsConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: EventsConceptPage; onPageChange: (page: EventsConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const [creating, setCreating] = useState<CreateKind | null>(null);
  // List filters (Events & Holidays, Birthdays & Anniversaries): each page keeps its own selection. The register
  // starts on upcoming records, as before.
  const [groups, setGroups] = useState<FacetGroup[]>([]);
  const [selections, setSelections] = useState<Partial<Record<EventsConceptPage, Selection>>>({ register: { when: ["Upcoming"] } });
  // A hint from the Overview for the page it opens (e.g. work anniversaries on Birthdays & Anniversaries).
  const [hint, setHint] = useState<string | undefined>();
  const selection = selections[page] ?? {};
  const clean = (next: Selection) => Object.fromEntries(Object.entries(next).filter(([, values]) => values.length));
  const setSelection = (next: Selection) => setSelections(current => ({ ...current, [page]: clean(next) }));
  const facetValue = useMemo(() => ({ groups, setGroups, selection, setSelection }), [groups, selection, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const filters = useOverviewFilters("notchhr-events-concept-overview-filters", ORG_FILTERS);
  const panel = useEmployeeFilterPanel("notchhr-events-concept-overview-filters-panel");
  const meta = EVENTS_CONCEPT_PAGES.find(item => item.id === page)!;
  const navItems: NavigationItem[] = EVENTS_CONCEPT_PAGES.map(({ id, label, icon }) => ({ id, label, icon }));
  const navigate = (id: string) => { setGroups([]); setHint(undefined); onPageChange(id as EventsConceptPage); };
  /** Opens a page with its list filters preset (the records behind an Overview figure). */
  const openWith = (target: EventsConceptPage, preset?: Selection, nextHint?: string) => {
    setGroups([]);
    if (preset) setSelections(current => ({ ...current, [target]: clean(preset) }));
    setHint(nextHint);
    onPageChange(target);
  };
  const Page = { overview: Overview, calendar: CalendarPage, register: Register, celebrations: Celebrations, templates: Templates }[page];

  return (
    <>
      <FacetContext.Provider value={facetValue}>
        <ConceptFrame moduleLabel="Events" moduleId="events-concept" items={navItems} page={page} onNavigate={navigate} overviewId="overview"
          title={meta.title} description={meta.description}
          actions={<>
            <Button type="button" size="sm" onClick={() => setCreating("event")}><CalendarPlus /> Create Company Event</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setCreating("holiday")}><Flag /> Create Public Holiday</Button>
          </>}
          filters={<OverviewFilterPanel state={filters} onPopoverOpenChange={panel.onPopoverOpenChange}
            scopeLabel="Birthdays and anniversaries by employee; events and holidays by the employees they are assigned to" />}
          filtersApplied={filters.activeCount > 0 || !filters.defaultRange} filterPanel={panel}
          viewMode={viewMode} navigationPreference={navigationPreference} navigationControl={navigationControl}>
          {page !== "overview" && <ListFilters />}
          <div key={page} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
            <Page viewMode={viewMode} filters={filters} hint={hint} onNavigate={navigate} onOpen={openWith} onCreate={setCreating} />
          </div>
        </ConceptFrame>
      </FacetContext.Provider>
      <CompanyEventDialog open={creating === "event"} onClose={() => setCreating(null)} />
      <PublicHolidayDialog open={creating === "holiday"} withCategory onClose={() => setCreating(null)} />
      <TemplateDialog open={creating === "template"} onClose={() => setCreating(null)} />
    </>
  );
}
