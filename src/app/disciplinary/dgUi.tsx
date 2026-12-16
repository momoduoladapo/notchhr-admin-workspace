// Disciplinary & Grievances building blocks: colours from the Figma design (purple #440F7C, magenta #D62196), the
// metrics panel drawn at the top of each list page, underline tabs, tables with row menus, the list toolbar and the
// pager (Next goes forward). The `concept` flag only changes card styling so a later Concept can reuse the pages.
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, EllipsisVertical, Search } from "lucide-react";
import { Button } from "../components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { C, type ViewMode } from "../tokens";
import { EmptyState, StatusPill } from "../attendance/attendanceUi";

export const TEXT = C.tertiary400;
export const PURPLE = "#440F7C";
export const MAGENTA = "#D62196";
export const PURPLE_LIGHT = "#E9E0F2";
export const MAGENTA_LIGHT = "#FBE3F1";
export const LINK = "#2F5FD0";
export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const purpleBtn = { className: "h-8 text-xs text-white hover:opacity-90", style: { background: PURPLE } } as const;
export const magentaBtn = { className: "h-8 text-xs text-white hover:opacity-90", style: { background: MAGENTA } } as const;
export const magentaLightBtn = { className: "h-8 text-xs hover:opacity-90", style: { background: MAGENTA_LIGHT, color: MAGENTA } } as const;
const WHITE = "border-border bg-[var(--c-white)]";

export function SimpleSelect({ value, onChange, options, label, placeholder, className = "w-36", id, invalid, disabled, hint }: {
  value: string; onChange: (value: string) => void; options: readonly string[]; label: string; placeholder?: string; className?: string; id?: string; invalid?: boolean; disabled?: boolean; hint?: string;
}) {
  return (
    <Select value={value || undefined} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id={id} size="sm" className={`${className} ${WHITE} text-xs`} aria-label={label} aria-invalid={invalid || undefined} title={hint}>
        <SelectValue placeholder={placeholder ?? label} />{hint && <span className="sr-only"> ({hint})</span>}
      </SelectTrigger>
      <SelectContent>{options.map(option => <SelectItem key={option} value={option} className="text-xs">{option}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export function Card({ children, className = "", label, concept }: { children: React.ReactNode; className?: string; label?: string; concept?: boolean }) {
  return <section aria-label={label} className={`min-w-0 border border-border p-4 ${concept ? "rounded-xl" : "rounded-md"} ${className}`} style={{ background: C.white }}>{children}</section>;
}

/** Card heading row: title on the left, drawn buttons on the right. */
export function CardHead({ title, children, level = 2 }: { title: string; children?: React.ReactNode; level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <H className="text-[14px] font-semibold" style={{ color: TEXT }}>{title}</H>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export const tone = (s: string) => (/^(Acknowledged|Accepted|Active|Assigned|Resolved|Responded)$/.test(s) ? "success" : /^(Rejected|Escalated|Dismissed|Unassigned|Inactive)$/.test(s) ? "error" : /^Pending/.test(s) ? "warning" : "neutral") as "success" | "error" | "warning" | "neutral";
export const Pill = ({ value }: { value: string }) => <StatusPill tone={tone(value)}>{value}</StatusPill>;

/** "Policy Metrics | 2023" panel: figure tiles and the drawn top-three lists. The year select has only the drawn year. */
export function MetricsPanel({ title, figures, lists, viewMode, concept }: { title: string; figures: Array<[string, string]>; lists?: Array<[string, string[]]>; viewMode: ViewMode; concept?: boolean }) {
  const [year, setYear] = useState("2023");
  const cols = viewMode === "desktop" ? Math.min(figures.length, 4) : viewMode === "tablet" ? Math.min(figures.length, 3) : 2;
  return (
    <Card label={title} concept={concept}>
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-border pb-3">
        <h2 className="text-[14px] font-semibold" style={{ color: TEXT }}>{title}</h2>
        <SimpleSelect label={`${title} year`} value={year} options={["2023"]} onChange={setYear} className="w-24" />
      </div>
      <div className={`grid gap-4 ${viewMode === "desktop" && lists?.length ? "grid-cols-[minmax(0,1fr)_auto]" : ""}`}>
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
          {figures.map(([label, value]) => (
            <div key={label} className="flex min-w-0 items-center gap-2" data-figure={label}>
              <span className="flex size-9 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold" style={{ background: PURPLE_LIGHT, color: PURPLE }} aria-hidden="true">{label.split(" ").map(w => w[0]).slice(0, 2).join("")}</span>
              <div className="min-w-0"><p className="text-[15px] font-semibold" style={{ color: TEXT }}>{value}</p><p className="text-[11px]" style={{ color: TEXT }}>{label}</p></div>
            </div>
          ))}
        </div>
        {lists && lists.length > 0 && (
          <div className="flex flex-wrap gap-6">
            {lists.map(([heading, items]) => (
              <div key={heading} className="min-w-0" data-toplist={heading}>
                <h3 className="mb-1 text-[11px] font-semibold underline" style={{ color: TEXT }}>{heading}</h3>
                <ul className="grid gap-0.5">{items.map(item => <li key={item} className="text-[11px]" style={{ color: TEXT }}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

/** Underline tabs as drawn (Policies | Grievance Type | ...). */
export function UnderlineTabs<T extends string>({ tabs, value, onChange, label }: { tabs: Array<[T, string]>; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="mb-4 flex overflow-x-auto border-b border-border">
      {tabs.map(([id, text]) => (
        <button key={id} type="button" role="tab" aria-selected={value === id} onClick={() => onChange(id)}
          className={`min-w-28 shrink-0 grow basis-auto whitespace-nowrap px-3 pb-2 pt-1 text-[12px] ${FOCUS} ${value === id ? "font-semibold" : ""}`}
          style={{ color: value === id ? MAGENTA : TEXT, borderBottom: value === id ? `2px solid ${MAGENTA}` : "2px solid transparent" }}>{text}</button>
      ))}
    </div>
  );
}

export function Avatar({ name, size = 64 }: { name: string; size?: number }) {
  const initials = name.split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  return <span className="flex flex-shrink-0 items-center justify-center rounded-full font-semibold" style={{ width: size, height: size, background: PURPLE_LIGHT, color: PURPLE, fontSize: size / 3 }} aria-hidden="true">{initials}</span>;
}

export function TextLink({ children, onClick, label }: { children: React.ReactNode; onClick: () => void; label?: string }) {
  return <button type="button" onClick={onClick} aria-label={label} className={`rounded text-left italic underline-offset-2 hover:underline ${FOCUS}`} style={{ color: LINK }}>{children}</button>;
}

/** A drawn control with no destination in the prototype: shown, disabled, with a hint. */
export function InertButton({ children, hint, className = "h-8 text-xs", style }: { children: React.ReactNode; hint: string; className?: string; style?: React.CSSProperties }) {
  return <Button type="button" size="sm" disabled className={className} style={style} title={hint} data-inert>{children}<span className="sr-only"> ({hint})</span></Button>;
}

export function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="grid min-w-0 gap-1"><span className="text-[12px] font-medium" style={{ color: TEXT }}>{label}</span><div className="min-w-0 break-words text-[11px]" style={{ color: TEXT }}>{children}</div></div>;
}

// ─── List state and toolbar ───────────────────────────────────────────────────
export type ListConfig<T> = { search: (row: T) => string };
export function useDgList<T>(rows: T[], config: ListConfig<T>, initialSize = 20) {
  const [term, setTerm] = useState("");
  const [size, setSize] = useState(initialSize);
  const [order, setOrder] = useState<"Recent" | "Oldest">("Recent");
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => {
    const q = term.trim().toLowerCase();
    const found = rows.filter(row => !q || config.search(row).toLowerCase().includes(q));
    return order === "Oldest" ? [...found].reverse() : found;
  }, [rows, term, order]); // eslint-disable-line react-hooks/exhaustive-deps
  const totalPages = Math.max(1, Math.ceil(filtered.length / size));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * size;
  return {
    term, setTerm: (v: string) => { setTerm(v); setPage(1); }, size, setSize: (n: number) => { setSize(n); setPage(1); }, order, setOrder,
    reset: () => { setTerm(""); setPage(1); }, rows: filtered, pageRows: filtered.slice(offset, offset + size), page: safePage, setPage, totalPages, offset, total: filtered.length,
  };
}
export type DgList<T> = ReturnType<typeof useDgList<T>>;

/** Toolbar as drawn on the dashboard: rows | Recent | Search | By Type | By Date | By Cost | Filter. The three drawn
 *  filter selects have no options in the design, so they are shown disabled. */
export function ListToolbar<T>({ list, viewMode, drawnFilters = [] }: { list: DgList<T>; viewMode: ViewMode; drawnFilters?: string[] }) {
  const mobile = viewMode === "mobile";
  const hint = "Options are not in the design";
  return (
    <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={e => e.preventDefault()} aria-label="Table filters">
      <SimpleSelect label="Rows per page" value={String(list.size)} options={["10", "20", "50"]} onChange={v => list.setSize(Number(v))} className="w-20" />
      <SimpleSelect label="Order" value={list.order} options={["Recent", "Oldest"]} onChange={v => list.setOrder(v as "Recent" | "Oldest")} className="w-28" />
      <div className={`relative ${mobile ? "w-full" : "min-w-44 flex-1"}`}>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: TEXT }} />
        <Input value={list.term} onChange={e => list.setTerm(e.target.value)} placeholder="Search" aria-label="Search" className="h-8 pl-9 text-xs" />
      </div>
      {drawnFilters.map(f => <SimpleSelect key={f} label={f} value="" options={[]} onChange={() => undefined} className="w-28" disabled hint={hint} />)}
      {drawnFilters.length > 0 && <InertButton hint={hint} className="h-8 text-xs" style={{ background: PURPLE_LIGHT, color: PURPLE }}>Filter</InertButton>}
      {list.term && <Button type="button" size="sm" variant="ghost" className="h-8 text-xs" onClick={list.reset}>Clear</Button>}
    </form>
  );
}

export function ListPager<T>({ list, label }: { list: DgList<T>; label: string }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px]" style={{ color: TEXT }}>
      <span>{list.total === 0 ? `Showing 0 ${label}` : `Showing ${list.offset + 1} - ${list.offset + list.pageRows.length} of ${list.total} ${label}`}</span>
      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="icon" className="size-7" aria-label="Previous page" disabled={list.page <= 1} onClick={() => list.setPage(list.page - 1)}><ChevronLeft className="size-4" /></Button>
        <span data-pager>{list.page} of {list.totalPages}</span>
        <Button type="button" variant="outline" size="icon" className="size-7" aria-label="Next page" disabled={list.page >= list.totalPages} onClick={() => list.setPage(list.page + 1)}><ChevronRight className="size-4" /></Button>
      </div>
    </div>
  );
}

// ─── Tables ───────────────────────────────────────────────────────────────────
export type Column<T> = { label: string; cell: (row: T) => React.ReactNode; className?: string };
export type RowAction<T> = { label: string; onSelect: (row: T) => void; disabled?: boolean; hint?: string };
export function DataTable<T extends { id: string }>({ rows, columns, actions, rowLabel, empty, minWidth = 760, offset = 0, caption }: {
  rows: T[]; columns: Array<Column<T>>; actions?: (row: T) => Array<RowAction<T>>; rowLabel: (row: T) => string; empty: string; minWidth?: number; offset?: number; caption: string;
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table style={{ minWidth }} aria-label={caption}>
        <TableHeader><TableRow>
          <TableHead className="w-10 px-3 text-[11px] font-semibold" style={{ color: TEXT }}>#</TableHead>
          {columns.map((c, ci) => <TableHead key={`${ci}-${c.label}`} className={`text-[11px] font-semibold ${c.className ?? ""}`} style={{ color: TEXT }}>{c.label}</TableHead>)}
          {actions && <TableHead className="w-16 text-[11px] font-semibold" style={{ color: TEXT }}>Actions</TableHead>}
        </TableRow></TableHeader>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={row.id} data-row={rowLabel(row)}>
              <TableCell className="px-3 text-[11px]" style={{ color: TEXT }}>{offset + i + 1}</TableCell>
              {columns.map((c, ci) => <TableCell key={`${ci}-${c.label}`} className={`text-[11px] ${c.className ?? ""}`} style={{ color: TEXT }}>{c.cell(row)}</TableCell>)}
              {actions && <TableCell className="w-16"><RowMenu row={row} actions={actions(row)} label={rowLabel(row)} /></TableCell>}
            </TableRow>
          ))}
          {rows.length === 0 && <TableRow><TableCell colSpan={columns.length + 1 + (actions ? 1 : 0)} className="p-0"><EmptyState message={empty} /></TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );
}

export function RowMenu<T>({ row, actions, label }: { row: T; actions: Array<RowAction<T>>; label: string }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={`Actions for ${label}`} className={`rounded p-1 hover:bg-muted ${FOCUS}`} style={{ color: TEXT }}><EllipsisVertical className="size-4" /></button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36 font-['Poppins']">
        {actions.map(a => (
          <DropdownMenuItem key={a.label} disabled={a.disabled} className="text-xs" onSelect={() => a.onSelect(row)} title={a.hint}>
            {a.label}{a.disabled && a.hint && <span className="sr-only"> ({a.hint})</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
