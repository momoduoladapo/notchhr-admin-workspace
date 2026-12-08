// ─── NotchHR Events Concept ───────────────────────────────────────────────────
// Proposed Events experience at /events/concept, following the Attendance Concept approach:
// Employee Module navigation shell, Employee Overview cards and one calculation layer.
// It reads and writes the same session records as the existing Events module at /events.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { CalendarDays, CalendarPlus, ChevronRight, FileText, Flag, LayoutDashboard, PartyPopper, TableProperties } from "lucide-react";
import { BackButton } from "../components/BackButton";
import { MODULE_THEME_SCOPE } from "../components/interactionTheme";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { Button } from "../components/ui/button";
import { C, type ViewMode } from "../tokens";
import { ViewModeContext, useScreenViewMode } from "../attendance-concept/ui/kit";
import { CompanyEventDialog, PublicHolidayDialog, TemplateDialog } from "../events/eventDialogs";
import { CalendarPage, Celebrations, Overview, Register, Templates } from "./pages";
import { FacetContext, FacetPanel, MobileFilters, type FacetGroup, type Selection } from "../volunteering-concept/facets";

export type EventsConceptPage = "overview" | "calendar" | "register" | "celebrations" | "templates";
export const EVENTS_CONCEPT_PAGES: Array<{ id: EventsConceptPage; label: string; icon: React.ElementType; title: string; description: string }> = [
  { id: "overview", label: "Events Overview", icon: LayoutDashboard, title: "Events Overview", description: "What is coming up, what needs setting up, and this month's events at a glance." },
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
  const routerNavigate = useNavigate();
  const [creating, setCreating] = useState<CreateKind | null>(null);
  // Faceted filters (Events & Holidays, Birthdays & Anniversaries): each page keeps its own selection. The register
  // starts on upcoming records, as before.
  const [groups, setGroups] = useState<FacetGroup[]>([]);
  const [selections, setSelections] = useState<Partial<Record<EventsConceptPage, Selection>>>({ register: { when: ["Upcoming"] } });
  const selection = selections[page] ?? {};
  const setSelection = (next: Selection) => setSelections(current => ({ ...current, [page]: Object.fromEntries(Object.entries(next).filter(([, values]) => values.length)) }));
  const facetValue = useMemo(() => ({ groups, setGroups, selection, setSelection }), [groups, selection, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const isMobile = viewMode === "mobile";
  const sidebarFilters = navigationPreference === "sidebar" && !isMobile;
  const panel = <FacetPanel groups={groups} selection={selection} onChange={setSelection} />;
  const meta = EVENTS_CONCEPT_PAGES.find(item => item.id === page)!;
  const navItems: NavigationItem[] = EVENTS_CONCEPT_PAGES.map(({ id, label, icon }) => ({ id, label, icon }));
  const navigate = (id: string) => { setGroups([]); onPageChange(id as EventsConceptPage); };
  const Page = { overview: Overview, calendar: CalendarPage, register: Register, celebrations: Celebrations, templates: Templates }[page];

  return (
    <ViewModeContext.Provider value={viewMode}>
      <FacetContext.Provider value={facetValue}>
      <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={navItems} menuLabel="Events" sidebarFooter={sidebarFilters && groups.length ? panel : undefined}>
        <div className={`flex h-full flex-col overflow-hidden font-['Poppins'] ${MODULE_THEME_SCOPE}`} style={{ background: C.bg, color: C.tertiary400 }}>
          <div className={`${isMobile ? "px-3" : "px-6"} flex-shrink-0 border-b border-border bg-white py-2`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <nav className="flex items-center gap-1.5" aria-label="Breadcrumb">
                <BackButton showLabel className="mr-1" />
                {page === "overview" ? (
                  <><Button type="button" variant="ghost" size="sm" onClick={() => routerNavigate("/dashboard")}>Dashboard</Button><ChevronRight className="size-3" /><strong className="text-[13px]">Events</strong></>
                ) : (
                  <><Button type="button" variant="ghost" size="sm" onClick={() => navigate("overview")}>Events</Button><ChevronRight className="size-3" /><strong className="text-[13px]">{meta.label}</strong></>
                )}
              </nav>
              {navigationControl}
            </div>
            {navigationPreference === "horizontal" && <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={navItems} />}
          </div>
          <main className={`${isMobile ? "p-3" : "p-5"} flex-1 overflow-y-auto`} aria-label={meta.title}>
            <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className={`${page === "overview" ? "text-[20px]" : "text-[18px]"} font-bold`} style={{ color: C.tertiary400 }}>{meta.title}</h1>
                  <p className={`mt-1 max-w-4xl ${page === "overview" ? "text-[12px]" : "text-[11px]"}`} style={{ color: C.tertiary400 }}>{meta.description}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" onClick={() => setCreating("event")}><CalendarPlus /> Create Company Event</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setCreating("holiday")}><Flag /> Create Public Holiday</Button>
                </div>
              </div>
              {isMobile && groups.length > 0 && <MobileFilters />}
              <div className={!sidebarFilters && !isMobile && groups.length ? "grid items-start gap-4 [grid-template-columns:240px_minmax(0,1fr)]" : "grid grid-cols-[minmax(0,1fr)]"}>
                {!sidebarFilters && !isMobile && groups.length > 0 && <aside className="sticky top-0 rounded-xl border border-border bg-white p-3">{panel}</aside>}
                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
                  <Page viewMode={viewMode} onNavigate={navigate} onCreate={setCreating} />
                </div>
              </div>
            </div>
          </main>
        </div>
      </EmployeeNavigationShell>
      </FacetContext.Provider>
      <CompanyEventDialog open={creating === "event"} onClose={() => setCreating(null)} />
      <PublicHolidayDialog open={creating === "holiday"} withCategory onClose={() => setCreating(null)} />
      <TemplateDialog open={creating === "template"} onClose={() => setCreating(null)} />
    </ViewModeContext.Provider>
  );
}
