// eNPS pieces shared by the module and the Concept: filters, survey list state, score bars and the ENPS Over Time chart.
import { useMemo, useState } from "react";
import { Funnel } from "lucide-react";
import { C } from "../tokens";
import { MONTHS } from "../volunteering/volunteeringData";
import { DISTRIBUTION, KIND_VALUES, RESPONDENT_KINDS, TREND, YEARS, type EnpsFilters, type Survey } from "./enpsData";
import { PINK, Pick } from "./questions";

const TEXT = C.tertiary400;
export type FilterProps = { filters: EnpsFilters; setFilters: (filters: EnpsFilters) => void };
const WHITE = "[&_button[role=combobox]]:border-border [&_button[role=combobox]]:bg-[var(--c-white)]";
const monthOptions = MONTHS.map((label, i) => ({ value: String(i + 1).padStart(2, "0"), label }));

export function PeriodSelects({ filters, setFilters }: FilterProps) {
  return (
    <>
      <Pick label="Month" placeholder="Month" className={`w-32 ${WHITE}`} value={filters.month} options={monthOptions} onChange={month => setFilters({ ...filters, month })} />
      <Pick label="Year" placeholder="Year" className={`w-28 ${WHITE}`} value={filters.year} options={YEARS} onChange={year => setFilters({ ...filters, year })} />
    </>
  );
}
export const AdvancedFiltersLink = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="flex items-center gap-1.5 rounded px-1 text-xs font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: PINK }} onClick={onClick}><Funnel className="size-4" /> Advanced Filters</button>
);
/** Figma's filtered row: Branch, Department, Job Role, Cadre, Month and Year. */
export function FilterRow({ filters, setFilters }: FilterProps) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
      {RESPONDENT_KINDS.map(kind => <Pick key={kind} label={kind} placeholder={kind} className={`w-44 ${WHITE}`} value={filters[kind]} options={KIND_VALUES[kind]} onChange={value => setFilters({ ...filters, [kind]: value })} />)}
      <PeriodSelects filters={filters} setFilters={setFilters} />
    </div>
  );
}

/** All Surveys toolbar: rows per page, order, Search and By Date; Filter applies the last two. */
const NO_SEARCH = { search: "", date: "" };
export function useSurveyList(surveys: Survey[]) {
  const [draft, setDraft] = useState(NO_SEARCH);
  const [applied, setApplied] = useState(NO_SEARCH);
  const [size, setSize] = useState(20);
  const [order, setOrder] = useState<"Recent" | "Oldest">("Recent");
  const rows = useMemo(() => {
    const term = applied.search.trim().toLowerCase();
    const found = surveys.filter(s => s.title.toLowerCase().includes(term) && (!applied.date || s.date === applied.date));
    return order === "Recent" ? found : [...found].reverse();
  }, [surveys, applied, order]);
  return { draft, setDraft, apply: () => setApplied(draft), size, setSize, order, setOrder, rows, resetKey: JSON.stringify([applied, size, order, surveys.length]) };
}

export function DistributionBars({ empty }: { empty: boolean }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1.5 text-[11px] font-semibold" style={{ color: TEXT }}>
      <span /><span className="flex justify-between text-[10px]"><span>0%</span><span>100%</span></span>
      {DISTRIBUTION.map(row => (
        <div key={row.key} className="contents">
          <span className="text-right">{row.label}</span>
          <span className="h-5 rounded-sm bg-muted" title={empty ? undefined : `${row.label}: ${row.percent}%`}>
            {empty ? <span className="flex h-full items-center px-2 text-[10px] font-normal">No data</span>
              : <span className="flex h-full items-center justify-center rounded-sm" style={{ width: `${Math.max(row.percent, 9)}%`, background: row.color, color: row.ink }}>{row.percent}%</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── ENPS Over Time ───────────────────────────────────────────────────────────
const LEVELS = ["Poor", "Average", "Good", "Excellent"];
const TOP = 3.5, W = 1100, H = 220;
const short = MONTHS.map(m => m.slice(0, 3));
const at = (value: number) => H - (value / TOP) * H;
/** A smooth line through the points that never overshoots them. */
function curve(points: Array<[number, number]>) {
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
  const tangent = points.map((_, i) => (i === 0 ? slope[0] : i === points.length - 1 ? slope[i - 1] : slope[i - 1] * slope[i] <= 0 ? 0 : (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i])));
  return points.slice(1).reduce((path, p, i) => { const q = points[i], third = (p[0] - q[0]) / 3; return `${path}C${q[0] + third} ${q[1] + tangent[i] * third} ${p[0] - third} ${p[1] - tangent[i + 1] * third} ${p[0]} ${p[1]}`; }, `M${points[0][0]} ${points[0][1]}`);
}
export function TrendChart({ year, flat, empty }: { year: number; flat?: boolean; empty?: boolean }) {
  const data = empty ? undefined : TREND[year];
  const points = data?.map((value, i): [number, number] => [(i / 11) * W, at(value)]);
  const line = points && curve(points);
  const rating = (value: number) => LEVELS[Math.min(3, Math.round(value))];
  return (
    <div className="flex gap-2">
      <span className="hidden w-4 flex-shrink-0 items-center justify-center sm:flex"><span className="-rotate-90 whitespace-nowrap text-[10px] font-semibold" style={{ color: TEXT }}>ENPS SCORES</span></span>
      <div className="relative h-56 w-14 flex-shrink-0 text-right text-[10px]" style={{ color: TEXT }} aria-hidden="true">{LEVELS.map((level, i) => <span key={level} className="absolute right-0 -translate-y-1/2" style={{ top: `${(at(i) / H) * 100}%` }}>{level}</span>)}</div>
      <div className="min-w-0 flex-1">
        <div className="relative h-56" role="img" aria-label={data ? `ENPS Over Time, ${year}. ${data.map((v, i) => `${short[i]}: ${rating(v)}`).join(", ")}` : `ENPS Over Time, ${year}. No data`}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            {!flat && <defs><linearGradient id="enps-trend" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stopColor={PINK} /><stop offset="1" stopColor={PINK} stopOpacity="0.12" /></linearGradient></defs>}
            {LEVELS.map((level, i) => <line key={level} x1="0" x2={W} y1={at(i)} y2={at(i)} stroke="var(--c-border-solid)" vectorEffect="non-scaling-stroke" />)}
            {line && points && <path d={`${line}L${points[points.length - 1][0]} ${H}L0 ${H}Z`} fill={flat ? PINK : "url(#enps-trend)"} fillOpacity={flat ? 0.14 : 1} />}
            {line && flat && <path d={line} fill="none" stroke={PINK} strokeWidth="2" vectorEffect="non-scaling-stroke" />}
          </svg>
          {points && data && points.map(([x, y], i) => (
            <span key={i} className="group absolute inset-y-0 w-[8%] -translate-x-1/2" style={{ left: `${(x / W) * 100}%` }}>
              <span className="pointer-events-none absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white opacity-0 group-hover:opacity-100" style={{ top: `${(y / H) * 100}%`, background: PINK }} />
              <span className="pointer-events-none absolute left-1/2 top-1 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-[#1e192e] px-2 py-1 text-[10px] text-white opacity-0 group-hover:opacity-100">{short[i]}: {rating(data[i])}</span>
            </span>
          ))}
          {!data && <p className="absolute inset-0 flex items-center justify-center text-xs" style={{ color: TEXT }}>No data</p>}
        </div>
        <div className="mt-2 flex justify-between text-[10px]" style={{ color: TEXT }} aria-hidden="true">{short.map((m, i) => <span key={m} className={i % 2 ? "hidden sm:inline" : ""}>{m}</span>)}</div>
      </div>
    </div>
  );
}
