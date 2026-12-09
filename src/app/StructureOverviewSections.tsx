import { useState, type ReactNode } from "react";
import { CheckCircle2, Eye, Grid2X2, Layers, List, Mail, MoreHorizontal, User, UserX } from "lucide-react";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { Button } from "./components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { C, KPI_CARD_RADIUS, S, type ViewMode } from "./tokens";
import { InfoTip } from "./components/InfoTip";

export type StructureOverviewItem = {
  id: string;
  name: string;
  value: number;
};

export function StructureRecentSection({
  title,
  description,
  controls,
  children,
  viewMode,
}: {
  title: string;
  description: string;
  controls: ReactNode;
  children: ReactNode;
  viewMode: ViewMode;
}) {
  return (
    <section className="mb-4 rounded-2xl border border-border p-4" style={{ background: C.white }}>
      <div className={`mb-4 flex ${viewMode === "mobile" ? "flex-col" : "items-start justify-between"} gap-4`}>
        <div className="min-w-0">
          <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>{title}</div>
          <p className="mt-1 text-[10px]" style={{ color: C.tertiary400 }}>{description}</p>
        </div>
        <div className={`flex flex-shrink-0 items-center gap-2 ${viewMode === "mobile" ? "w-full" : ""}`}>{controls}</div>
      </div>
      {children}
    </section>
  );
}

export type StructureView = "grid" | "table";

/** Grid/Table choice for a structure's employee list, remembered for this browser session. */
export function useStructureView(storageKey: string) {
  const [view, setView] = useState<StructureView>(() => sessionStorage.getItem(storageKey) === "grid" ? "grid" : "table");
  const change = (next: StructureView) => {
    setView(next);
    sessionStorage.setItem(storageKey, next);
  };
  return [view, change] as const;
}

/** Same switch as the overview pages' "Recently Created" section. */
export function StructureViewToggle({ value, onChange, label }: { value: StructureView; onChange: (view: StructureView) => void; label: string }) {
  return (
    <div className="flex flex-shrink-0 items-center gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label={label}>
      <Button type="button" size="icon" variant={value === "grid" ? "soft" : "ghost"} className="size-7" onClick={() => onChange("grid")} aria-label="Grid View" aria-pressed={value === "grid"} title="Grid View"><Grid2X2 /></Button>
      <Button type="button" size="icon" variant={value === "table" ? "soft" : "ghost"} className="size-7" onClick={() => onChange("table")} aria-label="Table View" aria-pressed={value === "table"} title="Table View"><List /></Button>
    </div>
  );
}

export type StructureMember = { name: string; email: string; jobRole: string; inactive?: boolean };

/**
 * Card alternative to a structure's employee table: the same people, details and actions.
 * Opening a card goes to the employee's profile, as a table row does.
 */
export function StructureMemberGrid<T extends { id: string | number }>({
  items,
  member,
  onOpen,
  renderActions,
  viewMode,
  label,
}: {
  items: T[];
  member: (item: T) => StructureMember;
  onOpen: (item: T) => void;
  renderActions: (item: T) => ReactNode;
  viewMode: ViewMode;
  label: string;
}) {
  const columns = viewMode === "mobile" ? "repeat(1, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "repeat(auto-fill, minmax(240px, 1fr))";
  return (
    <ul className="grid gap-2.5 p-4" style={{ gridTemplateColumns: columns }} aria-label={label}>
      {items.map(item => {
        const person = member(item);
        return (
          <li key={item.id} className="relative flex min-w-0 items-start gap-3 rounded-xl border border-border bg-white p-3 transition-colors hover:border-primary/30">
            <button type="button" className="absolute inset-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => onOpen(item)} aria-label={`View ${person.name}`} />
            <EmployeeAvatar name={person.name} className="size-10 flex-shrink-0" />
            <div className="pointer-events-none min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{person.name}</span>
                {person.inactive && <span className="flex-shrink-0 rounded-full border border-border px-1.5 py-0.5 text-[8px] font-medium" style={{ color: C.tertiary400 }}>Inactive</span>}
              </div>
              <div className="mt-0.5 truncate text-[10px]" style={{ color: C.tertiary400 }}>{person.jobRole || "No job role"}</div>
              <div className="mt-1.5 flex min-w-0 items-center gap-1 text-[9px]" style={{ color: C.tertiary400 }} title={person.email}>
                <Mail className="size-3 flex-shrink-0" aria-hidden="true" /><span className="truncate">{person.email}</span>
              </div>
            </div>
            <div className="relative z-10 flex-shrink-0">{renderActions(item)}</div>
          </li>
        );
      })}
    </ul>
  );
}

export function StructureRecentGrid({ viewMode, children }: { viewMode: ViewMode; children: ReactNode }) {
  const columns = viewMode === "mobile"
    ? "repeat(2, minmax(0, 1fr))"
    : viewMode === "tablet"
      ? "repeat(4, minmax(0, 1fr))"
      : "repeat(6, minmax(0, 1fr))";

  return <div className="grid gap-2.5" style={{ gridTemplateColumns: columns }}>{children}</div>;
}

export function StructureRecentCard({
  name,
  summary,
  metadata,
  actions,
  onOpen,
}: {
  name: string;
  summary: ReactNode;
  metadata?: ReactNode;
  actions: ReactNode;
  onOpen?: () => void;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className={`relative flex min-w-0 flex-col items-center rounded-xl border border-border px-2.5 py-3 text-center transition-all ${onOpen ? "cursor-pointer hover:border-primary/30 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" : ""}`}
      style={{ background: C.white }}
      role={onOpen ? "link" : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={event => {
        if (onOpen && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="absolute right-1.5 top-1.5" onClick={event => event.stopPropagation()}>{actions}</div>
      <div
        // Dark mode: near-white initials on the magenta circle (dark magenta was 1.3:1 on the dark card). Light mode unchanged.
        className="mb-2 flex size-11 items-center justify-center rounded-full text-[12px] font-bold text-[var(--c-magenta800)] dark:text-[var(--c-tertiary)]"
        style={{ background: C.magenta100, border: `1px solid ${C.magenta200}` }}
        aria-hidden="true"
      >
        {initials}
      </div>
      <div className="line-clamp-2 text-[9px] font-semibold leading-snug" style={{ color: C.tertiary400 }} title={name}>{name}</div>
      <div className="mt-1 text-[8px]" style={{ color: C.tertiary400 }}>{summary}</div>
      {metadata && <div className="mt-0.5 text-[8px]" style={{ color: C.tertiary400 }}>{metadata}</div>}
    </div>
  );
}

export function StructureRecentViewAction({ name, onView }: { name: string; onView: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="soft" size="icon" className="size-7" aria-label={`Actions for ${name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onSelect={onView}><Eye /> View Record</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Compact KPI card label with an optional InfoTip. The tip sits in the card's top-right corner
 * (the card must be `relative`), so the label wraps exactly as before and the card keeps its size.
 */
export function KpiCardLabel({ label, info }: { label: string; info?: string }) {
  return (
    <>
      <div className="text-[9px] font-medium leading-snug" style={{ color: C.tertiary400 }}>{label}</div>
      {info && <span className="absolute right-1.5 top-1.5 inline-flex"><InfoTip label={label}>{info}</InfoTip></span>}
    </>
  );
}

export type StructureOverviewTips = { total?: string; items?: string; assigned?: string; unassigned?: string };

export function StructureOverviewOverall({
  items,
  itemLabel,
  valueLabel,
  viewMode,
  assignedLabel,
  unassignedLabel,
  total,
  totalLabel,
  tips,
}: {
  items: StructureOverviewItem[];
  itemLabel: string;
  valueLabel: string;
  viewMode: ViewMode;
  assignedLabel?: string;
  unassignedLabel?: string;
  /** Overrides the summed first-card figure, e.g. a de-duplicated employee count. */
  total?: number;
  /** Replaces the "Total {valueLabel}" card label, e.g. "Active Employees". */
  totalLabel?: string;
  /** Plain-language explanation shown in each card's InfoTip. */
  tips?: StructureOverviewTips;
}) {
  const assigned = items.filter(item => item.value > 0).length;
  const totalValue = total ?? items.reduce((sum, item) => sum + item.value, 0);
  const columns = viewMode === "desktop"
    ? "repeat(4, minmax(0, 1fr))"
    : "repeat(2, minmax(0, 1fr))";
  const stats = [
    { label: totalLabel ?? `Total ${valueLabel}`, value: totalValue, icon: User, background: C.purple100, color: C.purple, info: tips?.total },
    { label: `Total ${itemLabel}`, value: items.length, icon: Layers, background: S.info50, color: S.info, info: tips?.items },
    { label: assignedLabel ?? `${itemLabel} (Assigned)`, value: assigned, icon: CheckCircle2, background: S.success50, color: S.success, info: tips?.assigned },
    { label: unassignedLabel ?? `${itemLabel} (Unassigned)`, value: items.length - assigned, icon: UserX, background: S.error50, color: S.error, info: tips?.unassigned },
  ];

  return (
    <section className="mb-4" aria-label="Overall">
      <div className="grid gap-1.5" style={{ gridTemplateColumns: columns }}>
        {stats.map(stat => (
          <div key={stat.label} className={`relative flex min-w-0 items-center gap-3 ${KPI_CARD_RADIUS.inner} border bg-white p-3`} style={{ borderColor: "var(--c-border-solid)" }}>
            <div className="flex size-9 flex-shrink-0 items-center justify-center rounded-xl" style={{ background: stat.background }}>
              <stat.icon size={16} style={{ color: stat.color }} />
            </div>
            <div className="min-w-0">
              <div className="mb-1.5 text-[18px] font-bold leading-none" style={{ color: C.tertiary400 }}>{stat.value}</div>
              <KpiCardLabel label={stat.label} info={stat.info} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StructureOverviewStrength({
  items,
  title,
  description,
  valueLabel,
  viewMode,
  total: representedTotal,
}: {
  items: StructureOverviewItem[];
  title: string;
  description: string;
  valueLabel: string;
  viewMode: ViewMode;
  /** People represented, each counted once (someone in two teams counts once). Defaults to the sum of the items. */
  total?: number;
}) {
  const strongest = [...items].sort((a, b) => b.value - a.value).slice(0, 6);
  const maximum = Math.max(...strongest.map(item => item.value), 1);
  const total = representedTotal ?? items.reduce((sum, item) => sum + item.value, 0);
  const colors = [C.purple, C.magenta, C.purple300, C.tertiary400, C.tertiary, C.purple200];

  return (
    <section className="mt-4 rounded-2xl border border-border p-4" style={{ background: C.white }}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <div className="text-[13px] font-bold" style={{ color: C.tertiary400 }}>{title}</div>
          <p className="mt-1 text-[10px]" style={{ color: C.tertiary400 }}>{description}</p>
        </div>
        <span className="flex-shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold" style={{ background: C.tertiary100, color: C.tertiary }}>
          {total} {valueLabel.toLowerCase()} represented
        </span>
      </div>
      <div className="grid gap-x-6 gap-y-3" style={{ gridTemplateColumns: viewMode === "mobile" ? "1fr" : "repeat(2, minmax(0, 1fr))" }}>
        {strongest.map((item, index) => (
          <div key={item.id}>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="truncate text-[10px] font-semibold" style={{ color: C.tertiary }}>{item.name}</span>
              <span className="text-[11px] font-bold tabular-nums" style={{ color: C.tertiary400 }}>{item.value}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full" style={{ background: C.tertiary100 }}>
              <div className="h-full rounded-full" style={{ width: `${(item.value / maximum) * 100}%`, background: colors[index] }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
