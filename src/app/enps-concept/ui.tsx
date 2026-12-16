// eNPS Concept table pieces in the All Employees markup (AllEmployeesPage.tsx): the white table card, its header
// cells, sortable headers, and the pager with "Rows per page", "Showing x–y of z" and previous / next page.
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { C } from "../tokens";
import type { SortState } from "../attendance-concept/ui/kit";
import { ANONYMITY_NOTE } from "./results";

export const TEXT = C.tertiary400;
export const LEAD = "var(--ov-lead, var(--c-purple))";
export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const PAGE_SIZES = [10, 20, 50];

/** The All Employees table card. */
export function TableCard({ label, minWidth, children, footer }: { label: string; minWidth: number; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex-shrink-0 overflow-hidden rounded-2xl border border-border" style={{ background: "var(--c-white)" }}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse" style={{ minWidth }} aria-label={label}>{children}</table>
      </div>
      {footer}
    </div>
  );
}
export const HeadRow = ({ children }: { children: React.ReactNode }) => <thead><tr className="border-b border-border" style={{ background: "var(--c-bg)" }}>{children}</tr></thead>;
export const TH = ({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) => (
  <th scope="col" className={`whitespace-nowrap px-3 py-2.5 text-[9px] font-bold uppercase tracking-wide ${align === "right" ? "text-right" : "text-left"}`} style={{ color: TEXT }}>{children}</th>
);
export function SortTH<K extends string>({ label, sortKey, sort, onSort, align = "left" }: { label: string; sortKey: K; sort: SortState<K>; onSort: (sort: SortState<K>) => void; align?: "left" | "right" }) {
  const active = sort.key === sortKey;
  const Icon = !active ? ArrowUpDown : sort.direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" className={`whitespace-nowrap px-3 py-2.5 text-[9px] font-bold uppercase tracking-wide ${align === "right" ? "text-right" : "text-left"}`} style={{ color: TEXT }}
      aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" className={`inline-flex items-center gap-1 rounded uppercase hover:underline ${FOCUS}`} onClick={() => onSort({ key: sortKey, direction: active && sort.direction === "desc" ? "asc" : "desc" })}>
        {label}<Icon className="size-3" aria-hidden="true" />
      </button>
    </th>
  );
}
export const Row = ({ children }: { children: React.ReactNode }) => <tr className="border-b border-border last:border-b-0 hover:bg-muted/30">{children}</tr>;
export const TD = ({ children, align = "left", className = "" }: { children: React.ReactNode; align?: "left" | "right"; className?: string }) => (
  <td className={`px-3 py-2 text-[11px] ${align === "right" ? "whitespace-nowrap text-right tabular-nums" : ""} ${className}`} style={{ color: TEXT }}>{children}</td>
);
export const EmptyRow = ({ columns, children }: { columns: number; children: React.ReactNode }) => (
  <tr><td colSpan={columns} className="px-4 py-10 text-center text-[12px]" style={{ color: TEXT }}>{children}</td></tr>
);

/** The words shown in place of answer figures for a group with fewer than five responses. */
export const AnonymityNote = ({ className = "" }: { className?: string }) => <span className={`text-[11px] italic ${className}`} style={{ color: TEXT }}>{ANONYMITY_NOTE}</span>;

/** All Employees pager. */
export function ListPager({ page, pages, total, offset, shown, setPage, size, setSize, noun }: {
  page: number; pages: number; total: number; offset: number; shown: number; setPage: (page: number) => void; size: number; setSize: (size: number) => void; noun: string;
}) {
  const arrow = "flex size-7 items-center justify-center rounded-lg border transition-colors disabled:opacity-40";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-[10px]" style={{ color: TEXT }}>
          Rows per page
          <Select value={String(size)} onValueChange={value => setSize(Number(value))}>
            <SelectTrigger size="sm" className="h-7 w-[76px] text-[10px]" aria-label="Rows per page"><SelectValue /></SelectTrigger>
            <SelectContent className="font-['Poppins']">{PAGE_SIZES.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
          </Select>
        </label>
        <span className="text-[10px]" style={{ color: TEXT }} aria-live="polite">Showing {total ? `${offset + 1}–${offset + shown}` : "0"} of {total} {noun}</span>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous" className={`${arrow} ${FOCUS}`} style={{ background: C.purple100, borderColor: C.purple200 }}>
          <ChevronLeft size={13} style={{ color: LEAD }} />
        </button>
        <span className="px-2 text-[11px] font-semibold" style={{ color: TEXT }}>{page} of {pages}</span>
        <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next" className={`${arrow} ${FOCUS}`} style={{ background: C.purple100, borderColor: C.purple200 }}>
          <ChevronRight size={13} style={{ color: LEAD }} />
        </button>
      </div>
    </div>
  );
}
