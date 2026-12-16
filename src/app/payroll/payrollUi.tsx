// Payroll pieces shared by the pages and dialogs: colours from the Figma design (MyXalary purple #440f7c and pink
// #d22a90), the list toolbar, tables with row menus, the pager (Next goes forward: the prototype wired it to Back),
// the wizard stepper, metric cards and the dashboard cards.
import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, EllipsisVertical, Search } from "lucide-react";
import { Button } from "../components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { C, type ViewMode } from "../tokens";
import { EmptyState, StatusPill } from "../attendance/attendanceUi";

export const TEXT = C.tertiary400;
export const PURPLE = "#440f7c";
export const PINK = "#d22a90";
export const PURPLE_LIGHT = "#dacfe5";
export const PINK_LIGHT = "#f8d3e9";
export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const purpleBtn = { className: "h-8 text-xs text-white hover:opacity-90", style: { background: PURPLE } } as const;
export const pinkBtn = { className: "h-8 text-xs text-white hover:opacity-90", style: { background: PINK } } as const;
export const pinkLightBtn = { className: "h-8 text-xs hover:opacity-90", style: { background: PINK_LIGHT, color: PINK } } as const;
const WHITE = "border-border bg-[var(--c-white)]";

export const art = {
  history: new URL("./art/history.png", import.meta.url).href,
  thirteenth: new URL("./art/thirteenth.png", import.meta.url).href,
  coins: new URL("./art/coins.png", import.meta.url).href,
  charts: new URL("./art/charts.png", import.meta.url).href,
  transactions: new URL("./art/transactions.png", import.meta.url).href,
  paymentLog: new URL("./art/payment-log.png", import.meta.url).href,
  wizard: new URL("./art/wizard.png", import.meta.url).href,
  scheme: new URL("./art/scheme.png", import.meta.url).href,
  transfer: new URL("./art/transfer.png", import.meta.url).href,
  budget: new URL("./art/budget.png", import.meta.url).href,
  audit: new URL("./art/audit.png", import.meta.url).href,
};

export function SimpleSelect({ value, onChange, options, label, placeholder, className = "w-36", id, invalid }: {
  value: string; onChange: (value: string) => void; options: string[]; label: string; placeholder?: string; className?: string; id?: string; invalid?: boolean;
}) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger id={id} size="sm" className={`${className} ${WHITE} text-xs`} aria-label={label} aria-invalid={invalid || undefined}><SelectValue placeholder={placeholder ?? label} /></SelectTrigger>
      <SelectContent>{options.map(option => <SelectItem key={option} value={option} className="text-xs">{option}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export function Card({ children, className = "", label }: { children: React.ReactNode; className?: string; label?: string }) {
  return <section aria-label={label} className={`min-w-0 rounded-md border border-border p-4 ${className}`} style={{ background: C.white }}>{children}</section>;
}

export const statusTone = (s: string) => (s === "Approved" || s === "Paid" || s === "Completed" ? "success" : s === "Rejected" || s === "Not Paid" ? "error" : s === "on-hold" ? "warning" : "neutral") as "success" | "error" | "warning" | "neutral";
export const Pill = ({ value }: { value: string }) => <StatusPill tone={statusTone(value)}>{value}</StatusPill>;

// ─── List state and toolbar ───────────────────────────────────────────────────
/** One drawn filter select ("By Payment Status", "By Status", "By Amount"...): options and how a row is matched. */
export type ListFilter<T> = { label: string; options: string[]; match?: (row: T, value: string) => boolean; sort?: (a: T, b: T, value: string) => number };
export const amountSort = <T,>(label: string, get: (row: T) => number | null): ListFilter<T> => ({
  label, options: ["Lowest first", "Highest first"],
  sort: (a, b, value) => { const x = get(a), y = get(b); if (x === null) return 1; if (y === null) return -1; return value === "Lowest first" ? x - y : y - x; },
});
export type ListConfig<T> = { search: (row: T) => string; filters?: Array<ListFilter<T>>; date?: (row: T) => string | null };
export function usePayList<T>(rows: T[], config: ListConfig<T>, initialSize = 20) {
  const [term, setTerm] = useState("");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [applied, setApplied] = useState<Record<string, string>>({});
  const [size, setSize] = useState(initialSize);
  const [order, setOrder] = useState<"Recent" | "Oldest">("Recent");
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => {
    const q = term.trim().toLowerCase();
    let found = rows.filter(row => {
      if (q && !config.search(row).toLowerCase().includes(q)) return false;
      return (config.filters ?? []).every(f => !applied[f.label] || !f.match || f.match(row, applied[f.label]));
    });
    if (order === "Oldest") found = [...found].reverse();
    for (const f of config.filters ?? []) if (f.sort && applied[f.label]) found = [...found].sort((a, b) => f.sort!(a, b, applied[f.label]));
    return found;
  }, [rows, term, applied, order]); // eslint-disable-line react-hooks/exhaustive-deps
  const totalPages = Math.max(1, Math.ceil(filtered.length / size));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * size;
  const active = Object.values(applied).some(Boolean);
  return {
    term, setTerm: (v: string) => { setTerm(v); setPage(1); }, draft, setDraft, applied, active,
    apply: () => { setApplied(draft); setPage(1); }, reset: () => { setDraft({}); setApplied({}); setTerm(""); setPage(1); },
    size, setSize: (n: number) => { setSize(n); setPage(1); }, order, setOrder,
    rows: filtered, pageRows: filtered.slice(offset, offset + size), page: safePage, setPage, totalPages, offset, total: filtered.length, config,
  };
}
export type PayList<T> = ReturnType<typeof usePayList<T>>;

/** Toolbar as drawn: rows per page | Recent | Search | drawn filter selects | Filter. */
export function ListToolbar<T>({ list, viewMode, showOrder = true, label = "Table filters" }: { list: PayList<T>; viewMode: ViewMode; showOrder?: boolean; label?: string }) {
  const mobile = viewMode === "mobile";
  return (
    <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={event => { event.preventDefault(); list.apply(); }} aria-label={label}>
      <SimpleSelect label="Rows per page" value={String(list.size)} options={["10", "20", "50"]} onChange={v => list.setSize(Number(v))} className="w-20" />
      {showOrder && <SimpleSelect label="Order" value={list.order} options={["Recent", "Oldest"]} onChange={v => list.setOrder(v as "Recent" | "Oldest")} className="w-28" />}
      <div className={`relative ${mobile ? "w-full" : "min-w-44 flex-1"}`}>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: TEXT }} />
        <Input value={list.term} onChange={e => list.setTerm(e.target.value)} placeholder="Search" aria-label="Search" className="h-8 pl-9 text-xs" />
      </div>
      {(list.config.filters ?? []).map(f => (
        <SimpleSelect key={f.label} label={f.label} value={list.draft[f.label] ?? ""} options={f.options} onChange={v => list.setDraft({ ...list.draft, [f.label]: v })} className={f.label.length > 14 ? "w-48" : "w-40"} />
      ))}
      <Button type="submit" size="sm" {...purpleBtn}>Filter</Button>
      {(list.active || list.term) && <Button type="button" size="sm" variant="ghost" className="h-8 text-xs" onClick={list.reset}>Clear</Button>}
    </form>
  );
}

export function ListPager<T>({ list, label }: { list: PayList<T>; label: string }) {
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
export function DataTable<T extends { id: string }>({ rows, columns, actions, rowLabel, empty, minWidth = 760, numbered = false, offset = 0, selection, caption }: {
  rows: T[]; columns: Array<Column<T>>; actions?: Array<RowAction<T>>; rowLabel: (row: T) => string; empty: string; minWidth?: number; numbered?: boolean; offset?: number;
  selection?: { selected: Set<string>; toggle: (id: string) => void; toggleAll: (on: boolean) => void };
  caption: string;
}) {
  const allOn = !!selection && rows.length > 0 && rows.every(r => selection.selected.has(r.id));
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table style={{ minWidth }} aria-label={caption}>
        <TableHeader><TableRow>
          {selection && <TableHead className="w-10 px-3"><input type="checkbox" className="size-3.5 accent-[#440f7c]" aria-label="Select all rows" checked={allOn} onChange={e => selection.toggleAll(e.target.checked)} /></TableHead>}
          {numbered && <TableHead className="w-10 px-3 text-[11px]">#</TableHead>}
          {columns.map((c, ci) => <TableHead key={`${ci}-${c.label}`} className={`text-[11px] font-semibold ${c.className ?? ""}`} style={{ color: TEXT }}>{c.label}</TableHead>)}
          {actions && <TableHead className="w-16 text-[11px] font-semibold" style={{ color: TEXT }}>Actions</TableHead>}
        </TableRow></TableHeader>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={row.id} data-row={rowLabel(row)}>
              {selection && <TableCell className="px-3"><input type="checkbox" className="size-3.5 accent-[#440f7c]" aria-label={`Select ${rowLabel(row)}`} checked={selection.selected.has(row.id)} onChange={() => selection.toggle(row.id)} /></TableCell>}
              {numbered && <TableCell className="px-3 text-[11px]" style={{ color: TEXT }}>{offset + i + 1}</TableCell>}
              {columns.map((c, ci) => <TableCell key={`${ci}-${c.label}`} className={`text-[11px] ${c.className ?? ""}`} style={{ color: TEXT }}>{c.cell(row)}</TableCell>)}
              {actions && <TableCell className="w-16"><RowMenu row={row} actions={actions} label={rowLabel(row)} /></TableCell>}
            </TableRow>
          ))}
          {rows.length === 0 && <TableRow><TableCell colSpan={columns.length + (actions ? 1 : 0) + (numbered ? 1 : 0) + (selection ? 1 : 0)} className="p-0"><EmptyState message={empty} /></TableCell></TableRow>}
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

// ─── Wizard stepper (1 Payroll Month, 2 Employees Due, 3 Payment Date, 4 Finish) ─
export function Stepper({ steps, current, viewMode }: { steps: string[]; current: number; viewMode: ViewMode }) {
  const compact = viewMode === "mobile";
  return (
    <ol className="mb-5 flex items-start" aria-label="Steps">
      {steps.map((step, i) => {
        const n = i + 1; const done = n < current; const on = n === current;
        return (
          <li key={step} className="flex min-w-0 flex-1 items-center" aria-current={on ? "step" : undefined}>
            <div className="flex min-w-0 flex-col items-center gap-1 text-center">
              <span className="flex size-7 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold" style={done || on ? { background: PURPLE, color: "#fff" } : { background: PURPLE_LIGHT, color: PURPLE }}>
                {done ? <Check className="size-3.5" aria-hidden="true" /> : n}
              </span>
              <span className={`${compact ? "text-[10px] leading-tight" : "text-[11px]"} whitespace-normal ${on ? "font-semibold" : ""}`} style={{ color: on ? PURPLE : TEXT }}>{step}</span>
              <span className="sr-only">{done ? "(completed)" : on ? "(current step)" : ""}</span>
            </div>
            {n < steps.length && <span className="mx-2 mb-5 h-px flex-1" style={{ background: done ? PURPLE : "var(--c-border-solid)" }} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

// ─── Metric cards (Transactions, wizard totals, view pages) ──────────────────
export function Figure({ label, value, tone = "plain" }: { label: string; value: string; tone?: "plain" | "purple" | "pink" }) {
  const style = tone === "purple" ? { background: PURPLE_LIGHT } : tone === "pink" ? { background: PINK_LIGHT } : { background: C.white };
  return (
    <div className="min-w-0 rounded-md border border-border p-3" style={style} data-figure={label}>
      <p className="truncate text-[15px] font-semibold" style={{ color: tone === "pink" ? PINK : tone === "purple" ? PURPLE : TEXT }}>{value}</p>
      <p className="truncate text-[11px]" style={{ color: TEXT }}>{label}</p>
    </div>
  );
}
export const figureCols = (viewMode: ViewMode, count: number) => ({ gridTemplateColumns: `repeat(${viewMode === "desktop" ? Math.min(count, 4) : viewMode === "tablet" ? Math.min(count, 3) : 2}, minmax(0,1fr))` });

/** Page heading row: title on the left, actions on the right. */
export function PageHead({ title, children, viewMode }: { title: string; children?: React.ReactNode; viewMode: ViewMode }) {
  return (
    <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 ${viewMode === "mobile" ? "flex-col items-stretch" : ""}`}>
      <h2 className="text-[16px] font-semibold" style={{ color: TEXT }}>{title}</h2>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** A labelled switch drawn as "Payroll Variance View". */
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`inline-flex items-center gap-2 rounded text-xs ${FOCUS}`} style={{ color: TEXT }}>
      <span className="relative h-4 w-7 rounded-full transition-colors" style={{ background: checked ? PURPLE : "#c4c4c4" }} aria-hidden="true">
        <span className="absolute top-0.5 size-3 rounded-full bg-white transition-all" style={{ left: checked ? 14 : 2 }} />
      </span>
      {label}
    </button>
  );
}
