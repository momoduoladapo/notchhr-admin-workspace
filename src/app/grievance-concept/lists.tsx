// Grievance Concept lists: Incident Reports, Query & Responses, Cases Management and Compliance & Records, on the
// employee-linked records, in the All Employees list pattern (AllEmployeesPage.tsx): a toolbar card with the search
// box and the "Filter (n)" button that opens the filter grid (concept-shared/ListFilters ListFilterPanel), then the
// table card (rounded white card, header row, sortable columns, pager). People link to their employee profiles;
// `?employee=<id>` shows one person's records (removable chip). Filters can also arrive in the address
// (?status=, ?type=, ?department=, ?investigation=, ?pushed=1; repeat a key for several values) from Overview clicks.
// Phones get cards; tablets and desktops a table that scrolls sideways inside its card.
import { useContext, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, ChevronDown, Filter, Search, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Pager, TEXT, ViewModeContext, usePaged, type SortState } from "../attendance-concept/ui/kit";
import { ListFilterPanel } from "../concept-shared/ListFilters";
import { DEPARTMENTS, PersonCell, employeeFromSearch, useDirectory, type Directory } from "../concept-shared/people";
import type { FacetGroup, Selection } from "../volunteering-concept/facets";
import { C } from "../tokens";
import { fullName } from "../workforce";
import { peopleOf, recordSubPath, subjectsOf, useGrievance, type GCase, type GIncident, type GQuery, type GRecord, type RecordKind } from "./records";
import { StatusChip, fmtDate } from "./ui";

export type ListKind = "incidents" | "queries" | "cases" | "records";
const INCIDENT_STATUSES = ["Pending", "Acknowledged", "Escalated", "Dismissed"];
const QUERY_STATUSES = ["Pending", "Acknowledged", "Responded", "Escalated", "Resolved", "Dismissed"];
const CASE_STATUSES = ["Assigned", "Unassigned"];
const LEAD = "var(--ov-lead, var(--c-purple))";

// ─── All Employees table look ─────────────────────────────────────────────────
export function TableShell({ minWidth, label, children, footer }: { minWidth: number; label: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border" style={{ background: "var(--c-white)" }}>
      <div className="overflow-x-auto"><table className="w-full border-collapse" style={{ minWidth }} aria-label={label}>{children}</table></div>
      {footer}
    </div>
  );
}
export const TH = ({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) => (
  <th scope="col" className={`whitespace-nowrap px-3 py-2.5 text-[9px] font-bold uppercase tracking-wide ${align === "right" ? "text-right" : "text-left"}`} style={{ color: C.tertiary400 }}>{children}</th>
);
function SortTH({ label, sortKey, sort, onSort }: { label: string; sortKey: string; sort: SortState<string>; onSort: (s: SortState<string>) => void }) {
  const active = sort.key === sortKey;
  const Icon = !active ? ArrowUpDown : sort.direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-left" aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" className="inline-flex items-center gap-1 rounded text-[9px] font-bold uppercase tracking-wide hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: C.tertiary400 }}
        onClick={() => onSort({ key: sortKey, direction: active && sort.direction === "asc" ? "desc" : "asc" })}>
        {label}<Icon className="size-3" aria-hidden="true" />
      </button>
    </th>
  );
}

type Column<T> = { key: string; label: string; sort?: (r: T) => string; cell: (r: T) => React.ReactNode; primary?: boolean };
type Facet<T> = { key: string; label: string; values: (r: T) => string[]; options?: string[] };
type Spec<T> = {
  label: string; noun: string; rows: T[]; id: (r: T) => string; kind: RecordKind | null; facets: Array<Facet<T>>;
  people: (r: T) => number[]; search: (r: T) => string; columns: Array<Column<T>>; date: (r: T) => string; open: (r: T) => string; pushed?: (r: T) => boolean;
};

function useSpecs(dir: Directory, open: (sub: string) => void) {
  const s = useGrievance();
  const name = (id: number | null) => (id === null ? "" : dir.name(id));
  const deptOf = (ids: number[]) => ids.map(id => dir.get(id)?.department ?? "").filter(Boolean);
  const person = (id: number | null, empty = "Not on record") => (id === null ? <span className="text-[11px]" style={{ color: TEXT }}>{empty}</span> : <PersonCell employee={dir.get(id)} />);
  const refLink = (label: string, sub: string) => <button type="button" className="whitespace-nowrap rounded text-[11px] font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: LEAD }} onClick={() => open(sub)}>{label}</button>;
  const date = (iso: string) => <span className="whitespace-nowrap">{fmtDate(iso)}</span>;
  const department = <T,>(subjects: (r: T) => number[]): Facet<T> => ({ key: "department", label: "Department", values: r => deptOf(subjects(r)), options: DEPARTMENTS });

  const incidents: Spec<GIncident> = {
    label: "All Incident Reports", noun: "incident reports", rows: s.incidents, id: r => r.id, kind: "incident",
    facets: [{ key: "status", label: "Status", values: r => [r.status], options: INCIDENT_STATUSES }, { key: "type", label: "Grievance Type", values: r => [r.grievanceType] }, department<GIncident>(r => subjectsOf("incident", r))],
    people: r => peopleOf("incident", r), date: r => r.date, open: r => recordSubPath("incident", r.id),
    search: r => `${r.id} ${name(r.reporterId)} ${name(r.offenderId)} ${r.grievanceType} ${r.status}`,
    columns: [
      { key: "id", label: "Report", sort: r => r.id, cell: r => refLink(r.id, recordSubPath("incident", r.id)), primary: true },
      { key: "reporter", label: "Reporter", sort: r => name(r.reporterId), cell: r => person(r.reporterId) },
      { key: "offender", label: "Offender", sort: r => name(r.offenderId), cell: r => person(r.offenderId) },
      { key: "type", label: "Grievance Type", sort: r => r.grievanceType, cell: r => r.grievanceType },
      { key: "date", label: "Date", sort: r => r.date, cell: r => date(r.date) },
      { key: "status", label: "Status", sort: r => r.status, cell: r => <StatusChip status={r.status} /> },
    ],
  };
  const queries: Spec<GQuery> = {
    label: "Query and Responses", noun: "queries", rows: s.queries, id: q => q.id, kind: "query",
    facets: [{ key: "status", label: "Status", values: q => [q.status], options: QUERY_STATUSES }, { key: "type", label: "Grievance Type", values: q => q.grievanceTypes }, department<GQuery>(q => subjectsOf("query", q))],
    people: q => peopleOf("query", q), date: q => q.date, open: q => recordSubPath("query", q.id),
    search: q => `${q.id} ${name(q.employeeId)} ${q.title} ${q.grievanceTypes.join(" ")} ${q.status}`,
    columns: [
      { key: "id", label: "Query", sort: q => q.id, cell: q => refLink(q.id, recordSubPath("query", q.id)), primary: true },
      { key: "employee", label: "Employee", sort: q => name(q.employeeId), cell: q => person(q.employeeId) },
      { key: "title", label: "Query Title", sort: q => q.title, cell: q => q.title },
      { key: "type", label: "Grievance Type", sort: q => q.grievanceTypes.join(", "), cell: q => q.grievanceTypes.join(", ") },
      { key: "deadline", label: "Response Due", sort: q => q.deadline, cell: q => date(q.deadline) },
      { key: "date", label: "Date", sort: q => q.date, cell: q => date(q.date) },
      { key: "status", label: "Status", sort: q => q.status, cell: q => <StatusChip status={q.status} /> },
    ],
  };
  const cases: Spec<GCase> = {
    label: "All Cases", noun: "cases", rows: s.cases, id: c => c.id, kind: "case",
    facets: [
      { key: "status", label: "Status", values: c => [c.status], options: CASE_STATUSES }, { key: "investigation", label: "Investigation", values: c => [c.active ? "Active" : "Inactive"], options: ["Active", "Inactive"] },
      { key: "type", label: "Grievance Type", values: c => [c.grievanceType] }, department<GCase>(c => subjectsOf("case", c)),
    ],
    people: c => peopleOf("case", c), date: c => c.date, open: c => recordSubPath("case", c.id), pushed: c => Boolean(c.pushed),
    search: c => `${c.number} ${name(c.reporterId)} ${c.offenderIds.map(name).join(" ")} ${name(c.investigatorId)} ${c.grievanceType} ${c.status}`,
    columns: [
      { key: "id", label: "Case Number", sort: c => c.number, cell: c => refLink(c.number, recordSubPath("case", c.id)), primary: true },
      { key: "reporter", label: "Reporter", sort: c => name(c.reporterId), cell: c => person(c.reporterId, c.fromQueryId ? `From query ${c.fromQueryId}` : "Not on record") },
      { key: "offender", label: "Offender", sort: c => c.offenderIds.map(name).join(", "), cell: c => <span className="grid gap-1.5">{c.offenderIds.map(o => <PersonCell key={o} employee={dir.get(o)} />)}</span> },
      { key: "investigator", label: "Investigator", sort: c => name(c.investigatorId), cell: c => person(c.investigatorId, "Not assigned") },
      { key: "type", label: "Grievance Type", sort: c => c.grievanceType, cell: c => c.grievanceType },
      { key: "date", label: "Date", sort: c => c.date, cell: c => date(c.date) },
      { key: "status", label: "Status", sort: c => c.status, cell: c => <span className="flex flex-wrap gap-1"><StatusChip status={c.status} /><StatusChip status={c.active ? "Active" : "Inactive"} />{c.pushed && <StatusChip status="Pushed" />}</span> },
    ],
  };
  const records: Spec<GRecord> = {
    label: "All Records", noun: "records", rows: s.records, id: r => r.id, kind: null,
    facets: [{ key: "type", label: "Grievance Type", values: r => [r.grievanceType] }, { key: "action", label: "Disciplinary Action", values: r => [r.action] }, { key: "compliance", label: "Compliance Measure", values: r => [r.compliance] }, department<GRecord>(r => [r.employeeId])],
    people: r => [r.employeeId], date: r => r.date, open: r => recordSubPath("case", r.caseId),
    search: r => `${name(r.employeeId)} ${r.grievanceType} ${r.action} ${r.compliance} ${r.caseNumber}`,
    columns: [
      { key: "employee", label: "Employee", sort: r => name(r.employeeId), cell: r => person(r.employeeId), primary: true },
      { key: "type", label: "Grievance Type", sort: r => r.grievanceType, cell: r => r.grievanceType },
      { key: "action", label: "Disciplinary Action", sort: r => r.action, cell: r => r.action },
      { key: "compliance", label: "Compliance Measure", sort: r => r.compliance, cell: r => r.compliance },
      { key: "case", label: "Case Number", sort: r => r.caseNumber, cell: r => (s.cases.some(c => c.id === r.caseId) ? refLink(r.caseNumber, recordSubPath("case", r.caseId)) : r.caseNumber) },
      { key: "date", label: "Date", sort: r => r.date, cell: r => date(r.date) },
    ],
  };
  return { incidents, queries, cases, records };
}

export function RecordList({ kind, onOpen }: { kind: ListKind; onOpen: (subPath: string) => void }) {
  const dir = useDirectory();
  const specs = useSpecs(dir, onOpen);
  // Each spec has its own row type; the list below only needs the shared shape.
  const spec = specs[kind] as unknown as Spec<{ id: string }>;
  return <ListBody key={kind} spec={spec} dir={dir} onOpen={onOpen} />;
}

function ListBody<T extends { id: string }>({ spec, dir, onOpen }: { spec: Spec<T>; dir: Directory; onOpen: (subPath: string) => void }) {
  const viewMode = useContext(ViewModeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const employeeId = employeeFromSearch(location.search);
  const focus = employeeId !== null ? dir.get(employeeId) : undefined;
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selection, setSelectionState] = useState<Selection>(() => {
    const params = new URLSearchParams(location.search);
    return Object.fromEntries(spec.facets.map(f => [f.key, params.getAll(f.key)]).filter(([, v]) => (v as string[]).length)) as Selection;
  });
  const setSelection = (next: Selection) => setSelectionState(Object.fromEntries(Object.entries(next).filter(([, v]) => v.length)));
  const [pushedOnly, setPushedOnly] = useState(() => Boolean(spec.pushed) && new URLSearchParams(location.search).get("pushed") === "1");
  const [sort, setSort] = useState<SortState<string>>({ key: "date", direction: "desc" });

  const base = useMemo(() => spec.rows.filter(r => (employeeId === null || spec.people(r).includes(employeeId)) && (!pushedOnly || spec.pushed?.(r))), [spec, employeeId, pushedOnly]);
  const groups: FacetGroup[] = useMemo(() => spec.facets.map(f => {
    const values = f.options ?? [...new Set(spec.rows.flatMap(f.values))].sort();
    return { key: f.key, label: f.label, options: values.map(v => ({ value: v, label: v, count: base.filter(r => f.values(r).includes(v)).length })) };
  }), [spec, base]);
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = base.filter(r => spec.facets.every(f => { const sel = selection[f.key] ?? []; return !sel.length || f.values(r).some(v => sel.includes(v)); }) && (!q || spec.search(r).toLowerCase().includes(q)));
    const value = spec.columns.find(c => c.key === sort.key)?.sort ?? spec.date;
    return [...filtered].sort((a, b) => (sort.direction === "asc" ? 1 : -1) * value(a).localeCompare(value(b)) || spec.id(a).localeCompare(spec.id(b)));
  }, [spec, base, selection, search, sort]);
  const count = Object.values(selection).reduce((n, v) => n + v.length, 0);
  const paged = usePaged(rows, 10, `${pushedOnly}|${search}|${JSON.stringify(selection)}|${employeeId}|${sort.key}|${sort.direction}`);
  const removeEmployee = () => { const next = new URLSearchParams(location.search); next.delete("employee"); const qs = next.toString(); navigate(`${location.pathname}${qs ? `?${qs}` : ""}`, { replace: true }); };
  const isMobile = viewMode === "mobile";
  const chips = Object.entries(selection).flatMap(([key, values]) => values.map(value => ({ key, value, label: `${spec.facets.find(f => f.key === key)?.label}: ${value}` })));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      {/* Toolbar (All Employees) */}
      <div className="flex flex-shrink-0 flex-wrap items-center gap-2 rounded-xl border border-border p-2" style={{ background: C.white }}>
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-border px-3 py-1.5" style={{ background: "var(--c-white)" }}>
          <Search size={13} style={{ color: C.tertiary400, flexShrink: 0 }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${spec.noun} by reference, name or grievance type…`} aria-label={`Search ${spec.noun}`}
            className="min-w-0 flex-1 bg-transparent text-[11px] outline-none" style={{ color: C.tertiary, fontFamily: "Poppins" }} />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={11} style={{ color: C.tertiary400 }} /></button>}
        </div>
        <Button type="button" variant="soft" size="sm" onClick={() => setFilterOpen(o => !o)} aria-expanded={filterOpen}>
          <Filter /> Filter{count ? ` (${count})` : ""} <ChevronDown className={filterOpen ? "rotate-180" : ""} />
        </Button>
        {employeeId !== null && (
          <Button type="button" variant="soft" size="sm" className="h-7 max-w-full px-2 text-[11px]" onClick={removeEmployee} aria-label={`Stop showing records for ${focus ? fullName(focus) : `employee ${employeeId}`}`}>
            <span className="truncate">Showing records for {focus ? fullName(focus) : `Employee #${employeeId}`}</span> <X className="size-3" />
          </Button>
        )}
        {pushedOnly && <Button type="button" variant="soft" size="sm" className="h-7 px-2 text-[11px]" onClick={() => setPushedOnly(false)} aria-label="Show all cases, not only those pushed to the employee record">Pushed to employee record <X className="size-3" /></Button>}
        {chips.map(chip => (
          <Button key={`${chip.key}-${chip.value}`} type="button" variant="soft" size="sm" className="h-6 max-w-48 px-2 text-[11px]" aria-label={`Remove filter ${chip.label}`}
            onClick={() => setSelection({ ...selection, [chip.key]: (selection[chip.key] ?? []).filter(v => v !== chip.value) })}>
            <span className="truncate">{chip.label}</span> ×
          </Button>
        ))}
        <div className="flex-1" />
        <span className="rounded-lg px-2.5 py-1 text-[11px] font-semibold" style={{ background: C.tertiary100, color: C.tertiary400 }} aria-live="polite">{rows.length.toLocaleString()} of {spec.rows.length.toLocaleString()} {spec.noun}</span>
      </div>
      {filterOpen && <ListFilterPanel groups={groups} selection={selection} onChange={setSelection} />}
      {filterOpen && <p className="-mt-1 text-[10px]" style={{ color: TEXT }}>Department is the department of the employee the record concerns ({spec.kind === "query" ? "the queried employee" : spec.kind === null ? "the employee on the record" : "the offender"}).</p>}

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-border px-4 py-12 text-center text-[12px]" style={{ background: "var(--c-white)", color: TEXT }}>
          {spec.rows.length === 0 ? `No ${spec.noun} yet.` : employeeId !== null && !count && !search.trim() ? `No ${spec.noun} involve ${focus ? fullName(focus) : "this employee"}.` : `No ${spec.noun} match your search or filters. Clear them to see more.`}
        </div>
      ) : isMobile ? (
        <div className="grid gap-2">
          <ul className="grid gap-2" aria-label={spec.label}>
            {paged.rows.map(r => (
              <li key={spec.id(r)} className="grid gap-2 rounded-xl border border-border p-3" style={{ background: "var(--c-white)" }}>
                <div className="flex flex-wrap items-center justify-between gap-2">{spec.columns.find(c => c.primary)!.cell(r)}{spec.columns.find(c => c.key === "status")?.cell(r)}</div>
                <dl className="grid gap-2">
                  {spec.columns.filter(c => !c.primary && c.key !== "status").map(c => (
                    <div key={c.key} className="grid grid-cols-[96px_minmax(0,1fr)] items-start gap-2">
                      <dt className="text-[10px] font-bold uppercase tracking-wide" style={{ color: TEXT }}>{c.label}</dt>
                      <dd className="min-w-0 text-[11px]" style={{ color: TEXT }}>{c.cell(r)}</dd>
                    </div>
                  ))}
                </dl>
                <Button type="button" variant="soft" size="sm" className="h-8 justify-self-start text-[11px]" onClick={() => onOpen(spec.open(r))}>{spec.kind === null ? "Open case" : "Open"} <ArrowRight /></Button>
              </li>
            ))}
          </ul>
          <div className="rounded-xl border border-border" style={{ background: "var(--c-white)" }}><Pager paged={paged as ReturnType<typeof usePaged<unknown>>} label={spec.noun} /></div>
        </div>
      ) : (
        <TableShell minWidth={960} label={spec.label} footer={<Pager paged={paged as ReturnType<typeof usePaged<unknown>>} label={spec.noun} />}>
          <thead>
            <tr className="border-b border-border" style={{ background: "var(--c-bg)" }}>
              {spec.columns.map(c => c.sort ? <SortTH key={c.key} label={c.label} sortKey={c.key} sort={sort} onSort={setSort} /> : <TH key={c.key}>{c.label}</TH>)}
              <TH align="right">Actions</TH>
            </tr>
          </thead>
          <tbody>
            {paged.rows.map(r => (
              <tr key={spec.id(r)} className="border-b border-border align-middle transition-colors last:border-b-0 hover:bg-muted/30">
                {spec.columns.map(c => <td key={c.key} className="px-3 py-2 text-[11px]" style={{ color: TEXT }}>{c.cell(r)}</td>)}
                <td className="px-3 py-2 text-right"><Button type="button" variant="ghost" size="sm" className="h-7 text-[11px]" onClick={() => onOpen(spec.open(r))}>{spec.kind === null ? "Open case" : "View"}</Button></td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}
