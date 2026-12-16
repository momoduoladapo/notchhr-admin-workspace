import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight, Award, BookOpen, Briefcase, Building, Building2,
  Check, ChevronLeft, ChevronRight, DollarSign, LayoutDashboard, Layers, Menu, MinusCircle,
  PanelLeft, Rows3, Settings2, Users, X,
} from "lucide-react";
import { C } from "./tokens";
import type { ViewMode } from "./tokens";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import { OrganisationSwitcher } from "./components/OrganisationSwitcher";

export type EmployeeNavigationPreference = "sidebar" | "horizontal";
export type NavigationItem = { id: string; label: string; icon: React.ElementType };

export const EMPLOYEE_NAV_ITEMS: NavigationItem[] = [
  { id: "dashboard",     label: "Overview",       icon: LayoutDashboard },
  { id: "all-employees", label: "All Employees",  icon: Users },
  { id: "department",    label: "Department",     icon: Building2 },
  { id: "branch",        label: "Branch",         icon: Building },
  { id: "business-unit", label: "Business Unit",  icon: Briefcase },
  { id: "division",      label: "Division",       icon: Layers },
  { id: "setup-teams",   label: "Setup Teams",    icon: Settings2 },
  { id: "bonuses",       label: "Bonuses",        icon: DollarSign },
  { id: "deductions",    label: "Deductions",     icon: MinusCircle },
  { id: "tax-reliefs",   label: "Tax Reliefs",    icon: BookOpen },
  { id: "benefits",      label: "Benefits",       icon: Award },
  { id: "cadre",         label: "Cadre",          icon: Layers },
  { id: "transfer",      label: "Transfer",       icon: ArrowLeftRight },
];

function PreferenceSelector({
  value,
  onChange,
  compact = false,
}: {
  value: EmployeeNavigationPreference;
  onChange: (value: EmployeeNavigationPreference) => void;
  compact?: boolean;
}) {
  return (
    <div
      className="flex items-center"
      aria-label="Inner-page navigation preference"
    >
      {([
        { id: "sidebar" as const, label: "Sidebar", icon: PanelLeft },
        { id: "horizontal" as const, label: "Horizontal Bar", icon: Rows3 },
      ]).map(option => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "" : "hover:bg-muted dark:hover:bg-[var(--c-purple100)]"}`}
            style={{
              background: active ? C.selectedBg : undefined,
              color: active ? C.selectedText : C.tertiary400,
              boxShadow: active ? `inset 0 0 0 1px ${C.selectedBorder}` : undefined,
            }}
            aria-pressed={active}
            title={`${option.label} navigation`}
          >
            <option.icon size={12} />
            {!compact && <span>{option.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function EmployeeNavigationStyleControl({
  value,
  onChange,
  compact = false,
}: {
  value: EmployeeNavigationPreference;
  onChange: (value: EmployeeNavigationPreference) => void;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center font-['Poppins']">
      <PreferenceSelector value={value} onChange={onChange} compact={compact} />
    </div>
  );
}

function NavigationItems({
  activeItem,
  onNavigate,
  horizontal,
  onSelected,
  items = EMPLOYEE_NAV_ITEMS,
}: {
  activeItem: string;
  onNavigate: (id: string) => void;
  horizontal: boolean;
  onSelected?: () => void;
  items?: NavigationItem[];
}) {
  return (
    <div className={horizontal ? "flex items-center min-w-max px-3" : "flex flex-col gap-1 p-2"}>
      {items.map(item => {
        const active = item.id === activeItem;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onNavigate(item.id);
              onSelected?.();
            }}
            className={
              horizontal
                ? `flex items-center gap-1.5 px-3 py-3.5 text-[10px] font-semibold whitespace-nowrap border-b-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${active ? "" : "hover:bg-muted dark:hover:bg-[var(--c-purple100)]"}`
                : `w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-[11px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "font-semibold" : "font-medium hover:bg-muted dark:hover:bg-[var(--c-purple100)]"}`
            }
            aria-current={active ? "page" : undefined}
            style={{
              background: !horizontal && active ? C.selectedBg : undefined,
              borderColor: horizontal && active ? C.selectedText : "transparent",
              color: active ? C.selectedText : C.tertiary400,
            }}
          >
            <item.icon size={13} className="flex-shrink-0" />
            <span>{item.label}</span>
            {!horizontal && active && <Check size={12} className="ml-auto flex-shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}

export function EmployeeHorizontalNavigation({
  activeItem,
  onNavigate,
  items,
}: {
  activeItem: string;
  onNavigate: (id: string) => void;
  items?: NavigationItem[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    pointerId: 0,
    startX: 0,
    startScrollLeft: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    setCanScrollLeft(scroller.scrollLeft > 1);
    setCanScrollRight(scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    updateScrollState();
    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(scroller);
    if (scroller.firstElementChild) resizeObserver.observe(scroller.firstElementChild);
    return () => resizeObserver.disconnect();
  }, [updateScrollState]);

  const scrollMenu = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollBy({
      left: direction * Math.max(160, scroller.clientWidth * 0.65),
      behavior: "smooth",
    });
  };

  return (
    <div className="flex items-stretch mt-3 -mb-2 border-t border-border font-['Poppins']">
      <button
        type="button"
        onClick={() => scrollMenu(-1)}
        disabled={!canScrollLeft}
        aria-label="Scroll navigation left"
        className="w-8 flex-shrink-0 flex items-center justify-center border-r border-border transition-colors disabled:cursor-default"
        style={{ color: canScrollLeft ? C.purple : C.tertiary200, background: "var(--c-white)" }}
      >
        <ChevronLeft size={14} />
      </button>
      <div
        ref={scrollerRef}
        className={`flex-1 min-w-0 overflow-x-auto select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ scrollbarWidth: "none" }}
        onScroll={updateScrollState}
        onPointerDown={event => {
          if (event.button !== 0) return;
          const scroller = event.currentTarget;
          dragRef.current = {
            active: true,
            moved: false,
            pointerId: event.pointerId,
            startX: event.clientX,
            startScrollLeft: scroller.scrollLeft,
          };
          setIsDragging(true);
        }}
        onPointerMove={event => {
          const drag = dragRef.current;
          if (!drag.active) return;
          // The button was let go outside the menu before a drag began.
          if (event.buttons === 0) { drag.active = false; setIsDragging(false); return; }
          const distance = event.clientX - drag.startX;
          // Capture only once it is a drag: capturing on press would send a plain click to the scroller, not the item.
          if (!drag.moved && Math.abs(distance) > 3) { drag.moved = true; event.currentTarget.setPointerCapture(drag.pointerId); }
          event.currentTarget.scrollLeft = drag.startScrollLeft - distance;
        }}
        onPointerUp={event => {
          const drag = dragRef.current;
          if (!drag.active) return;
          drag.active = false;
          if (event.currentTarget.hasPointerCapture(drag.pointerId)) event.currentTarget.releasePointerCapture(drag.pointerId);
          setIsDragging(false);
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
          setIsDragging(false);
        }}
        onClickCapture={event => {
          if (!dragRef.current.moved) return;
          event.preventDefault();
          event.stopPropagation();
          dragRef.current.moved = false;
        }}
      >
        <NavigationItems activeItem={activeItem} onNavigate={onNavigate} horizontal items={items} />
      </div>
      <button
        type="button"
        onClick={() => scrollMenu(1)}
        disabled={!canScrollRight}
        aria-label="Scroll navigation right"
        className="w-8 flex-shrink-0 flex items-center justify-center border-l border-border transition-colors disabled:cursor-default"
        style={{ color: canScrollRight ? C.purple : C.tertiary200, background: "var(--c-white)" }}
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}

export function EmployeeNavigationShell({
  children,
  preference,
  activeItem,
  onNavigate,
  viewMode,
  items,
  menuLabel = "Employee",
  sidebarFooter,
}: {
  children: React.ReactNode;
  preference: EmployeeNavigationPreference;
  activeItem: string;
  onNavigate: (id: string) => void;
  viewMode: ViewMode;
  items?: NavigationItem[];
  menuLabel?: string;
  /** Optional content shown beneath the module navigation in sidebar mode (e.g. page filters). */
  sidebarFooter?: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  // Follows the preview size, or the real screen width when no preview size is set (phones get the menu button).
  const isMobile = useScreenViewMode(viewMode) === "mobile";
  const showPersistentSidebar = preference === "sidebar" && !isMobile;

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileSidebarOpen]);

  useEffect(() => {
    if (!isMobile) setMobileSidebarOpen(false);
  }, [isMobile]);

  return (
    <div
      className="relative flex h-full min-h-0 overflow-hidden font-['Poppins']"
      style={{ flexDirection: showPersistentSidebar ? "row" : "column", background: C.bg }}
    >
      <div className="flex-shrink-0" style={{ background: "var(--c-white)" }}>
        {showPersistentSidebar && (
          <aside
            className="h-full flex flex-col border-r border-border"
            style={{ width: viewMode === "tablet" ? 184 : 216 }}
          >
            <div className="flex-1 overflow-y-auto">
              <NavigationItems activeItem={activeItem} onNavigate={onNavigate} horizontal={false} items={items} />
              {sidebarFooter && <div className="mx-2 mt-2 border-t border-border px-1 pb-4 pt-4">{sidebarFooter}</div>}
            </div>
            {/* Current organisation, pinned to the bottom of the sidebar; its list opens above it. */}
            <div className="flex-shrink-0 border-t border-border p-2"><OrganisationSwitcher /></div>
          </aside>
        )}

        {preference === "sidebar" && isMobile && (
          <div className="flex items-center px-3 py-2 border-b border-border">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border text-[10px] font-semibold"
              style={{ color: C.tertiary, background: "var(--c-white)" }}
              aria-expanded={mobileSidebarOpen}
            >
              <Menu size={13} />
              {menuLabel} menu
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 min-h-0">{children}</div>

      {preference === "sidebar" && isMobile && mobileSidebarOpen && (
        <div className="absolute inset-0 z-[7000] flex">
          <button
            type="button"
            className="absolute inset-0"
            style={{ background: "var(--c-overlay)" }}
            onClick={() => setMobileSidebarOpen(false)}
            aria-label={`Close ${menuLabel.toLowerCase()} navigation`}
          />
          <aside
            className="light-surface relative h-full flex flex-col border-r border-border shadow-2xl"
            style={{ width: "min(82vw, 300px)" }}
            role="dialog"
            aria-modal="true"
            aria-label={`${menuLabel} navigation`}
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <span className="text-[12px] font-bold" style={{ color: C.tertiary800 }}>{menuLabel} menu</span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-muted transition-colors"
                aria-label={`Close ${menuLabel.toLowerCase()} navigation`}
              >
                <X size={14} style={{ color: C.tertiary400 }} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <NavigationItems
                activeItem={activeItem}
                onNavigate={onNavigate}
                horizontal={false}
                items={items}
                onSelected={() => setMobileSidebarOpen(false)}
              />
              {sidebarFooter && <div className="mx-2 mt-2 border-t border-border px-2 pb-4 pt-4">{sidebarFooter}</div>}
            </div>
            <div className="flex-shrink-0 border-t border-border p-3"><OrganisationSwitcher /></div>
          </aside>
        </div>
      )}
    </div>
  );
}
