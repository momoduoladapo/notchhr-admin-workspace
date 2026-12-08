// ─── NotchHR Volunteering Concept ─────────────────────────────────────────────
// Proposed Volunteering experience at /volunteering/concept, following the Attendance Concept approach:
// Employee Module navigation shell, Employee Overview cards, and filters in the sidebar (or beside the
// results, or in a drawer on mobile). It uses its own DEMONSTRATION records, kept apart from /volunteering.
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { CalendarPlus, ChevronRight, ClipboardCheck, HandHeart, LayoutDashboard, RotateCcw, Tags, UserPlus, Users } from "lucide-react";
import { BackButton } from "../components/BackButton";
import { MODULE_THEME_SCOPE } from "../components/interactionTheme";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { Button } from "../components/ui/button";
import { toast } from "../lib/toast";
import { C, type ViewMode } from "../tokens";
import { ViewModeContext, useScreenViewMode } from "../attendance-concept/ui/kit";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../components/ui/alert-dialog";
import { ConceptEventDialog } from "./conceptDialogs";
import { conceptActions, type CEvent } from "./conceptStore";
import { FacetContext, FacetPanel, MobileFilters, type FacetGroup, type Selection } from "./facets";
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

export function VolunteeringConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: VolunteeringConceptPage; onPageChange: (page: VolunteeringConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const routerNavigate = useNavigate();
  const [creating, setCreating] = useState<{ kind: CEvent["kind"]; editing: CEvent | null } | null>(null);
  const [resetting, setResetting] = useState(false);
  const [groups, setGroups] = useState<FacetGroup[]>([]);
  const [selections, setSelections] = useState<Partial<Record<VolunteeringConceptPage, Selection>>>({});
  const selection = selections[page] ?? {};
  const setSelection = (next: Selection) => setSelections(current => ({ ...current, [page]: Object.fromEntries(Object.entries(next).filter(([, values]) => values.length)) }));
  const facetValue = useMemo(() => ({ groups, setGroups, selection, setSelection }), [groups, selection, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const isMobile = viewMode === "mobile";
  const sidebarFilters = navigationPreference === "sidebar" && !isMobile;
  const meta = VOLUNTEERING_CONCEPT_PAGES.find(item => item.id === page)!;
  const navItems: NavigationItem[] = VOLUNTEERING_CONCEPT_PAGES.map(({ id, label, icon }) => ({ id, label, icon }));
  const navigate = (id: string) => { setGroups([]); onPageChange(id as VolunteeringConceptPage); };
  const Page = { overview: Overview, events: EventsPage, requests: RequestsPage, categories: CategoriesPage, volunteers: VolunteersPage }[page];
  const panel = <FacetPanel groups={groups} selection={selection} onChange={setSelection} />;

  return (
    <ViewModeContext.Provider value={viewMode}>
      <FacetContext.Provider value={facetValue}>
        <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={navItems} menuLabel="Volunteering" sidebarFooter={sidebarFilters ? panel : undefined}>
          <div className={`flex h-full flex-col overflow-hidden font-['Poppins'] ${MODULE_THEME_SCOPE}`} style={{ background: C.bg, color: C.tertiary400 }}>
            <div className={`${isMobile ? "px-3" : "px-6"} flex-shrink-0 border-b border-border bg-white py-2`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <nav className="flex items-center gap-1.5" aria-label="Breadcrumb">
                  <BackButton showLabel className="mr-1" />
                  {page === "overview" ? (
                    <><Button type="button" variant="ghost" size="sm" onClick={() => routerNavigate("/dashboard")}>Dashboard</Button><ChevronRight className="size-3" /><strong className="text-[13px]">Volunteering</strong></>
                  ) : (
                    <><Button type="button" variant="ghost" size="sm" onClick={() => navigate("overview")}>Volunteering</Button><ChevronRight className="size-3" /><strong className="text-[13px]">{meta.label}</strong></>
                  )}
                </nav>
                {navigationControl}
              </div>
              {navigationPreference === "horizontal" && <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={navItems} />}
            </div>
            <main className={`${isMobile ? "p-3" : "p-5"} flex-1 overflow-y-auto`} aria-label={meta.title}>
              <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-5">
                {/* Internal note: events, categories and requests are generated in conceptStore.ts (not the Volunteering
                    module's records); employee names come from the employee records. Nothing is saved to Volunteering. */}
                <div className="flex justify-end">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setResetting(true)}><RotateCcw /> Start over</Button>
                </div>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className={`${page === "overview" ? "text-[20px]" : "text-[18px]"} font-bold`} style={{ color: C.tertiary400 }}>{meta.title}</h1>
                    <p className={`mt-1 max-w-4xl ${page === "overview" ? "text-[12px]" : "text-[11px]"}`} style={{ color: C.tertiary400 }}>{meta.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" size="sm" onClick={() => setCreating({ kind: "open", editing: null })}><CalendarPlus /> Create Volunteering Event</Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => setCreating({ kind: "assigned", editing: null })}><UserPlus /> Create Event</Button>
                  </div>
                </div>
                {isMobile && <MobileFilters />}
                <div className={!sidebarFilters && !isMobile && groups.length ? "grid items-start gap-4 [grid-template-columns:240px_minmax(0,1fr)]" : "grid grid-cols-[minmax(0,1fr)]"}>
                  {!sidebarFilters && !isMobile && groups.length > 0 && <aside className="sticky top-0 rounded-xl border border-border bg-white p-3">{panel}</aside>}
                  <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
                    <Page viewMode={viewMode} onNavigate={navigate} onCreate={kind => setCreating({ kind, editing: null })} onEdit={event => setCreating({ kind: event.kind, editing: event })} />
                  </div>
                </div>
              </div>
            </main>
          </div>
        </EmployeeNavigationShell>
      </FacetContext.Provider>
      <ConceptEventDialog open={Boolean(creating)} initialKind={creating?.kind ?? "open"} editing={creating?.editing} onClose={() => setCreating(null)} />
      <AlertDialog open={resetting} onOpenChange={setResetting}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader><AlertDialogTitle className="text-base">Start over?</AlertDialogTitle><AlertDialogDescription className="text-xs">Your changes on these pages are removed and the starting events, categories and requests come back.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { conceptActions.reset(); setSelections({}); toast.success("Started over. Your changes were removed."); }}>Reset</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ViewModeContext.Provider>
  );
}
