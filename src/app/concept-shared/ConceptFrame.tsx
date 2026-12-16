// ─── NotchHR Concept page frame: the Employee Module frame for every Concept ──
// Employee Module (EmployeeModule.tsx) is the master template. This is its page frame as one component:
// Employee navigation shell (same sidebar / horizontal menu), header with Back and breadcrumb, the "Hide filters
// panel" control, the global filter band under the header (Overview only) that folds away while scrolling down and
// returns when scrolling up, then the page title, description and primary actions, then the page.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ChevronRight, EyeOff, SlidersHorizontal } from "lucide-react";
import { BackButton } from "../components/BackButton";
import { CardTipsContext } from "../components/CardTip";
import { MODULE_THEME_SCOPE } from "../components/interactionTheme";
import { Button } from "../components/ui/button";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { C, type ViewMode } from "../tokens";
import { ViewModeContext, useScreenViewMode } from "../attendance-concept/ui/kit";

export type Crumb = { label: string; onClick?: () => void };

/** Notice for records that are demo data in this browser (no backend is connected). */
export function SimulatedNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="text-[11px]" style={{ color: C.tertiary400 }} role="note">
      {children ?? "Demo records: changes are kept in this browser session only. No payroll, bank or HR system is connected."}
    </p>
  );
}

/** Short success / failure message under the page title. */
export type Flash = { tone: "success" | "error"; message: string } | null;
export function FlashBar({ flash, onDismiss }: { flash: Flash; onDismiss: () => void }) {
  useEffect(() => { if (!flash) return; const t = window.setTimeout(onDismiss, 6000); return () => window.clearTimeout(t); }, [flash, onDismiss]);
  if (!flash) return null;
  return (
    <div role={flash.tone === "error" ? "alert" : "status"} aria-live="polite"
      className={`flex items-center justify-between gap-2 rounded-xl border bg-white px-4 py-2.5 text-[12px] ${flash.tone === "error" ? "border-destructive text-destructive" : "border-border"}`}>
      <b>{flash.message}</b>
      <Button type="button" variant="ghost" size="sm" className="h-7" onClick={onDismiss}>Dismiss</Button>
    </div>
  );
}

/**
 * The Employee Overview filter band behaviour: "Hide filters panel" (remembered for the session), and the band folds
 * away while scrolling down and comes back when scrolling up or at the top, unless a filter menu is open.
 */
export function useEmployeeFilterPanel(storageKey: string) {
  const [panelHidden, setPanelHidden] = useState(() => { try { return sessionStorage.getItem(storageKey) === "hidden"; } catch { return false; } });
  const [visible, setVisible] = useState(true);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);
  const keyboardRef = useRef(false);
  const last = useRef(0);
  const distance = useRef(0);
  const direction = useRef<"up" | "down">("down");
  const toggle = () => setPanelHidden(current => {
    const next = !current;
    try { sessionStorage.setItem(storageKey, next ? "hidden" : "shown"); } catch { /* lasts for this visit */ }
    if (!next) setVisible(true);
    return next;
  });
  const onScroll = (event: React.UIEvent<HTMLElement>) => {
    const top = event.currentTarget.scrollTop;
    const delta = top - last.current;
    if (Math.abs(delta) < 1) return;
    const dir = delta > 0 ? "down" : "up";
    if (dir !== direction.current) { direction.current = dir; distance.current = 0; }
    distance.current += Math.abs(delta);
    last.current = top;
    if (top <= 8) { setVisible(true); distance.current = 0; return; }
    if (distance.current < 20) return;
    if (dir === "up") setVisible(true);
    else {
      const focusInside = keyboardRef.current && (regionRef.current?.contains(document.activeElement) ?? false);
      if (!popoverOpen && !focusInside) setVisible(false);
    }
    distance.current = 0;
  };
  return { panelHidden, toggle, panelOpen: visible && !panelHidden, onScroll, regionRef, keyboardRef, setVisible, onPopoverOpenChange: setPopoverOpen };
}
export type EmployeeFilterPanel = ReturnType<typeof useEmployeeFilterPanel>;

/** The header control (and "Your filters still apply" note) from the Employee Overview header. */
export function FilterPanelToggle({ panel, controls, filtersApplied = false }: { panel: EmployeeFilterPanel; controls: string; filtersApplied?: boolean }) {
  const hidden = panel.panelHidden;
  return (
    <>
      {hidden && filtersApplied && <span className="text-[11px]" style={{ color: C.tertiary400 }} aria-live="polite">Your filters still apply</span>}
      <Button type="button" variant={hidden ? "soft" : "outline"} size="sm" className="h-8 text-[11px]" aria-pressed={hidden} aria-controls={controls} onClick={panel.toggle}
        title={hidden ? "Show the filters panel again." : "Keep the filters panel out of the way. Your filters still apply."}>
        {hidden ? <SlidersHorizontal /> : <EyeOff />} {hidden ? "Show filters panel" : "Hide filters panel"}
      </Button>
    </>
  );
}

/** The band under the module header that holds the Overview filters (Employee Overview markup). */
export function FilterPanelRegion({ id, viewMode, panel, children }: { id: string; viewMode: ViewMode; panel: EmployeeFilterPanel; children: React.ReactNode }) {
  return (
    <div ref={panel.regionRef} id={id} className="grid flex-shrink-0 transition-[grid-template-rows,opacity] duration-300 ease-out"
      style={{ gridTemplateRows: panel.panelOpen ? "1fr" : "0fr", opacity: panel.panelOpen ? 1 : 0 }}
      aria-hidden={panel.panelHidden || undefined}
      {...(panel.panelHidden ? { inert: "" } as Record<string, string> : {})}
      onFocusCapture={() => { if (!panel.panelHidden) panel.setVisible(true); }}
      onPointerDownCapture={() => { panel.keyboardRef.current = false; }}
      onKeyDownCapture={() => { panel.keyboardRef.current = true; }}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) panel.keyboardRef.current = false; }}>
      <div className="min-h-0 overflow-hidden">
        <div className={`${viewMode === "mobile" ? "px-3" : "px-6"} border-b border-border bg-white py-3`}>
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function ConceptFrame({
  moduleLabel, moduleId, items, page, onNavigate, overviewId, crumbs, title, description, actions, filters, filtersApplied, filterPanel,
  viewMode: previewViewMode, navigationPreference, navigationControl, children, before,
}: {
  /** Module name in the breadcrumb and menu, e.g. "Payroll". */
  moduleLabel: string; moduleId: string; items: NavigationItem[]; page: string; onNavigate: (id: string) => void; overviewId: string;
  /** Extra breadcrumb steps after the module (the current page is added from `title`). */
  crumbs?: Crumb[]; title: string; description: React.ReactNode; actions?: React.ReactNode;
  /** The global filter panel; shown on the Overview only, as on the Employee Overview. */
  filters?: React.ReactNode; filtersApplied?: boolean; filterPanel?: EmployeeFilterPanel;
  viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
  children: React.ReactNode; before?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const routerNavigate = useNavigate();
  const isMobile = viewMode === "mobile";
  const isOverview = page === overviewId;
  const ownPanel = useEmployeeFilterPanel(`notchhr-${moduleId}-overview-filters-panel`);
  const panel = filterPanel ?? ownPanel;
  const showFilters = Boolean(filters) && isOverview;

  return (
    <CardTipsContext.Provider value={true}>
      <ViewModeContext.Provider value={viewMode}>
        <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={onNavigate} viewMode={viewMode} items={items} menuLabel={moduleLabel}>
          <div className={`flex h-full flex-col overflow-hidden font-['Poppins'] ${MODULE_THEME_SCOPE} [--c-tertiary400:var(--brand-tertiary)] dark:[--c-tertiary400:var(--brand-tertiary400)]`} style={{ background: C.bg, color: C.tertiary400 }} data-concept={moduleId}>
            <div className={`${isMobile ? "px-3" : "px-6"} flex-shrink-0 border-b border-border bg-white py-2`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <nav className="flex min-w-0 flex-wrap items-center gap-1.5" aria-label="Breadcrumb">
                  <BackButton showLabel className="mr-1" />
                  {isOverview
                    ? <><Button type="button" variant="ghost" size="sm" onClick={() => routerNavigate("/dashboard")}>Dashboard</Button><ChevronRight className="size-3" /><strong className="text-[13px]">{moduleLabel}</strong></>
                    : <>
                        <Button type="button" variant="ghost" size="sm" onClick={() => onNavigate(overviewId)}>{moduleLabel}</Button><ChevronRight className="size-3" />
                        {crumbs?.map(c => <span key={c.label} className="flex items-center gap-1.5"><Button type="button" variant="ghost" size="sm" onClick={c.onClick}>{c.label}</Button><ChevronRight className="size-3" /></span>)}
                        <strong className="truncate text-[13px]">{title}</strong>
                      </>}
                </nav>
                <div className="flex flex-wrap items-center gap-2">
                  {showFilters && <FilterPanelToggle panel={panel} controls={`${moduleId}-filters-panel`} filtersApplied={filtersApplied} />}
                  {navigationControl}
                </div>
              </div>
              {navigationPreference === "horizontal" && <EmployeeHorizontalNavigation activeItem={page} onNavigate={onNavigate} items={items} />}
            </div>
            {showFilters && <FilterPanelRegion id={`${moduleId}-filters-panel`} viewMode={viewMode} panel={panel}>{filters}</FilterPanelRegion>}
            <main className={`${isMobile ? "p-3" : "p-5"} flex-1 overflow-y-auto`} aria-label={title} onScroll={showFilters ? panel.onScroll : undefined}>
              <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-5">
                {before}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h1 className={`${isOverview ? "text-[20px]" : "text-[18px]"} font-bold`} style={{ color: C.tertiary400 }}>{title}</h1>
                    <p className={`mt-1 max-w-4xl ${isOverview ? "text-[12px]" : "text-[11px]"}`} style={{ color: C.tertiary400 }}>{description}</p>
                  </div>
                  {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                </div>
                {children}
              </div>
            </main>
          </div>
        </EmployeeNavigationShell>
      </ViewModeContext.Provider>
    </CardTipsContext.Provider>
  );
}
