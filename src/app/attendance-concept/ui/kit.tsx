// Shared UI for the Attendance Concept, following the Employee Module Overview
// (the NotchHR design foundation): same text colour, card, section header and KPI card.
import { createContext, useContext, useEffect, useState } from "react";
import {
  AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, Ban, CalendarOff, Check, ChevronLeft, ChevronRight, Clock, Coffee, Gauge, Moon, Palmtree, ShieldCheck, Sun, UserX,
} from "lucide-react";
import { EmployeeAvatar } from "../../components/EmployeeAvatar";
import { CardTip } from "../../components/CardTip";
import { DARK_TOOLTIP } from "../../components/interactionTheme";
import { Button } from "../../components/ui/button";
import { C, KPI_CARD_RADIUS, S, type KpiSurface, type ViewMode } from "../../tokens";
import type { ConceptEmployee, DayStatus, Severity } from "../data/types";

// The Employee Overview uses the sidebar menu-item colour for its text, headings and figures.
export const INK = C.tertiary400;
export const TEXT = C.tertiary400;
export const BODY = C.tertiary400;
export const TIP = DARK_TOOLTIP;
/** Accent text: purple in Light, magenta in Dark (the Employee Overview's lead colour), so it stays readable on dark surfaces. */
export const LEAD = "var(--ov-lead, var(--c-purple))";

/** The current (screen-aware) view mode, so cards match the Overview's padding at each breakpoint. */
export const ViewModeContext = createContext<ViewMode>("desktop");

// ─── Status vocabulary: colour + icon + short code + label (never colour alone) ──
export const STATUS_META: Record<DayStatus, { code: string; icon: React.ElementType; fg: string; bg: string; hint: string }> = {
  "On time":        { code: "✓",  icon: Check,         fg: S.success, bg: S.success50, hint: "Clocked in within the grace period." },
  "Late":           { code: "L",  icon: Clock,         fg: S.warning, bg: S.warning50, hint: "First clock-in after the grace period." },
  "Absent":         { code: "A",  icon: UserX,         fg: S.error,   bg: S.error50,   hint: "Scheduled working day with no clock-in." },
  "Excused":        { code: "E",  icon: ShieldCheck,   fg: LEAD,  bg: C.purple100, hint: "Absence excused by a correction; not expected." },
  "On leave":       { code: "LV", icon: Palmtree,      fg: S.info,    bg: S.info50,    hint: "Approved full-day leave; not expected." },
  "Public holiday": { code: "H",  icon: Sun,           fg: C.magenta, bg: C.magenta100, hint: "Public holiday; not expected." },
  "Rest day":       { code: "R",  icon: Coffee,        fg: C.tertiary, bg: C.tertiary100, hint: "Rest day in the shift pattern; not expected." },
  "Unscheduled":    { code: "U",  icon: CalendarOff,   fg: C.tertiary, bg: C.tertiary50, hint: "No shift assignment; excluded from rates." },
  "Not yet due":    { code: "·",  icon: Moon,          fg: TEXT,      bg: C.tertiary50, hint: "Today, before shift start plus grace." },
  "Not clocked in": { code: "!",  icon: AlertTriangle, fg: S.error,   bg: S.error50,   hint: "Today, past shift start plus grace, no clock-in yet." },
  "Not employed":   { code: "–",  icon: Ban,           fg: TEXT,      bg: C.tertiary50, hint: "Before joining, after leaving or inactive." },
};

export function StatusChip({ status, compact = false }: { status: DayStatus; compact?: boolean }) {
  const meta = STATUS_META[status];
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ background: meta.bg, color: meta.fg }} title={`${status}: ${meta.hint}`}>
      <meta.icon className="size-3" aria-hidden="true" />{compact ? <span className="sr-only">{status}</span> : status}
    </span>
  );
}

export const SEVERITY_META: Record<Severity, { fg: string; bg: string }> = {
  High: { fg: S.error, bg: S.error50 },
  Medium: { fg: S.warning, bg: S.warning50 },
  Low: { fg: C.tertiary, bg: C.tertiary100 },
};
export function SeverityChip({ severity }: { severity: Severity }) {
  const meta = SEVERITY_META[severity];
  return <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ background: meta.bg, color: meta.fg }}><span aria-hidden="true">{severity === "High" ? "▲" : severity === "Medium" ? "■" : "●"}</span>{severity}</span>;
}

export function FlagChip({ label, tone = "neutral" }: { label: string; tone?: "neutral" | "warning" | "error" | "info" }) {
  const palette = tone === "error" ? { bg: S.error50, fg: S.error } : tone === "warning" ? { bg: S.warning50, fg: S.warning } : tone === "info" ? { bg: S.info50, fg: S.info } : { bg: C.tertiary100, fg: C.tertiary };
  return <span className="inline-flex whitespace-nowrap rounded-md px-1.5 py-0.5 text-[12px] font-medium" style={{ background: palette.bg, color: palette.fg }}>{label}</span>;
}

// ─── Layout (Employee Overview Surface and SectionHeader) ─────────────────────
export function Card({ children, className = "", padded = true }: { children: React.ReactNode; className?: string; padded?: boolean }) {
  return <section className={`min-w-0 rounded-xl border border-border bg-white transition-colors hover:border-primary/30 ${padded ? "p-4" : ""} ${className}`}>{children}</section>;
}

export function SectionHeader({ title, description, action, info }: { title: string; description?: string; action?: React.ReactNode; info?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <span className="flex items-center gap-1 text-[14px] font-semibold" style={{ color: TEXT }}>{title}{info && <CardTip label={title}>{info}</CardTip>}</span>
        {description && <span className="mt-0.5 block text-[12px]" style={{ color: TEXT }}>{description}</span>}
      </div>
      {action}
    </div>
  );
}

/**
 * Which Employee Overview card a KpiGrid draws: "1x8" is the Workforce Summary's single-row card (groups of more
 * than four), "2x4" is its 2 × 4 card (groups of four: four per row on desktop, two per row on tablets and phones).
 */
const KpiStyleContext = createContext<"1x8" | "2x4">("1x8");

/** The Employee Overview KPI card, unchanged in dimensions, typography and treatment. */
export function Kpi({ label, value, sub, onClick, icon: Icon = Gauge, info, surface = "inner" }: { label: string; value: string | number; sub?: React.ReactNode; onClick?: () => void; tone?: string; surface?: KpiSurface; icon?: React.ElementType; info?: React.ReactNode }) {
  const viewMode = useContext(ViewModeContext);
  const style = useContext(KpiStyleContext);
  const words = label.split(" ");
  const display = typeof value === "number" ? value.toLocaleString() : value;
  if (style === "2x4") {
    // The Employee Overview's 2 × 4 Workforce Summary card (EmployeeModule.tsx), same markup and sizes.
    return (
      <div data-kpi-style="2x4" className={`relative min-w-0 ${KPI_CARD_RADIUS.inner} border bg-white px-3 py-2.5 transition-colors hover:border-primary/30`} style={{ borderColor: "var(--c-border-solid)" }}>
        {onClick && <button type="button" className={`absolute inset-0 cursor-pointer ${KPI_CARD_RADIUS.inner} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`} onClick={onClick} aria-label={`${label}: ${display}. Open the records behind this figure`} />}
        <span className="pointer-events-none flex h-full flex-col justify-between gap-1">
          <span className="flex items-center gap-1 text-[11px] font-semibold leading-tight" style={{ color: TEXT }}>
            {label}{info && <span className="pointer-events-auto relative z-10 inline-flex"><CardTip label={label}>{info}</CardTip></span>}
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-baseline gap-1.5">
              <strong className="text-[20px] leading-none" style={{ color: TEXT }}>{display}</strong>
              {sub !== undefined && <span className={`${viewMode === "mobile" ? "" : "truncate "}text-[10px] font-medium leading-tight`} style={{ color: TEXT }}>{sub}</span>}
            </span>
            <span className="flex size-6 flex-shrink-0 items-center justify-center rounded-md bg-muted"><Icon className="size-3.5" style={{ color: TEXT }} /></span>
          </span>
        </span>
      </div>
    );
  }
  return (
    <div data-kpi-style="1x8" className={`relative h-full min-h-28 min-w-0 ${KPI_CARD_RADIUS[surface]} border border-border bg-white transition-colors hover:border-primary/30 ${viewMode === "desktop" ? "p-2" : "p-3"}`}>
      {onClick && <button type="button" className={`absolute inset-0 cursor-pointer ${KPI_CARD_RADIUS[surface]} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`} onClick={onClick} aria-label={`${label}: ${display}. Open the records behind this figure`} />}
      <span className="pointer-events-none flex h-full w-full min-w-0 flex-col justify-between gap-1">
        <span className="block min-h-7 text-[11px] font-semibold leading-tight" style={{ color: TEXT }}>
          {words.slice(0, -1).join(" ")}{" "}
          <span className="whitespace-nowrap">{words[words.length - 1]}{info && <> <span className="pointer-events-auto inline-flex align-[-2px]"><CardTip label={label}>{info}</CardTip></span></>}</span>
        </span>
        <span className="flex items-center justify-between gap-2">
          <strong className="text-[24px] leading-none" style={{ color: TEXT }}>{display}</strong>
          <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-md bg-muted"><Icon className="size-4" style={{ color: TEXT }} /></span>
        </span>
        {sub !== undefined && <span className="block text-[10px] font-medium leading-tight" style={{ color: TEXT }}>{sub}</span>}
      </span>
    </div>
  );
}

/**
 * The Employee Overview KPI rows. Groups of four use the 2 × 4 Workforce Summary layout (four per row on desktop,
 * two per row on tablets and phones). Larger groups use the 1 × 8 row: one row on desktop (or `columns` per row),
 * a horizontally scrolling row below it.
 */
export function KpiGrid({ children, count, columns: desktopColumns }: { children: React.ReactNode; count: number; columns?: number }) {
  const viewMode = useContext(ViewModeContext);
  if (count <= 4) {
    return (
      <KpiStyleContext.Provider value="2x4">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: viewMode === "desktop" ? `repeat(${count}, minmax(0, 1fr))` : `repeat(${Math.min(2, count)}, minmax(0, 1fr))` }}>{children}</div>
      </KpiStyleContext.Provider>
    );
  }
  const columns = desktopColumns ?? (count <= 8 ? count : Math.ceil(count / 2));
  return (
    <KpiStyleContext.Provider value="1x8">
      <div className={`grid pb-1 ${viewMode === "desktop" ? "gap-1.5 overflow-x-hidden" : "gap-3 overflow-x-auto"}`}
        style={{ gridTemplateColumns: viewMode === "desktop" ? `repeat(${columns}, minmax(0, 1fr))` : `repeat(${count}, minmax(180px, 1fr))` }}>
        {children}
      </div>
    </KpiStyleContext.Provider>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="py-4 text-[12px] leading-relaxed" style={{ color: TEXT }}>{children}</p>;
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (value: T) => void; options: Array<{ value: T; label: string }>; label: string }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label={label}>
      {options.map(option => (
        <Button key={option.value} type="button" size="sm" variant={value === option.value ? "soft" : "ghost"} className="h-7 px-2.5 text-[12px]" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>{option.label}</Button>
      ))}
    </div>
  );
}

export function EmployeeCell({ employee, sub, onClick, wrap = false }: { employee: ConceptEmployee; sub?: string; onClick?: () => void; wrap?: boolean }) {
  const inner = (
    <span className="flex min-w-0 items-center gap-2">
      <EmployeeAvatar name={employee.name} src={employee.avatar} className="size-8 flex-shrink-0" />
      <span className="min-w-0 text-left">
        <span className="block truncate text-[12px] font-semibold" style={{ color: TEXT }}>{employee.name}</span>
        <span className={`block text-[12px] ${wrap ? "leading-snug" : "truncate"}`} style={{ color: TEXT }}>{sub ?? `${employee.staffId} · ${employee.department}`}</span>
      </span>
    </span>
  );
  return onClick ? <button type="button" onClick={onClick} className="min-w-0 rounded-md text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{inner}</button> : inner;
}

// ─── Tables ───────────────────────────────────────────────────────────────────
export type SortState<K extends string> = { key: K; direction: "asc" | "desc" };

export function SortHeader<K extends string>({ label, sortKey, sort, onSort, align = "left" }: { label: string; sortKey: K; sort: SortState<K>; onSort: (sort: SortState<K>) => void; align?: "left" | "right" }) {
  const active = sort.key === sortKey;
  const Icon = !active ? ArrowUpDown : sort.direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" className={`whitespace-nowrap px-3 py-2.5 text-[12px] font-semibold ${align === "right" ? "text-right" : "text-left"}`} style={{ color: TEXT }} aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" className="inline-flex items-center gap-1 rounded text-[12px] font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => onSort({ key: sortKey, direction: active && sort.direction === "asc" ? "desc" : "asc" })}>
        {label}<Icon className="size-3" style={{ color: TEXT }} aria-hidden="true" />
      </button>
    </th>
  );
}
export const Th = ({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) => (
  <th scope="col" className={`whitespace-nowrap px-3 py-2.5 text-[12px] font-semibold ${align === "right" ? "text-right" : "text-left"}`} style={{ color: TEXT }}>{children}</th>
);
export const Td = ({ children, align = "left", className = "" }: { children: React.ReactNode; align?: "left" | "right"; className?: string }) => (
  <td className={`px-3 py-2 text-[12px] ${align === "right" ? "whitespace-nowrap text-right tabular-nums" : ""} ${className}`} style={{ color: TEXT }}>{children}</td>
);

export function usePaged<T>(rows: T[], pageSize: number, resetKey: unknown) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [resetKey]);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages);
  return { page: current, pages, setPage, rows: rows.slice((current - 1) * pageSize, current * pageSize), offset: (current - 1) * pageSize, total: rows.length };
}

export function Pager({ paged, label = "records" }: { paged: ReturnType<typeof usePaged<unknown>>; label?: string }) {
  const { page, pages, setPage, offset, rows, total } = paged;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2.5">
      <span className="text-[12px]" style={{ color: TEXT }}>{total === 0 ? `No ${label}` : `Showing ${offset + 1}–${offset + rows.length} of ${total.toLocaleString()} ${label}`}</span>
      <div className="flex items-center gap-1">
        <Button type="button" variant="soft" size="sm" className="h-8 text-[12px]" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft /> Previous</Button>
        <span className="px-2 text-[12px] font-semibold tabular-nums" style={{ color: TEXT }}>{page} of {pages}</span>
        <Button type="button" variant="soft" size="sm" className="h-8 text-[12px]" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next <ChevronRight /></Button>
      </div>
    </div>
  );
}

// ─── Responsiveness ───────────────────────────────────────────────────────────
/** The preview toggle sets the view mode; on a real narrow screen the concept follows the screen width too. */
export function useScreenViewMode(viewMode: ViewMode): ViewMode {
  const [width, setWidth] = useState(() => window.innerWidth);
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  if (viewMode !== "desktop") return viewMode;
  return width < 768 ? "mobile" : width < 1100 ? "tablet" : "desktop";
}

export const grid = (viewMode: ViewMode, desktop: number, tablet = 2, mobile = 1) =>
  ({ gridTemplateColumns: `repeat(${viewMode === "desktop" ? desktop : viewMode === "tablet" ? tablet : mobile}, minmax(0, 1fr))` });
