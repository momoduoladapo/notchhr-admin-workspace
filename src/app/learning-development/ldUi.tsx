// Learning & Development pieces shared by the test module and the Concept: metric cards, list toolbar and state,
// tables, ratings with their hover card, and the charts drawn in Figma. `concept` switches to the Employee Module
// look (white cards, brand colours, no gradients); behaviour is the same.
import { useEffect, useMemo, useRef, useState } from "react";
import { BriefcaseBusiness, ChevronLeft, ChevronRight, FileText, Search, Star } from "lucide-react";
import { Button } from "../components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../components/ui/hover-card";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { C, type ViewMode } from "../tokens";
import { EmptyState } from "../attendance/attendanceUi";
import { ACTIVITY_TOOLTIP, CALENDAR_DAYS, CALENDAR_MONTH, DATA_YEAR, EXPENDITURE_BARS, EXPENDITURE_TICKS, FILTER_DEPARTMENTS, GROUP_BARS, MONTHLY_ACTIVITY, TRAINING_TYPES, YEARS, type GroupBy, type Metric } from "./ldData";

export const TEXT = C.tertiary400;
export const PURPLE = "#440f7c";
export const PINK = "#d62196";
export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WHITE = "border-border bg-[var(--c-white)]";

// ─── Small pieces ─────────────────────────────────────────────────────────────
export function SimpleSelect({ value, onChange, options, label, placeholder, className = "w-36" }: { value: string; onChange: (value: string) => void; options: string[]; label: string; placeholder?: string; className?: string }) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger size="sm" className={`${className} ${WHITE} text-xs`} aria-label={label}><SelectValue placeholder={placeholder ?? label} /></SelectTrigger>
      <SelectContent>{options.map(option => <SelectItem key={option} value={option} className="text-xs">{option}</SelectItem>)}</SelectContent>
    </Select>
  );
}

/** Star rating; the hover card (drawn as "rating tooltip") shows the score breakdown and See All Feedback. */
const BREAKDOWN = [["5 Star", 69], ["4 Star", 8], ["3 Star", 6], ["2 Star", 8], ["1 Star", 9]] as const;
export function Stars({ value, label, onSeeAll }: { value: number | null; label: string; onSeeAll?: () => void }) {
  if (value === null) return <span style={{ color: TEXT }}>N/A</span>;
  const stars = <span className="inline-flex items-center gap-0.5" aria-hidden="true">{[1, 2, 3, 4, 5].map(i => <Star key={i} className="size-3" fill={i <= value ? "#f5b400" : "none"} stroke={i <= value ? "#f5b400" : "#9e9e9e"} />)}</span>;
  if (!onSeeAll) return <span role="img" aria-label={`${value} out of 5 stars`}>{stars}</span>;
  return (
    <HoverCard openDelay={150} closeDelay={150}>
      <HoverCardTrigger asChild>
        <button type="button" className={`rounded ${FOCUS}`} aria-label={`Rating for ${label}: ${value} out of 5. Show breakdown`}>{stars}</button>
      </HoverCardTrigger>
      <HoverCardContent className="w-60 font-['Poppins']" side="left">
        <p className="mb-2 text-[12px] font-semibold" style={{ color: TEXT }}>4.2 out of 5</p>
        <ul className="grid gap-1.5">
          {BREAKDOWN.map(([name, percent]) => (
            <li key={name} className="grid grid-cols-[3rem_minmax(0,1fr)_2rem] items-center gap-2 text-[11px]" style={{ color: TEXT }}>
              <span>{name}</span><span className="h-2 rounded-full bg-muted"><span className="block h-full rounded-full" style={{ width: `${percent}%`, background: "#f5b400" }} /></span><span className="text-right">{percent}%</span>
            </li>
          ))}
        </ul>
        <Button type="button" variant="link" size="sm" className="mt-1 h-7 px-0 text-[11px]" onClick={onSeeAll}>See All Feedback</Button>
      </HoverCardContent>
    </HoverCard>
  );
}

export function Invitees({ names, count }: { names?: string[]; count: number | null }) {
  if (!count) return <span style={{ color: TEXT }}>N/A</span>;
  const shown = (names ?? []).slice(0, 3);
  return (
    <span className="inline-flex items-center" aria-label={`${count} invitees`}>
      {shown.map(name => <span key={name} className="-ml-1 flex size-6 items-center justify-center rounded-full border-2 border-[var(--c-white)] text-[9px] font-semibold text-white first:ml-0" style={{ background: PURPLE }} aria-hidden="true">{name.split(" ").map(p => p[0]).join("").slice(0, 2)}</span>)}
      <span className="-ml-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[var(--c-white)] px-1 text-[9px] font-semibold first:ml-0" style={{ background: "#f8d3e9", color: PINK }} aria-hidden="true">+{Math.max(count - shown.length, 0)}</span>
    </span>
  );
}

// ─── Metrics ──────────────────────────────────────────────────────────────────
export type MetricFilter = { department: string; year: string };
export const DEFAULT_METRIC_FILTER: MetricFilter = { department: "All", year: DATA_YEAR };
/** The sample has whole-company 2023 figures only. */
export const metricsKnown = (f: MetricFilter) => f.year === DATA_YEAR && (f.department === "All" || !f.department);

export function MetricsCard({ title, metrics, lists = [], filter, setFilter, departmentFilter = false, concept = false, viewMode }: {
  title: string; metrics: Metric[]; lists?: Array<{ title: string; items: string[] }>; filter: MetricFilter; setFilter: (filter: MetricFilter) => void;
  departmentFilter?: boolean; concept?: boolean; viewMode: ViewMode;
}) {
  const known = metricsKnown(filter);
  const cols = viewMode === "desktop" ? Math.min(metrics.length, 6) : viewMode === "tablet" ? 3 : 2;
  return (
    <section className={`min-w-0 ${concept ? "rounded-xl border border-border bg-white p-4" : "rounded-2xl border border-border p-4"}`} style={concept ? undefined : { background: C.white }} aria-label={title}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>{title}</h2>
        <div className="flex flex-wrap gap-2">
          {departmentFilter && <SimpleSelect label="Department" value={filter.department} options={FILTER_DEPARTMENTS} onChange={department => setFilter({ ...filter, department })} className="w-36" />}
          <SimpleSelect label="Year" value={filter.year} options={YEARS} onChange={year => setFilter({ ...filter, year })} className="w-24" />
        </div>
      </div>
      <div className={`grid gap-4 ${lists.length && viewMode === "desktop" ? "grid-cols-[minmax(0,1fr)_auto]" : "grid-cols-1"}`}>
        <dl className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
          {metrics.map((metric, i) => (
            <div key={metric.label} className={`flex min-w-0 items-center gap-2 ${concept ? "rounded-lg border border-border p-3" : ""}`} data-metric={metric.label}>
              <span className="flex size-9 flex-shrink-0 items-center justify-center rounded-full" style={{ background: concept ? "rgba(68,15,124,0.08)" : i % 3 === 2 ? "#fde8e8" : "#efeefe" }} aria-hidden="true">
                {metric.value.startsWith("₦") ? <FileText className="size-4" style={{ color: concept ? PURPLE : "#ea5455" }} /> : <BriefcaseBusiness className="size-4" style={{ color: concept ? PURPLE : "#7367f0" }} />}
              </span>
              <div className="flex min-w-0 flex-col-reverse" style={{ color: TEXT }}>
                <dt className="truncate text-[10px]">{metric.label}</dt>
                <dd className={`truncate font-semibold ${concept ? "text-[16px]" : "text-[13px]"}`}>{known ? metric.value : "No data"}</dd>
              </div>
            </div>
          ))}
        </dl>
        {lists.length > 0 && (
          <div className={`flex flex-wrap gap-6 ${viewMode === "desktop" ? "" : "border-t border-border pt-3"}`}>
            {lists.map(list => (
              <div key={list.title} className="min-w-0 text-[10px]" style={{ color: TEXT }}>
                <h3 className="mb-1 border-b border-border pb-0.5 font-semibold underline-offset-2">{list.title}</h3>
                {known ? <ul className="grid gap-1">{list.items.map(item => <li key={item}>{item}</li>)}</ul> : <p>No data</p>}
              </div>
            ))}
          </div>
        )}
      </div>
      {!known && <p className="mt-3 text-[11px]" style={{ color: TEXT }}>The sample only has whole-company figures for {DATA_YEAR}.</p>}
    </section>
  );
}

// ─── List state and toolbar ───────────────────────────────────────────────────
export type ListConfig<T> = { search: (row: T) => string; type?: (row: T) => string | null; date?: (row: T) => string[] | null; cost?: (row: T) => number | null; department?: (row: T) => string | null };
type Applied = { search: string; type: string; date: string; department: string };
const NONE: Applied = { search: "", type: "", date: "", department: "" };
export function useLdList<T>(rows: T[], config: ListConfig<T>) {
  const [draft, setDraft] = useState<Applied>(NONE);
  const [applied, setApplied] = useState<Applied>(NONE);
  const [size, setSize] = useState(20);
  const [order, setOrder] = useState<"Recent" | "Oldest">("Recent");
  const [cost, setCost] = useState("");
  const filtered = useMemo(() => {
    const term = applied.search.trim().toLowerCase();
    let found = rows.filter(row => {
      if (term && !config.search(row).toLowerCase().includes(term)) return false;
      if (applied.type && config.type && config.type(row) !== applied.type) return false;
      if (applied.department && applied.department !== "All" && config.department && config.department(row) !== applied.department) return false;
      if (applied.date && config.date) { const range = config.date(row); if (!range || !range[0]) return false; const [from, to = from] = range; if (applied.date < from || applied.date > to) return false; }
      return true;
    });
    if (order === "Oldest") found = [...found].reverse();
    if (cost && config.cost) found = [...found].sort((a, b) => { const x = config.cost!(a), y = config.cost!(b); if (x === null) return 1; if (y === null) return -1; return cost === "Lowest first" ? x - y : y - x; });
    return found;
  }, [rows, applied, order, cost]); // eslint-disable-line react-hooks/exhaustive-deps
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(filtered.length / size));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * size;
  return {
    draft, setDraft, applied, apply: () => { setApplied(draft); setPage(1); }, reset: () => { setDraft(NONE); setApplied(NONE); setCost(""); setPage(1); }, size, setSize: (n: number) => { setSize(n); setPage(1); }, order, setOrder, cost, setCost,
    rows: filtered, pageRows: filtered.slice(offset, offset + size), page: safePage, setPage, totalPages, offset, total: filtered.length, config,
  };
}
export type LdList<T> = ReturnType<typeof useLdList<T>>;

export function ListToolbar<T>({ list, departments, viewMode }: { list: LdList<T>; departments?: string[]; viewMode: ViewMode }) {
  const mobile = viewMode === "mobile";
  return (
    <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={event => { event.preventDefault(); list.apply(); }} aria-label="Table filters">
      <SimpleSelect label="Rows per page" value={String(list.size)} options={["10", "20", "50"]} onChange={v => list.setSize(Number(v))} className="w-20" />
      <SimpleSelect label="Order" value={list.order} options={["Recent", "Oldest"]} onChange={v => list.setOrder(v as "Recent" | "Oldest")} className="w-28" />
      <div className={`relative ${mobile ? "w-full" : "min-w-44 flex-1"}`}>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: TEXT }} />
        <Input value={list.draft.search} onChange={e => list.setDraft({ ...list.draft, search: e.target.value })} placeholder="Search" aria-label="Search" className="h-8 pl-9 text-xs" />
      </div>
      {list.config.type && <SimpleSelect label="By Type" value={list.draft.type} options={TRAINING_TYPES} onChange={type => list.setDraft({ ...list.draft, type })} className="w-28" />}
      {departments && <SimpleSelect label="By Department" value={list.draft.department} options={departments} onChange={department => list.setDraft({ ...list.draft, department })} className="w-40" />}
      {list.config.date && <Input type="date" value={list.draft.date} onChange={e => list.setDraft({ ...list.draft, date: e.target.value })} aria-label="By Date" title="By Date" className="h-8 w-36 text-xs" />}
      {list.config.cost && <SimpleSelect label="By Cost" value={list.cost} options={["Lowest first", "Highest first"]} onChange={list.setCost} className="w-32" />}
      <Button type="submit" size="sm" variant="soft" className="h-8 text-xs">Filter</Button>
      {(list.applied.search || list.applied.type || list.applied.date || list.applied.department || list.cost) && (
        <Button type="button" size="sm" variant="ghost" className="h-8 text-xs" onClick={list.reset}>Clear</Button>
      )}
    </form>
  );
}

export function ListPager<T>({ list, label }: { list: LdList<T>; label: string }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px]" style={{ color: TEXT }}>
      <span>{list.total === 0 ? `Showing 0 ${label}` : `Showing ${list.offset + 1} - ${list.offset + list.pageRows.length} of ${list.total} ${label}`}</span>
      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="icon" className="size-7" aria-label="Previous page" disabled={list.page <= 1} onClick={() => list.setPage(list.page - 1)}><ChevronLeft className="size-4" /></Button>
        <span>{list.page} of {list.totalPages}</span>
        <Button type="button" variant="outline" size="icon" className="size-7" aria-label="Next page" disabled={list.page >= list.totalPages} onClick={() => list.setPage(list.page + 1)}><ChevronRight className="size-4" /></Button>
      </div>
    </div>
  );
}

/** A Figma table: header row, numbered rows and a chevron that opens the row. */
export type Column<T> = { label: string; cell: (row: T) => React.ReactNode; className?: string };
export function DataTable<T extends { id: string }>({ rows, columns, offset = 0, onOpen, openLabel, empty, minWidth = 760 }: {
  rows: T[]; columns: Array<Column<T>>; offset?: number; onOpen?: (row: T) => void; openLabel?: (row: T) => string; empty: string; minWidth?: number;
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table style={{ minWidth }}>
        <TableHeader><TableRow>
          <TableHead className="w-10 px-3 text-[11px]">#</TableHead>
          {columns.map(c => <TableHead key={c.label} className={`text-[11px] ${c.className ?? ""}`}>{c.label}</TableHead>)}
          {onOpen && <TableHead className="w-10"><span className="sr-only">Open</span></TableHead>}
        </TableRow></TableHeader>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={row.id} className={onOpen ? "cursor-pointer" : undefined} onClick={onOpen ? () => onOpen(row) : undefined}>
              <TableCell className="px-3 text-[11px]">{offset + i + 1}</TableCell>
              {columns.map(c => <TableCell key={c.label} className={`text-[11px] ${c.className ?? ""}`} style={{ color: TEXT }}>{c.cell(row)}</TableCell>)}
              {onOpen && <TableCell className="w-10 text-right"><button type="button" aria-label={openLabel?.(row) ?? "Open"} className={`rounded p-1 ${FOCUS}`} style={{ color: TEXT }} onClick={e => { e.stopPropagation(); onOpen(row); }}><ChevronRight className="size-4" /></button></TableCell>}
            </TableRow>
          ))}
          {rows.length === 0 && <TableRow><TableCell colSpan={columns.length + 2} className="p-0"><EmptyState message={empty} /></TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );
}

/** Underlined tabs (Trainings / Courses / Requests), as drawn. */
export function UnderlineTabs<T extends string>({ tabs, value, onChange, label }: { tabs: Array<{ id: T; label: string }>; value: T; onChange: (value: T) => void; label: string }) {
  return (
    <div className="mb-3 flex" role="tablist" aria-label={label}>
      {tabs.map(tab => {
        const selected = tab.id === value;
        return <button key={tab.id} type="button" role="tab" aria-selected={selected} className={`flex-1 border-b-2 px-2 pb-2 text-xs ${FOCUS}`} style={selected ? { borderColor: PINK, color: PINK, fontWeight: 600 } : { borderColor: "var(--c-border-solid)", color: TEXT }} onClick={() => onChange(tab.id)}>{tab.label}</button>;
      })}
    </div>
  );
}

// ─── Charts ───────────────────────────────────────────────────────────────────
/** Overview "Recent Activities": Total Trainings & Courses per month (values read from the drawing). */
export function ActivityChart({ concept = false }: { concept?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  // Draw at the real width so axis text stays at its true size.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(1000);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = 240, top = 10, bottom = 30, left = 40, right = 30, max = 600;
  const short = concept || W < 900;
  const x = (i: number) => left + (i * (W - left - right)) / 11;
  const y = (v: number) => top + (1 - v / max) * (H - top - bottom);
  const points = MONTHLY_ACTIVITY.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const color = concept ? PURPLE : "#440f7c";
  return (
    <div className="relative" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-full" role="img" aria-label="Total trainings and courses per month in 2023">
        {!concept && <defs><linearGradient id="ld-activity" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#440f7c" stopOpacity="0.85" /><stop offset="100%" stopColor="#440f7c" stopOpacity="0.05" /></linearGradient></defs>}
        {[0, 100, 200, 300, 400, 500, 600].map(t => <g key={t}><line x1={left} x2={W - right} y1={y(t)} y2={y(t)} stroke="var(--c-border-solid)" strokeWidth="1" /><text x={left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill={TEXT}>{t}</text></g>)}
        {!concept && <polygon points={`${x(0)},${y(0)} ${points} ${x(11)},${y(0)}`} fill="url(#ld-activity)" />}
        <polyline points={points} fill="none" stroke={color} strokeWidth="2" />
        {MONTHLY_ACTIVITY.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r={hover === i ? 7 : 5} fill={color} stroke="var(--c-white)" strokeWidth="2" />
            <rect x={x(i) - (W - left - right) / 22} y={top} width={(W - left - right) / 11} height={H - top - bottom} fill="transparent" tabIndex={0} aria-label={`${MONTHS[i]}: about ${v} trainings and courses`} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} className="outline-none" />
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill={TEXT}>{short ? MONTHS[i].slice(0, 3) : MONTHS[i]}</text>
          </g>
        ))}
      </svg>
      {hover !== null && (
        <div role="status" className="pointer-events-none absolute top-2 z-10 w-52 rounded-lg border border-border bg-[var(--c-white)] p-3 text-[11px] shadow-lg" style={{ left: `clamp(0px, calc(${(x(hover) / W) * 100}% - 100px), calc(100% - 208px))`, color: TEXT }}>
          <p className="mb-1 font-semibold">{MONTHS[hover]} 2023</p>
          <p>Total Trainings & Courses: about {MONTHLY_ACTIVITY[hover]}</p>
          {ACTIVITY_TOOLTIP.map(item => <p key={item.label}>{item.label}: {item.value}</p>)}
        </div>
      )}
    </div>
  );
}

/** "Filter Training by": invited and trained bars per department, cadre or branch. */
export function GroupBars({ groupBy, concept = false }: { groupBy: GroupBy; concept?: boolean }) {
  const rows = GROUP_BARS[groupBy];
  const max = Math.max(...rows.flatMap(r => [r.invited, r.trained]));
  return (
    <div>
      <div className="mb-2 flex gap-3 text-[10px]" style={{ color: TEXT }}>
        <span className="flex items-center gap-1"><span className="size-2.5 rounded-sm" style={{ background: PURPLE }} />Invited</span>
        <span className="flex items-center gap-1"><span className="size-2.5 rounded-sm" style={{ background: PINK }} />Trained</span>
      </div>
      <ul className="grid gap-3" aria-label={`Invited and trained by ${groupBy.toLowerCase()}`}>
        {rows.map(row => (
          <li key={row.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-2 text-[11px]" style={{ color: TEXT }}>
            <span className="truncate text-right">{row.label}</span>
            <span className="grid gap-0.5">
              {(["invited", "trained"] as const).map(key => (
                <span key={key} className="flex h-4 items-center rounded-sm px-1.5 text-[10px] text-white" style={{ width: `${Math.max((row[key] / max) * 100, 12)}%`, background: key === "invited" ? PURPLE : PINK, opacity: concept && key === "invited" ? 0.9 : 1 }} title={`${row.label}: ${row[key]} ${key}`}>{row[key]}</span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Trainings page calendar for February 2023: marks and hover cards as drawn. */
export function TrainingCalendar({ selected, onSelect }: { selected: number; onSelect: (day: number) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const first = new Date(CALENDAR_MONTH.year, CALENDAR_MONTH.month, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(CALENDAR_MONTH.year, CALENDAR_MONTH.month + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[11px]" style={{ color: TEXT }}>
        <span>Click a day to see data</span>
        <span className="flex items-center gap-3"><span className="flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: PINK }} />Trainings</span><span>Feb 2023</span></span>
      </div>
      <div className="grid grid-cols-7 overflow-hidden rounded-md border border-border text-center text-[11px]" role="grid" aria-label="February 2023">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(d => <div key={d} role="columnheader" className="bg-muted py-1.5 font-semibold" style={{ color: TEXT }}>{d}</div>)}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e${i}`} className="border-t border-border" />;
          const info = CALENDAR_DAYS[day];
          const isSelected = day === selected;
          return (
            <div key={day} className="relative border-t border-l border-border first:border-l-0">
              <button type="button" role="gridcell" aria-selected={isSelected} aria-label={`${day} February 2023${info ? `, ${info.marked} trainings marked` : ", no trainings"}`}
                className={`flex h-14 w-full flex-col items-center justify-between py-1.5 ${FOCUS} ${isSelected ? "bg-primary/10" : "hover:bg-muted/60"}`} style={{ color: TEXT, fontWeight: isSelected ? 700 : 400 }}
                onClick={() => onSelect(day)} onMouseEnter={() => setHover(day)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(day)} onBlur={() => setHover(null)}>
                <span>{day}</span>
                {info && <span className="flex items-center gap-0.5 text-[10px]"><span className="size-1.5 rounded-full" style={{ background: PINK }} />{info.marked}</span>}
              </button>
              {hover === day && info && (
                <div role="status" className={`pointer-events-none absolute top-full z-20 mt-1 w-40 rounded-md border border-border bg-[var(--c-white)] p-2 text-left text-[10px] shadow-lg ${i % 7 > 3 ? "right-0" : "left-0"}`} style={{ color: TEXT }}>
                  <p>Date: {String(day).padStart(2, "0")}/02/2023</p><p>Total Trainings: {info.trainings}</p><p>Total Invited: {info.invited}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Budget page "Expenditure Graph Report": bars on the drawn uneven scale (no values are written in the design). */
export function ExpenditureChart({ concept = false }: { concept?: boolean }) {
  const H = 200, step = H / (EXPENDITURE_TICKS.length - 1 + 0.4);
  return (
    <div className="flex gap-2" role="img" aria-label="Expenditure by training type: Online highest, then LMS, then Offline. Exact values are not in the design.">
      <div className="flex flex-col-reverse justify-between text-right text-[10px]" style={{ height: H, color: TEXT }}>{EXPENDITURE_TICKS.map(t => <span key={t}>{t}</span>)}</div>
      <div className="relative flex flex-1 items-end justify-around border-b border-border" style={{ height: H }}>
        {EXPENDITURE_TICKS.map((t, i) => <span key={t} className="absolute inset-x-0 border-t border-border" style={{ bottom: i * step }} aria-hidden="true" />)}
        {EXPENDITURE_BARS.map(bar => (
          <div key={bar.label} className="relative z-10 flex flex-col items-center">
            <span className="w-2.5 rounded-t" style={{ height: bar.level * step, background: concept ? PURPLE : "#440f7c" }} title={bar.label} />
            <span className="absolute -bottom-5 text-[10px]" style={{ color: TEXT }}>{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** View Budget "Expenditure Report": allocation against expenditure. */
export function AllocationBars({ allocation, expenditure }: { allocation: number; expenditure: number | null }) {
  const max = Math.max(allocation, expenditure ?? 0, 1);
  const bars = [{ label: "Allocation", value: allocation, color: PURPLE }, { label: "Expenditure", value: expenditure, color: PINK }];
  return (
    <div className="grid gap-3">
      {bars.map(bar => (
        <div key={bar.label} className="grid gap-1 text-[11px]" style={{ color: TEXT }}>
          <span className="flex justify-between"><span>{bar.label}</span><strong>{bar.value === null ? "N/A" : `₦${bar.value.toLocaleString("en-NG")}`}</strong></span>
          <span className="h-3 rounded-full bg-muted"><span className="block h-full rounded-full" style={{ width: `${bar.value === null ? 0 : (bar.value / max) * 100}%`, background: bar.color }} /></span>
        </div>
      ))}
    </div>
  );
}
