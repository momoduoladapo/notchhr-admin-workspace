import { createContext, useContext, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import type { OrgAccount } from "../data";
import { C } from "../tokens";
import { useDismiss } from "./useDismiss";

/**
 * The organisations the signed-in admin belongs to, the active one, and the app's existing switch action
 * (which asks for confirmation, then updates the active organisation). Provided by App.
 */
export type OrganisationSwitcherValue = {
  organisations: OrgAccount[];
  activeId: string;
  onSelect: (organisation: OrgAccount) => void;
};
export const OrganisationSwitcherContext = createContext<OrganisationSwitcherValue | null>(null);

function OrgAvatar({ org, size = 32 }: { org: OrgAccount; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex flex-shrink-0 items-center justify-center rounded-lg font-bold leading-none"
      style={{ width: size, height: size, background: org.avatarBg, color: org.avatarFg, fontSize: size >= 32 ? 10 : 9 }}
    >
      {org.initials}
    </span>
  );
}

/**
 * The current organisation, pinned to the bottom of a module sidebar. Pressing it opens the list of
 * organisations above it; choosing one hands it to the app's switch action.
 */
export function OrganisationSwitcher() {
  const value = useContext(OrganisationSwitcherContext);
  const [open, setOpen] = useState(false);
  const [maxHeight, setMaxHeight] = useState(360);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  useDismiss(open, () => setOpen(false), containerRef);

  const organisations = value?.organisations ?? [];
  const active = organisations.find(org => org.id === value?.activeId) ?? organisations[0];
  const activeIndex = Math.max(0, organisations.findIndex(org => org.id === active?.id));

  // The list grows upwards from the switcher, so it may use the sidebar height above it (it scrolls beyond that).
  useLayoutEffect(() => {
    if (!open) return;
    const container = containerRef.current;
    const sidebar = container?.closest("aside");
    if (container && sidebar) setMaxHeight(Math.max(160, Math.min(420, container.getBoundingClientRect().top - sidebar.getBoundingClientRect().top - 12)));
    itemRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  if (!value || !active) return null;

  const choose = (org: OrgAccount) => {
    setOpen(false);
    triggerRef.current?.focus();
    if (org.id !== active.id) value.onSelect(org);
  };
  // Escape closes only the list: it is stopped here so a surrounding mobile menu (which also closes on Escape) stays open.
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return false;
    event.preventDefault(); event.stopPropagation();
    setOpen(false); triggerRef.current?.focus();
    return true;
  };
  const onTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (closeOnEscape(event)) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") { event.preventDefault(); setOpen(true); }
  };
  const onListKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (closeOnEscape(event)) return;
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    const move = (index: number) => { event.preventDefault(); items[(index + items.length) % items.length]?.focus(); };
    if (event.key === "ArrowDown") move(current + 1);
    else if (event.key === "ArrowUp") move(current - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(items.length - 1);
    else if (event.key === "Tab") setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative font-['Poppins']">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(current => !current)}
        onKeyDown={onTriggerKey}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Organisation: ${active.name}, ${active.role}. Switch organisation`}
        className={`group flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors ${open
          ? "border-[var(--c-purple200)] bg-[var(--c-purple100)] dark:border-selected-border dark:bg-selected"
          : "border-border bg-[var(--c-white)] hover:border-[var(--c-purple200)] hover:bg-[var(--c-purple100)] dark:hover:border-selected-border dark:hover:bg-selected"}`}
      >
        <OrgAvatar org={active} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-semibold leading-tight" style={{ color: C.tertiary800 }}>{active.name}</span>
          <span className="mt-0.5 block truncate text-[11px] leading-tight" style={{ color: C.tertiary400 }}>{active.role}</span>
        </span>
        <ChevronsUpDown size={15} className="flex-shrink-0" style={{ color: C.tertiary400 }} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Switch organisation"
          onKeyDown={onListKey}
          className="light-surface absolute bottom-full left-0 z-[60] mb-2 flex flex-col overflow-hidden rounded-2xl border border-border shadow-2xl"
          style={{ width: "max(100%, 248px)", maxHeight, background: "var(--c-white)" }}
        >
          <div className="flex-shrink-0 border-b border-border px-3.5 pb-2 pt-3 text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: C.tertiary400 }}>
            Switch organisation
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
            {organisations.map((org, index) => {
              const isActive = org.id === active.id;
              return (
                <button
                  key={org.id}
                  ref={element => { itemRefs.current[index] = element; }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  onClick={() => choose(org)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--c-purple200)] ${isActive
                    ? "bg-[var(--c-purple100)] dark:bg-selected"
                    : "hover:bg-muted focus-visible:bg-muted"}`}
                >
                  <OrgAvatar org={org} />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[12.5px] leading-tight ${isActive ? "font-semibold text-[color:var(--c-purple)] dark:text-primary-text" : "font-medium"}`} style={isActive ? undefined : { color: C.tertiary800 }}>{org.name}</span>
                    <span className="mt-0.5 block truncate text-[11px] leading-tight" style={{ color: C.tertiary400 }}>{org.role}</span>
                  </span>
                  {isActive && <Check size={15} className="flex-shrink-0 text-[color:var(--c-purple)] dark:text-primary-text" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
