// List building blocks in the All Employees pattern (AllEmployeesPage.tsx), shared by the Volunteering and Events
// Concepts: the toolbar card (search field with clear, counts and page controls) and the table card (rounded card,
// header row on the page background colour). The module's <ListFilters /> sits above them in the content area.
import { Search, X } from "lucide-react";
import { C } from "../tokens";

/** All Employees toolbar card: search field first, then any controls. */
export function ListToolbar({ search, onSearch, placeholder, label, children }: {
  search?: string; onSearch?: (value: string) => void; placeholder?: string; label?: string; children?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-border p-2" style={{ background: C.white }}>
      {onSearch && (
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-border px-3 py-1.5" style={{ background: "var(--c-white)" }}>
          <Search size={13} style={{ color: C.tertiary400, flexShrink: 0 }} aria-hidden="true" />
          <input value={search ?? ""} onChange={e => onSearch(e.target.value)} placeholder={placeholder} aria-label={label ?? placeholder}
            className="min-w-0 flex-1 bg-transparent text-[11px] outline-none" style={{ color: C.tertiary, fontFamily: "Poppins" }} />
          {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search"><X size={11} style={{ color: C.tertiary400 }} /></button>}
        </div>
      )}
      {children}
    </div>
  );
}

/** Result count shown in the toolbar. */
export function ToolbarCount({ children }: { children: React.ReactNode }) {
  return <span className="rounded-lg px-2.5 py-1 text-[11px] font-semibold" style={{ background: C.tertiary100, color: C.tertiary400 }} aria-live="polite">{children}</span>;
}

/** All Employees table card. Put an optional title row, the table and the pager inside. */
export function TableCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`min-w-0 overflow-hidden rounded-2xl border border-border ${className}`} style={{ background: "var(--c-white)" }}>{children}</div>;
}

/** Table with the All Employees header row (page background) and a scroll container. */
export function ListTable({ head, children, minWidth = 760, empty }: { head: React.ReactNode; children: React.ReactNode; minWidth?: number; empty?: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" style={{ minWidth }}>
        <thead><tr className="border-b border-border" style={{ background: "var(--c-bg)" }}>{head}</tr></thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
      {empty && <div className="px-4">{empty}</div>}
    </div>
  );
}
