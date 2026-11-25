import type { ReactNode } from "react";
import { CheckCircle2, Eye, Layers, MoreHorizontal, User, UserX } from "lucide-react";
import { Button } from "./components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { C, S, type ViewMode } from "./tokens";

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
          <div className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>{title}</div>
          <p className="mt-1 text-[10px]" style={{ color: C.tertiary400 }}>{description}</p>
        </div>
        <div className={`flex flex-shrink-0 items-center gap-2 ${viewMode === "mobile" ? "w-full" : ""}`}>{controls}</div>
      </div>
      {children}
    </section>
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
      style={{ background: C.tertiary50 }}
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
        className="mb-2 flex size-11 items-center justify-center rounded-full text-[12px] font-bold"
        style={{ background: C.magenta100, color: C.magenta800, border: `1px solid ${C.magenta200}` }}
        aria-hidden="true"
      >
        {initials}
      </div>
      <div className="line-clamp-2 text-[9px] font-semibold leading-snug" style={{ color: C.tertiary800 }} title={name}>{name}</div>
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

export function StructureOverviewOverall({
  items,
  itemLabel,
  valueLabel,
  viewMode,
  assignedLabel,
  unassignedLabel,
}: {
  items: StructureOverviewItem[];
  itemLabel: string;
  valueLabel: string;
  viewMode: ViewMode;
  assignedLabel?: string;
  unassignedLabel?: string;
}) {
  const assigned = items.filter(item => item.value > 0).length;
  const totalValue = items.reduce((sum, item) => sum + item.value, 0);
  const columns = viewMode === "desktop"
    ? "repeat(4, minmax(0, 1fr))"
    : "repeat(2, minmax(0, 1fr))";
  const stats = [
    { label: `Total ${valueLabel}`, value: totalValue, icon: User, background: C.purple100, color: C.purple },
    { label: `Total ${itemLabel}`, value: items.length, icon: Layers, background: S.info50, color: S.info },
    { label: assignedLabel ?? `${itemLabel} (Assigned)`, value: assigned, icon: CheckCircle2, background: S.success50, color: S.success },
    { label: unassignedLabel ?? `${itemLabel} (Unassigned)`, value: items.length - assigned, icon: UserX, background: S.error50, color: S.error },
  ];

  return (
    <section className="mb-4 rounded-2xl border border-border p-3" style={{ background: C.white }}>
      <div className="mb-3 text-[12px] font-bold" style={{ color: C.tertiary800 }}>Overall</div>
      <div className="grid gap-2.5" style={{ gridTemplateColumns: columns }}>
        {stats.map(stat => (
          <div key={stat.label} className="flex items-center gap-3 rounded-xl border border-border p-3" style={{ background: C.tertiary50 }}>
            <div className="flex size-9 flex-shrink-0 items-center justify-center rounded-xl" style={{ background: stat.background }}>
              <stat.icon size={16} style={{ color: stat.color }} />
            </div>
            <div className="min-w-0">
              <div className="mb-1.5 text-[18px] font-bold leading-none" style={{ color: C.tertiary800 }}>{stat.value}</div>
              <div className="text-[9px] font-medium leading-snug" style={{ color: C.tertiary400 }}>{stat.label}</div>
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
}: {
  items: StructureOverviewItem[];
  title: string;
  description: string;
  valueLabel: string;
  viewMode: ViewMode;
}) {
  const strongest = [...items].sort((a, b) => b.value - a.value).slice(0, 6);
  const maximum = Math.max(...strongest.map(item => item.value), 1);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const colors = [C.purple, C.magenta, C.purple300, C.tertiary400, C.tertiary, C.purple200];

  return (
    <section className="mt-4 rounded-2xl border border-border p-4" style={{ background: C.white }}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <div className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>{title}</div>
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
              <span className="text-[11px] font-bold tabular-nums" style={{ color: C.tertiary800 }}>{item.value}</span>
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
