// ─── NotchHR Attendance (concept experience) ──────────────────────────────────
// Frontend-only presentation build at /attendance-concept. Navigation follows the NotchHR test reference:
// Attendance Overview, Attendance List, Attendance Issues, Shift Management, Devices List and Attendance Settings.
// The global attendance filters (ui/GlobalFilters) sit under the header on the Attendance Overview only, as the
// Employee Overview's global workforce filters do.
// Devices List and Attendance Settings are the Attendance module's own pages (src/app/attendance), so both
// Attendance experiences share the same devices and settings.

import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { CalendarClock, ChevronRight, ClipboardList, ShieldAlert, EyeOff, LayoutDashboard, Loader2, MonitorSmartphone, PhoneCall, Settings2, SlidersHorizontal, Undo2, X, CalendarPlus } from "lucide-react";
import { BackButton } from "../components/BackButton";
import { CardTipsContext } from "../components/CardTip";
import { MODULE_THEME_SCOPE } from "../components/interactionTheme";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { Button } from "../components/ui/button";
import { C, type ViewMode } from "../tokens";
import { AttendanceContext, useAttendanceState } from "../attendance/attendanceData";
import { DevicesListPage } from "../attendance/DevicesListPage";
import { AttendanceSettingsPage } from "../attendance/AttendanceSettingsPage";
import { ConceptProvider, PAGE_FILTERS, useConcept, type ConceptPage } from "./state/conceptStore";
import { ShiftSetupProvider, useShiftSetup } from "./state/shiftSetup";
import { IssueReviewProvider } from "./state/issueReviews";
import { TEXT, ViewModeContext, useScreenViewMode } from "./ui/kit";
import { CallInShiftDialog } from "./ui/CallInShiftDialog";
import { GlobalFilters, useFilterState } from "./ui/GlobalFilters";
import { AttendanceList, type AttendanceListTab } from "./pages/AttendanceList";
import { AttendanceIssues, IssueReviewPage } from "./pages/AttendanceIssues";
import { Overview } from "./pages/Overview";
import { ShiftManagement, type ShiftManagementTab } from "./pages/ShiftManagement";
import { CreateShiftTemplate } from "./pages/CreateShiftTemplate";

type NavPage = "overview" | "attendance-list" | "attendance-issues" | "shift-management" | "devices-list" | "settings";
/** The Overview's text is the design system's body colour (#5E5873) in light mode; dark mode is unchanged. */
const OVERVIEW_INK = "[--c-tertiary400:var(--brand-tertiary)] dark:[--c-tertiary400:var(--brand-tertiary400)]";
const FILTER_PANEL_KEY = "notchhr-attendance-filters-panel";
export const CONCEPT_PAGES: Array<{ id: NavPage; label: string; icon: React.ElementType; title: string; description: string }> = [
  { id: "overview", label: "Attendance Overview", icon: LayoutDashboard, title: "Attendance Overview", description: "Today's attendance, this month's results and what needs attention." },
  { id: "attendance-list", label: "Attendance List", icon: ClipboardList, title: "Attendance List", description: "Attendance records, employee shift availability and attendance rates, and the assignment calendar." },
  { id: "attendance-issues", label: "Attendance Issues", icon: ShieldAlert, title: "Attendance Issues", description: "Find, investigate and resolve attendance problems: late and very late arrivals, missing clock-ins and clock-outs, unexplained absences, early departures, incomplete records and discrepancies." },
  { id: "shift-management", label: "Shift Management", icon: CalendarClock, title: "Shift Management", description: "Schedule patterns, who works which shift, and call in shifts." },
  { id: "devices-list", label: "Devices List", icon: MonitorSmartphone, title: "Devices List", description: "Clock-in devices registered for your organisation." },
  { id: "settings", label: "Attendance Settings", icon: Settings2, title: "Attendance Settings", description: "Shift assignment, timezone, shift blocks, devices and geofenced clock-in." },
];

/** Page from the address. Earlier concept addresses open the nearest page: the planner and calendar open Shift Management,
 *  and the register (the earlier list of attendance records) opens the Attendance List. */
export const conceptPageFromPath = (path: string): ConceptPage => {
  const slug = path.split("/").filter(Boolean)[1];
  if (slug === "create-shift-template") return "create-shift-template";
  // An issue's review page: /attendance-concept/attendance-issues/review/<issue key>
  if (slug === "attendance-issues" && path.split("/").filter(Boolean)[2] === "review") return "issue-review";
  if (slug === "planner" || slug === "calendar") return "shift-management";
  if (slug === "register") return "attendance-list";
  // Attendance Issues replaces the earlier Exceptions page.
  if (slug === "exceptions") return "attendance-issues";
  return CONCEPT_PAGES.find(page => page.id === slug)?.id ?? "overview";
};

function Shell({ page, onPageChange, viewMode, navigationPreference, navigationControl, organisationBranches }: { page: ConceptPage; onPageChange: (page: ConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode; organisationBranches: string[] }) {
  const { lastAction, dismissLastAction, undoBatch, setFocus } = useConcept();
  const { setCallInOpen, editingId, setEditingId } = useShiftSetup();
  const routerNavigate = useNavigate();
  const location = useLocation();
  const reviewKey = page === "issue-review" ? decodeURIComponent(location.pathname.split("/").filter(Boolean).slice(3).join("/")) : "";
  const openIssue = (key: string) => routerNavigate(`/attendance-concept/attendance-issues/review/${encodeURIComponent(key)}`);
  const backToIssues = () => onPageChange("attendance-issues");
  const [shiftTab, setShiftTab] = useState<ShiftManagementTab>("policies");
  const [listTab, setListTab] = useState<AttendanceListTab>("attendance");
  const isMobile = viewMode === "mobile";
  const navPage: NavPage = page === "create-shift-template" ? "shift-management" : page === "issue-review" ? "attendance-issues" : (CONCEPT_PAGES.some(item => item.id === page) ? page as NavPage : "overview");
  const meta = CONCEPT_PAGES.find(item => item.id === navPage)!;
  const navItems: NavigationItem[] = CONCEPT_PAGES.map(({ id, label, icon }) => ({ id, label, icon }));
  const navigate = (id: string) => { setFocus({}); onPageChange(id as ConceptPage); };

  // Global filters: Employee Overview behaviour. "Hide filters panel" keeps the panel closed (filters still apply);
  // otherwise it stays at the top and tucks away while scrolling down, coming back when scrolling up.
  const filterKeys = PAGE_FILTERS[page] ?? [];
  const showFilters = filterKeys.length > 0;
  const { active: activeFilters, periodChanged } = useFilterState(filterKeys);
  const [filtersVisible, setFiltersVisible] = useState(true);
  // Phones start with the panel folded (it would fill most of the screen) until the user opens it.
  const [panelHidden, setPanelHidden] = useState(() => { try { const saved = sessionStorage.getItem(FILTER_PANEL_KEY); return saved ? saved === "hidden" : isMobile; } catch { return isMobile; } });
  const togglePanelHidden = () => setPanelHidden(current => {
    const next = !current;
    try { sessionStorage.setItem(FILTER_PANEL_KEY, next ? "hidden" : "shown"); } catch { /* storage unavailable: lasts for this visit */ }
    if (!next) setFiltersVisible(true);
    return next;
  });
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const filterRegionRef = useRef<HTMLDivElement>(null);
  const keyboardFilterFocusRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const scrollDistanceRef = useRef(0);
  const scrollDirectionRef = useRef<"up" | "down">("up");
  useEffect(() => { setFiltersVisible(true); lastScrollTopRef.current = 0; }, [page]);
  const handleScroll = (event: React.UIEvent<HTMLElement>) => {
    const currentScrollTop = event.currentTarget.scrollTop;
    const delta = currentScrollTop - lastScrollTopRef.current;
    if (Math.abs(delta) < 1) return;
    const direction = delta > 0 ? "down" : "up";
    if (direction !== scrollDirectionRef.current) { scrollDirectionRef.current = direction; scrollDistanceRef.current = 0; }
    scrollDistanceRef.current += Math.abs(delta);
    lastScrollTopRef.current = currentScrollTop;
    if (currentScrollTop <= 8) { setFiltersVisible(true); scrollDistanceRef.current = 0; return; }
    if (scrollDistanceRef.current < 20) return;
    if (direction === "up") setFiltersVisible(true);
    else {
      const focusInsideFilters = keyboardFilterFocusRef.current && (filterRegionRef.current?.contains(document.activeElement) ?? false);
      if (!filterPopoverOpen && !focusInsideFilters) setFiltersVisible(false);
    }
    scrollDistanceRef.current = 0;
  };
  const panelOpen = filtersVisible && !panelHidden;
  const createTemplate = () => { setEditingId(null); onPageChange("create-shift-template"); };
  const editTemplate = (id: string) => { setEditingId(id); onPageChange("create-shift-template"); };
  const templateDone = () => { setShiftTab("policies"); onPageChange("shift-management"); };
  const horizontalNavigation = navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={navPage} onNavigate={navigate} items={navItems} /> : null;

  // Devices List and Attendance Settings: the Attendance module's pages, with their own header.
  if (page === "devices-list" || page === "settings") {
    const common = { viewMode, onModuleHome: () => onPageChange("overview"), navigationControl, horizontalNavigation };
    return (
      <EmployeeNavigationShell preference={navigationPreference} activeItem={navPage} onNavigate={navigate} viewMode={viewMode} items={navItems} menuLabel="Attendance">
        <div className={`h-full ${MODULE_THEME_SCOPE}`}>
          {page === "devices-list" ? <DevicesListPage {...common} /> : <AttendanceSettingsPage {...common} organisationBranches={organisationBranches} onOpenDevices={() => onPageChange("devices-list")} />}
        </div>
      </EmployeeNavigationShell>
    );
  }

  const creating = page === "create-shift-template";
  const reviewing = page === "issue-review";
  const title = creating ? (editingId ? "Edit Shift Template" : "Create Shift Template") : reviewing ? "Review Issue" : meta.title;
  const description = creating ? "Set the schedule pattern, its shift blocks and its attendance policies." : reviewing ? "Investigate the issue, record notes and the employee's explanation, apply a decision and resolve it. Unfinished entries are saved as a draft automatically." : meta.description;
  // Create Call In Shift and Create Shift Template belong to Shift Management, so they are shown on its header only.
  const actions = page === "shift-management" && (
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" size="sm" onClick={() => setCallInOpen(true)}><PhoneCall /> Create Call In Shift</Button>
      <Button type="button" size="sm" onClick={createTemplate}><CalendarPlus /> Create Shift Template</Button>
    </div>
  );
  return (
    <ViewModeContext.Provider value={viewMode}>
      <EmployeeNavigationShell preference={navigationPreference} activeItem={navPage} onNavigate={navigate} viewMode={viewMode} items={navItems} menuLabel="Attendance">
        <div className={`flex h-full flex-col overflow-hidden font-['Poppins'] ${MODULE_THEME_SCOPE}`} style={{ background: C.bg, color: C.tertiary400 }}>
          {/* Header bar: Employee Overview pattern */}
          <div className={`${isMobile ? "px-3" : "px-6"} flex-shrink-0 border-b border-border bg-white py-2`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <nav className="flex flex-wrap items-center gap-1.5" aria-label="Breadcrumb">
                <BackButton showLabel className="mr-1" />
                {page === "overview" ? (
                  <><Button type="button" variant="ghost" size="sm" onClick={() => routerNavigate("/dashboard")}>Dashboard</Button><ChevronRight className="size-3" /><strong className="text-[13px]">Attendance</strong></>
                ) : (
                  <>
                    <Button type="button" variant="ghost" size="sm" onClick={() => onPageChange("overview")}>Attendance</Button><ChevronRight className="size-3" />
                    {creating ? <><Button type="button" variant="ghost" size="sm" onClick={templateDone}>Shift Management</Button><ChevronRight className="size-3" /><strong className="text-[13px]">{title}</strong></>
                      : reviewing ? <><Button type="button" variant="ghost" size="sm" onClick={backToIssues}>Attendance Issues</Button><ChevronRight className="size-3" /><strong className="text-[13px]">Review Issue</strong></>
                      : <strong className="text-[13px]">{meta.label}</strong>}
                  </>
                )}
              </nav>
              {/* Phones, Overview: one row that scrolls sideways, so the page starts higher. */}
              <div className={page === "overview" && isMobile ? "flex w-full items-center gap-2 overflow-x-auto [scrollbar-width:none] [&>*]:flex-shrink-0 [&_div]:flex-nowrap [&_span]:flex-nowrap" : "flex flex-wrap items-center gap-2"}>
                {showFilters && panelHidden && (activeFilters > 0 || periodChanged) && (
                  <span className="text-[11px]" style={{ color: C.tertiary400 }} aria-live="polite">Your filters still apply</span>
                )}
                {showFilters && (
                  <Button type="button" variant={panelHidden ? "soft" : "outline"} size="sm" className="h-8 text-[11px]" aria-pressed={panelHidden} aria-controls="attendance-filters-panel" onClick={togglePanelHidden}
                    title={panelHidden ? "Show the filters panel again." : "Keep the filters panel out of the way. Your filters still apply."}>
                    {panelHidden ? <SlidersHorizontal /> : <EyeOff />} {isMobile ? `${panelHidden ? "Show" : "Hide"} filters${activeFilters ? ` (${activeFilters})` : ""}` : panelHidden ? "Show filters panel" : "Hide filters panel"}
                  </Button>
                )}
                {navigationControl}
              </div>
            </div>
            {horizontalNavigation}
          </div>

          {showFilters && (
            <div ref={filterRegionRef} id="attendance-filters-panel" className="grid flex-shrink-0 transition-[grid-template-rows,opacity] duration-300 ease-out"
              style={{ gridTemplateRows: panelOpen ? "1fr" : "0fr", opacity: panelOpen ? 1 : 0 }}
              aria-hidden={panelHidden || undefined}
              {...(panelHidden ? { inert: "" } as Record<string, string> : {})}
              onFocusCapture={() => { if (!panelHidden) setFiltersVisible(true); }}
              onPointerDownCapture={() => { keyboardFilterFocusRef.current = false; }}
              onKeyDownCapture={() => { keyboardFilterFocusRef.current = true; }}
              onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) keyboardFilterFocusRef.current = false; }}>
              <div className="min-h-0 overflow-hidden">
                <div className={`${isMobile ? "px-3" : "px-6"} ${page === "overview" ? OVERVIEW_INK : ""} border-b border-border bg-white py-3`}>
                  <div className="mx-auto w-full max-w-[1440px]">
                    <GlobalFilters keys={filterKeys} onPopoverOpenChange={setFilterPopoverOpen} context="Attendance Overview" />
                  </div>
                </div>
              </div>
            </div>
          )}

          <main className={`${isMobile ? "p-3" : "p-5"} ${page === "overview" ? OVERVIEW_INK : ""} flex-1 overflow-y-auto`} aria-label={title} onScroll={handleScroll}>
            <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-5">
              {/* Internal note: people come from the employee records; shifts and clock-ins are generated
                  for a fixed snapshot (25 Nov 2026, 14:30) in data/generate.ts and are not the Attendance module's records. */}
              {lastAction && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-[12px]" role="status" aria-live="polite">
                  <span><b>{lastAction.message}</b></span>
                  <span className="flex items-center gap-1">
                    {lastAction.batchId && <Button type="button" size="sm" variant="outline" className="h-7" onClick={() => undoBatch(lastAction.batchId!)}><Undo2 /> Undo</Button>}
                    <Button type="button" size="icon" variant="ghost" className="size-7" aria-label="Dismiss" onClick={dismissLastAction}><X /></Button>
                  </span>
                </div>
              )}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className={`${page === "overview" ? "text-[20px]" : "text-[18px]"} font-bold`} style={{ color: C.tertiary400 }}>{title}</h1>
                  <p className={`mt-1 max-w-4xl ${page === "overview" ? "text-[12px]" : "text-[11px]"}`} style={{ color: C.tertiary400 }}>{description}</p>
                </div>
                {actions}
              </div>
              {page === "attendance-list" ? <AttendanceList viewMode={viewMode} tab={listTab} onTabChange={setListTab} />
                : page === "attendance-issues" ? <AttendanceIssues viewMode={viewMode} onOpenIssue={openIssue} />
                : reviewing ? <IssueReviewPage issueKey={reviewKey} onBack={backToIssues} viewMode={viewMode} />
                : page === "shift-management" ? <ShiftManagement viewMode={viewMode} tab={shiftTab} onTabChange={setShiftTab} onCreateTemplate={createTemplate} onEditTemplate={editTemplate} />
                : creating ? <CreateShiftTemplate key={editingId ?? "new"} viewMode={viewMode} onDone={templateDone} />
                  : <Overview viewMode={viewMode} />}
            </div>
          </main>
        </div>
      </EmployeeNavigationShell>
      <CallInShiftDialog />
    </ViewModeContext.Provider>
  );
}

function AttendanceStores({ children }: { children: React.ReactNode }) {
  const store = useAttendanceState();
  return <AttendanceContext.Provider value={store}><ShiftSetupProvider><IssueReviewProvider>{children}</IssueReviewProvider></ShiftSetupProvider></AttendanceContext.Provider>;
}

export function ConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl, organisationBranches = [] }: { page: ConceptPage; onPageChange: (page: ConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode; organisationBranches?: string[] }) {
  const viewMode = useScreenViewMode(previewViewMode);
  return (
    <ConceptProvider onNavigate={onPageChange} loading={
      <div className="flex h-full items-center justify-center gap-2 font-['Poppins'] text-[13px]" style={{ color: TEXT }} role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Preparing attendance data…
      </div>
    }>
      <AttendanceStores>
        <CardTipsContext.Provider value={true}>
          <Shell page={page} onPageChange={onPageChange} viewMode={viewMode} navigationPreference={navigationPreference} navigationControl={navigationControl} organisationBranches={organisationBranches} />
        </CardTipsContext.Provider>
      </AttendanceStores>
    </ConceptProvider>
  );
}
