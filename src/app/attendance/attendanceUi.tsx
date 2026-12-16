import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { BackButton } from "../components/BackButton";
import { CardTip } from "../components/CardTip";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { SummaryCard } from "../EmployeeTransferPage";
import { C, KPI_CARD_RADIUS, type KpiSurface, type ViewMode } from "../tokens";
import { MONTHS, yearOptions } from "./attendanceData";

// Attendance pages follow the Employee Module (the Admin Workspace design standard):
// submodule pages mirror Employee Transfer / Cadre, and the dashboard mirrors the Employee Overview.

// Supporting text colour used by Employee Module descriptions.
export const TEXT = C.tertiary400;

// Header bar, title and content area — same structure as the Employee submodule pages.
export function PageFrame({
  crumb,
  onModuleHome,
  title,
  description,
  actions,
  viewMode,
  navigationControl,
  horizontalNavigation,
  children,
}: {
  crumb: string;
  onModuleHome: () => void;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  viewMode: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
  children: React.ReactNode;
}) {
  const isMobile = viewMode === "mobile";
  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onModuleHome}>Attendance</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary800 }}>{crumb}</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className={`flex flex-wrap ${isMobile ? "flex-col" : "items-start justify-between"} gap-4 mb-4`}>
          <div className="min-w-0">
            <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary800 }}>{title}</h1>
            {description && <p className="mt-1 text-[11px] leading-relaxed" style={{ color: TEXT }}>{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        <div className="grid gap-4">{children}</div>
      </div>
    </div>
  );
}

// Section card. "section" = Employee submodule section; "overview" = Employee Overview analytics card.
export function Surface({ children, className = "", variant = "section" }: { children: React.ReactNode; className?: string; variant?: "section" | "overview" }) {
  return variant === "overview"
    ? <section className={`min-w-0 rounded-xl border border-border bg-white p-4 transition-colors hover:border-primary/30 ${className}`}>{children}</section>
    : <section className={`min-w-0 rounded-2xl border border-border p-4 ${className}`} style={{ background: C.white }}>{children}</section>;
}

// `info`: the card's tooltip, shown on the Attendance Concept only (CardTip).
export function SectionTitle({ title, description, action, info, variant = "section" }: { title: string; description?: string; action?: React.ReactNode; info?: React.ReactNode; variant?: "section" | "overview" }) {
  const overview = variant === "overview";
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[13px] font-bold" style={{ color: overview ? TEXT : C.tertiary800 }}>{title}{info && <> <CardTip label={title}>{info}</CardTip></>}</div>
        {description && <p className={overview ? "mt-0.5 text-[11px]" : "mt-1 text-[10px]"} style={{ color: TEXT }}>{description}</p>}
      </div>
      {action}
    </div>
  );
}

// KPI card from the Employee Overview.
export function StatCard({ label, value, icon: Icon, viewMode = "desktop", surface = "inner" }: { label: string; value: number | string; icon: React.ElementType; viewMode?: ViewMode; surface?: KpiSurface }) {
  return (
    <div className={`h-full min-h-28 min-w-0 ${KPI_CARD_RADIUS[surface]} border border-border bg-white transition-colors hover:border-primary/30 ${viewMode === "desktop" ? "p-2" : "p-3"}`}>
      <span className="flex h-full w-full min-w-0 flex-col justify-between gap-1">
        <span className="block min-h-7 text-[11px] font-semibold leading-tight" style={{ color: TEXT }}>{label}</span>
        <span className="flex items-center justify-between gap-2">
          <strong className="text-[24px] leading-none" style={{ color: TEXT }}>{typeof value === "number" ? value.toLocaleString() : value}</strong>
          <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-md bg-muted"><Icon className="size-4" style={{ color: TEXT }} /></span>
        </span>
      </span>
    </div>
  );
}

// "Overall" summary block from the Employee submodule pages, using the Employee SummaryCard.
export function OverallSection({ viewMode, cards }: {
  viewMode: ViewMode;
  cards: Array<{ label: string; value: number; icon: React.ElementType; background: string; color: string }>;
}) {
  return (
    <section className="rounded-2xl border border-border p-3" style={{ background: C.white }}>
      <div className="mb-3 text-[12px] font-bold" style={{ color: C.tertiary800 }}>Overall</div>
      <div className="grid gap-2.5" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(4, minmax(0, 1fr))" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : "1fr" }}>
        {cards.map(card => <SummaryCard key={card.label} {...card} />)}
      </div>
    </section>
  );
}

export function MetricTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="min-w-0 rounded-[4px] border border-border px-3 py-2.5">
      <div className="text-[10px] font-medium leading-tight" style={{ color: TEXT }}>{label}</div>
      <div className="mt-1 text-[16px] font-bold leading-none" style={{ color: TEXT }}>{value}</div>
    </div>
  );
}

export function cardGrid(viewMode: ViewMode, desktop = 4) {
  return { gridTemplateColumns: viewMode === "mobile" ? "1fr" : viewMode === "tablet" ? "repeat(2, minmax(0, 1fr))" : `repeat(${desktop}, minmax(0, 1fr))` };
}

// Plain empty note, as used by Employee Module tables and the Employee Overview.
export function EmptyState({ message, detail, height = "h-32" }: { message: string; detail?: string; height?: string }) {
  return (
    <div className={`flex ${height} flex-col items-center justify-center gap-1 whitespace-normal px-4 text-center`}>
      <p className="text-xs text-muted-foreground">{message}</p>
      {detail && <p className="max-w-sm text-[10px] leading-relaxed" style={{ color: TEXT }}>{detail}</p>}
    </div>
  );
}

// Tabs from Employee Transfer: magenta underline with a record-count badge.
export function TabBar<T extends string>({ tabs, active, onChange, label }: { tabs: Array<{ id: T; label: string; count?: number }>; active: T; onChange: (id: T) => void; label: string }) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-border px-3 pt-2" role="tablist" aria-label={label}>
      {tabs.map(tab => {
        const selected = tab.id === active;
        return (
          <Button
            key={tab.id}
            type="button"
            variant="ghost"
            role="tab"
            aria-selected={selected}
            className="h-10 flex-shrink-0 rounded-none border-b-2 px-3 text-[10px] font-semibold"
            style={{ borderColor: selected ? C.magenta : "transparent", color: selected ? C.magenta : C.tertiary400, background: "transparent" }}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
            {tab.count !== undefined && <Badge variant="secondary" className="ml-1 min-w-5 justify-center px-1.5 text-[9px]">{tab.count}</Badge>}
          </Button>
        );
      })}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder, viewMode }: { value: string; onChange: (value: string) => void; placeholder: string; viewMode: ViewMode }) {
  return (
    <div className={`relative ${viewMode === "mobile" ? "w-full" : "w-72"}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
      <Input value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-8 pl-9 text-xs" />
    </div>
  );
}

// Table with the Employee Module header and empty-row conventions.
export function DataTable({ headers, minWidth = 860, emptyMessage, emptyDetail, rowCount, children }: {
  headers: React.ReactNode[];
  minWidth?: number;
  emptyMessage: string;
  emptyDetail?: string;
  rowCount: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <Table style={{ minWidth }}>
        <TableHeader>
          <TableRow>
            {headers.map((header, index) => (
              <TableHead key={index} className={`text-[10px] ${index === 0 ? "w-12 px-4" : ""} ${index === headers.length - 1 ? "px-4 text-right" : ""}`}>{header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {children}
          {rowCount === 0 && (
            <TableRow>
              <TableCell colSpan={headers.length} className="p-0"><EmptyState message={emptyMessage} detail={emptyDetail} /></TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

// Pagination state shared by Attendance tables.
export function usePagination<T>(rows: T[], pageSize = 10) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const offset = (safePage - 1) * pageSize;
  return { pageRows: rows.slice(offset, offset + pageSize), page: safePage, setPage, totalPages, offset, total: rows.length };
}

/** Page numbers to show: all of them up to 7, otherwise first, last and the current page's neighbours (null = gap). */
function pageWindow(page: number, totalPages: number): Array<number | null> {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const near = [1, page - 1, page, page + 1, totalPages].filter(n => n >= 1 && n <= totalPages);
  if (page <= 3) near.push(2, 3, 4);
  if (page >= totalPages - 2) near.push(totalPages - 3, totalPages - 2, totalPages - 1);
  const pages = [...new Set(near)].sort((a, b) => a - b);
  return pages.flatMap((n, index) => (index > 0 && n - pages[index - 1] > 1 ? [null, n] : [n]));
}

// Pagination footer from the Employee submodule tables, with the reference "Showing" count.
export function TablePagination({ pagination, viewMode }: { pagination: ReturnType<typeof usePagination<unknown>>; viewMode: ViewMode }) {
  const { page, setPage, totalPages, offset, total, pageRows } = pagination;
  return (
    <div className={`-mx-4 -mb-4 mt-4 flex ${viewMode === "mobile" ? "flex-col" : "items-center justify-between"} gap-3 border-t border-border px-4 py-3`}>
      <span className="text-[9px]" style={{ color: TEXT }}>
        {total === 0 ? "Showing 0 records" : `Showing ${offset + 1} - ${offset + pageRows.length} of ${total} record${total === 1 ? "" : "s"}`}
      </span>
      <div className="flex flex-wrap items-center gap-1">
        <Button type="button" variant="soft" size="sm" disabled={page <= 1} onClick={() => setPage(Math.max(1, page - 1))}><ChevronLeft /> Previous</Button>
        {/* Up to 7 pages are all listed; beyond that the first, last and nearby pages are shown, with "…" for the gaps. */}
        {pageWindow(page, totalPages).map((pageNumber, index) => pageNumber === null
          ? <span key={`gap-${index}`} className="px-1 text-[10px]" style={{ color: TEXT }} aria-hidden="true">…</span>
          : <Button key={pageNumber} type="button" size="icon" variant={pageNumber === page ? "soft" : "ghost"} className="size-8" aria-label={`Page ${pageNumber}`} aria-current={pageNumber === page ? "page" : undefined} onClick={() => setPage(pageNumber)}>{pageNumber}</Button>)}
        <span className="text-[10px] font-semibold px-1">{page} of {totalPages}</span>
        <Button type="button" variant="soft" size="sm" disabled={page >= totalPages} onClick={() => setPage(Math.min(totalPages, page + 1))}>Next <ChevronRight /></Button>
      </div>
    </div>
  );
}

// Status badge in the Employee Module style.
export function StatusPill({ tone, children }: { tone: "success" | "error" | "warning" | "neutral"; children: React.ReactNode }) {
  const palette = tone === "success" ? { background: "var(--s-success50)", color: "var(--s-success)" }
    : tone === "error" ? { background: "var(--s-error50)", color: "var(--s-error)" }
      : tone === "warning" ? { background: "var(--s-warning50)", color: "var(--s-warning)" }
        : null;
  // Neutral: brand purple on light purple. Brand purple stays dark in dark mode, so dark mode uses the theme's
  // tertiary pair instead (readable on dark surfaces). Light mode is unchanged.
  if (!palette) return <Badge variant="outline" className="border-transparent bg-[var(--c-purple100)] text-[9px] text-[var(--c-purple)] dark:bg-[var(--c-tertiary100)] dark:text-[var(--c-tertiary)]">{children}</Badge>;
  return <Badge variant="outline" className="border-transparent text-[9px]" style={palette}>{children}</Badge>;
}

export function MonthSelect({ value, onChange, label = "Month" }: { value: number; onChange: (monthIndex: number) => void; label?: string }) {
  return (
    <Select value={String(value)} onValueChange={next => onChange(Number(next))}>
      <SelectTrigger size="sm" className="w-32 text-xs" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{MONTHS.map((month, index) => <SelectItem key={month} value={String(index)} className="text-xs">{month}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export function YearSelect({ value, onChange, label = "Year" }: { value: number; onChange: (year: number) => void; label?: string }) {
  return (
    <Select value={String(value)} onValueChange={next => onChange(Number(next))}>
      <SelectTrigger size="sm" className="w-24 text-xs" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{yearOptions().map(year => <SelectItem key={year} value={String(year)} className="text-xs">{year}</SelectItem>)}</SelectContent>
    </Select>
  );
}

// Table cell text, as in Employee Module tables (default colour, 10px; names semibold).
export function cellText(primary = false) {
  return { className: primary ? "text-[10px] font-semibold whitespace-nowrap" : "text-[10px]" };
}

// Vertical bar chart drawn with plain elements, matching the app's library-free charts.
export function ColumnChart({ data, valueLabel, colours }: { data: Array<{ name: string; value: number }>; valueLabel: string; colours?: string[] }) {
  const max = Math.max(...data.map(item => item.value), 0) || 1;
  return (
    <div className="flex h-full items-end gap-2 px-3 pb-2 pt-4" role="img" aria-label={data.map(item => `${item.name}: ${item.value} ${valueLabel}`).join(", ")}>
      {data.map((item, index) => (
        <div key={item.name} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${item.name}: ${item.value} ${valueLabel}`}>
          <span className="text-[9px] font-semibold" style={{ color: TEXT }}>{item.value}</span>
          <span className="w-full max-w-9 rounded-t" style={{ height: `${(item.value / max) * 100}%`, minHeight: item.value ? 2 : 0, background: colours?.[index % colours.length] ?? C.purple }} />
          <span className="w-full truncate text-center text-[9px]" style={{ color: TEXT }}>{item.name}</span>
        </div>
      ))}
    </div>
  );
}
