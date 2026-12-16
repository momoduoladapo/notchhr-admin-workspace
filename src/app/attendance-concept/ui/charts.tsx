// Charts in the Employee Overview's visual language: lead-colour area line, donut with a
// compact legend, and distribution bars. Every interactive mark opens the records behind it.
import { useLayoutEffect, useRef, useState } from "react";
import { HoverTip } from "../../components/InfoTip";
import { DonutChart } from "../../lib/charts";
import { C } from "../../tokens";
import { formatShortDate } from "../calc/format";
import { EmptyNote, TEXT, TIP } from "./kit";

const LEAD = "var(--ov-lead)";

/**
 * Rate over dates, drawn like the Overview's SimpleAreaChart. Null values (no expected days) break the line; `light`
 * points are drawn paler. The chart is drawn at its container's real width, so its labels keep their size on phones
 * and fewer dates are labelled instead.
 */
export function LineChart({ points, onSelect, label, formatValue, height = 220, min: minValue, max: maxValue }: {
  points: Array<{ date: string; value: number | null; note?: string; light?: boolean }>;
  onSelect?: (date: string) => void;
  label: string;
  formatValue: (value: number) => string;
  height?: number;
  min?: number;
  max?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => { if (element.clientWidth > 0) setWidth(element.clientWidth); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const values = points.map(point => point.value).filter((value): value is number => value !== null);
  if (!values.length) return <div ref={box}><EmptyNote>No expected working days in this selection.</EmptyNote></div>;
  const W = width, H = height, left = 40, right = 10, top = 10, bottom = 24;
  const lo = minValue ?? Math.floor(Math.min(...values) - 1);
  const hi = maxValue ?? Math.ceil(Math.max(...values) + 0.5);
  const x = (i: number) => left + (points.length === 1 ? (W - left - right) / 2 : (i / (points.length - 1)) * (W - left - right));
  const y = (value: number) => top + (1 - (value - lo) / (hi - lo || 1)) * (H - top - bottom);
  const ticks = [lo, (lo + hi) / 2, hi];
  const segments: Array<Array<[number, number]>> = [];
  let current: Array<[number, number]> = [];
  points.forEach((point, i) => {
    if (point.value === null) { if (current.length) segments.push(current); current = []; return; }
    current.push([x(i), y(point.value)]);
  });
  if (current.length) segments.push(current);
  // Dates every 58px or more, and none so close to the last one that they would touch.
  const step = (W - left - right) / Math.max(1, points.length - 1);
  const labelEvery = Math.max(1, Math.ceil(points.length / 6), Math.ceil(58 / step));
  const labelled = (i: number) => i === points.length - 1 || (i % labelEvery === 0 && (points.length - 1 - i) * step >= 58);
  return (
    <div ref={box} className="w-full min-w-0 overflow-hidden">
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block" role="img" aria-label={label}>
      {ticks.map(tick => (
        <g key={tick}>
          <line x1={left} x2={W - right} y1={y(tick)} y2={y(tick)} stroke="var(--c-border-solid)" strokeWidth="1" />
          <text x={left - 6} y={y(tick) + 3} textAnchor="end" fontSize="11" fill={TEXT} fontFamily="Poppins, sans-serif">{formatValue(tick)}</text>
        </g>
      ))}
      {segments.map((segment, i) => {
        const line = segment.map(([px, py], j) => `${j ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
        const area = `${line} L ${segment[segment.length - 1][0].toFixed(1)} ${H - bottom} L ${segment[0][0].toFixed(1)} ${H - bottom} Z`;
        return <g key={i}><path d={area} fill={LEAD} fillOpacity={0.06} stroke="none" /><path d={line} fill="none" stroke={LEAD} strokeWidth="1.25" /></g>;
      })}
      {points.map((point, i) => point.value === null ? null : (
        <g key={point.date} role={onSelect ? "button" : undefined} tabIndex={onSelect ? 0 : undefined} style={{ cursor: onSelect ? "pointer" : undefined }}
          onClick={() => onSelect?.(point.date)} onKeyDown={event => { if (event.key === "Enter") onSelect?.(point.date); }}
          aria-label={`${formatShortDate(point.date)}: ${formatValue(point.value)}${point.note ? `, ${point.note}` : ""}`}>
          <circle cx={x(i)} cy={y(point.value)} r="10" fill="transparent" />
          <circle cx={x(i)} cy={y(point.value)} r={point.light ? 3 : 2} fill={LEAD} fillOpacity={point.light ? 0.4 : 1} />
          <title>{`${formatShortDate(point.date)}: ${formatValue(point.value)}${point.note ? ` · ${point.note}` : ""}`}</title>
        </g>
      ))}
      {points.map((point, i) => labelled(i) ? (
        <text key={`l-${point.date}`} x={x(i)} y={H - 6} textAnchor={i === points.length - 1 && points.length > 1 ? "end" : i === 0 ? "start" : "middle"} fontSize="11" fill={TEXT} fontFamily="Poppins, sans-serif">{formatShortDate(point.date)}</text>
      ) : null)}
    </svg>
    </div>
  );
}

/** Brand-purple tint for a 0–100 attendance rate. */
export function rateTint(rate: number | null) {
  if (rate === null) return { background: "var(--c-tertiary50)", color: TEXT };
  const alpha = rate >= 99 ? 0.85 : rate >= 97 ? 0.62 : rate >= 95 ? 0.4 : rate >= 90 ? 0.22 : 0.1;
  return { background: `rgba(68, 15, 124, ${alpha})`, color: alpha >= 0.4 ? "#fff" : C.tertiary800 };
}

export function Heatmap({ rows, dates, onSelect, label }: {
  rows: Array<{ label: string; cells: Array<{ date: string; rate: number | null; expected: number }> }>;
  dates: string[];
  onSelect?: (rowLabel: string, date: string) => void;
  label: string;
}) {
  if (!dates.length) return <EmptyNote>No working days in this selection.</EmptyNote>;
  return (
    <div className="overflow-x-auto" role="table" aria-label={label}>
      <div className="grid min-w-max gap-1" style={{ gridTemplateColumns: `minmax(120px, 160px) repeat(${dates.length}, 34px)` }}>
        <div role="columnheader" />
        {dates.map(date => <div key={date} role="columnheader" className="whitespace-pre-line text-center text-[12px] leading-tight" style={{ color: TEXT }}>{formatShortDate(date).replace(" ", "\n")}</div>)}
        {rows.map(row => (
          <div key={row.label} role="row" className="contents">
            <div role="rowheader" className="truncate pr-2 text-[12px] font-medium leading-[30px]" style={{ color: TEXT }} title={row.label}>{row.label}</div>
            {row.cells.map(cell => (
              <button key={cell.date} type="button" role="cell" disabled={cell.rate === null} onClick={() => onSelect?.(row.label, cell.date)}
                className="flex h-[30px] items-center justify-center rounded text-[12px] font-semibold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
                style={rateTint(cell.rate)} title={`${row.label}, ${formatShortDate(cell.date)}: ${cell.rate === null ? "no expected days" : `${cell.rate.toFixed(1)}% of ${cell.expected} expected`}`}
                aria-label={`${row.label}, ${formatShortDate(cell.date)}: ${cell.rate === null ? "no expected days" : `${cell.rate.toFixed(1)} percent attendance`}`}>
                {cell.rate === null ? "–" : Math.round(cell.rate)}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]" style={{ color: TEXT }}>
        <span>Attendance rate:</span>
        {[["< 90%", 85], ["90–95%", 92], ["95–97%", 96], ["97–99%", 98], ["≥ 99%", 99.5]].map(([text, rate]) => (
          <span key={text as string} className="inline-flex items-center gap-1"><span className="inline-block size-3 rounded-sm" style={{ background: rateTint(rate as number).background }} />{text}</span>
        ))}
        <span className="inline-flex items-center gap-1"><span className="inline-flex size-3 items-center justify-center rounded-sm text-[12px]" style={rateTint(null)}>–</span>no expected days</span>
      </div>
    </div>
  );
}

/** Parts of a whole as the Overview's donut with a compact, clickable legend. */
export function StackedBar({ parts, onSelect, label, total: totalOverride }: {
  parts: Array<{ key: string; label: string; value: number; color: string; code: string }>;
  onSelect?: (key: string) => void;
  label: string;
  total?: number;
}) {
  const total = totalOverride ?? parts.reduce((sum, part) => sum + part.value, 0);
  if (!total) return <EmptyNote>No records in this selection.</EmptyNote>;
  const share = (value: number) => ((value / total) * 100).toFixed(1);
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={label}>
      <div className="-ml-2 flex-shrink-0">
        <DonutChart textColor={C.tertiary400} tooltipTone="dark" data={parts.filter(part => part.value > 0).map(part => ({ name: part.label, value: part.value, color: part.color }))} size={170} innerRadius={50} outerRadius={76} startAngle={90} gap={2} valueLabel="employee-days" />
      </div>
      <div className="grid min-w-0 flex-1 gap-0.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
        {parts.map(part => (
          <HoverTip key={part.key} className={TIP} side="right" content={<><strong className="block">{part.label}</strong>{part.value.toLocaleString()} employee-days · {share(part.value)}% of {total.toLocaleString()}</>}>
            <button type="button" disabled={!onSelect} onClick={() => onSelect?.(part.key)} className="flex h-9 min-w-0 items-center gap-1.5 rounded-md px-1 text-left text-[12px] hover:bg-muted disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: TEXT }}>
              <span className="size-2 flex-shrink-0 rounded-full" style={{ background: part.color }} aria-hidden="true" />
              <span className="min-w-0 leading-tight"><span className="block truncate">{part.code ? `${part.code} · ` : ""}{part.label}</span><strong>{part.value.toLocaleString()} · {share(part.value)}%</strong></span>
            </button>
          </HoverTip>
        ))}
      </div>
    </div>
  );
}

/** Comparison rows drawn like the Overview's DistributionBars. */
/** `columns` 2 lays the rows out in two columns when there is room. */
export function HBars({ items, onSelect, label, color, columns = 1 }: {
  items: Array<{ key: string; label: string; value: number; display: string; sub?: string }>;
  onSelect?: (key: string) => void;
  label: string;
  color?: string;
  columns?: 1 | 2;
}) {
  const max = Math.max(...items.map(item => item.value), 0);
  if (!items.length || max === 0) return <EmptyNote>Nothing to compare in this selection.</EmptyNote>;
  const barColor = color === C.magenta ? "var(--ov-second)" : undefined;
  return (
    <div className={columns === 2 ? "@container" : undefined}>
    <div className={`grid gap-2 ${columns === 2 ? "@[36rem]:grid-cols-2 @[36rem]:gap-x-8" : ""}`} role="list" aria-label={label}>
      {items.map(item => (
        <HoverTip key={item.key} className={TIP} side="right" content={<><strong className="block">{item.label}</strong>{item.display}{item.sub ? ` · ${item.sub}` : ""}</>}>
          <button type="button" role="listitem" disabled={!onSelect} onClick={() => onSelect?.(item.key)} className="block w-full rounded-md text-left hover:bg-muted/50 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: TEXT }}>
            <span className="mb-1 flex items-center justify-between gap-3 text-[12px]"><span className="truncate font-medium">{item.label}</span><strong className="whitespace-nowrap">{item.display}{item.sub && <span className="ml-1 font-normal">· {item.sub}</span>}</strong></span>
            <span className="block h-1.5 overflow-hidden rounded-full bg-muted"><span className={`block h-full rounded-full ${barColor ? "" : "bg-primary"}`} style={{ width: `${(item.value / max) * 100}%`, background: barColor }} /></span>
          </button>
        </HoverTip>
      ))}
    </div>
    </div>
  );
}

/** Vertical columns with the value above each column. */
export function Columns({ items, onSelect, label, color, height = 150 }: {
  items: Array<{ key: string; label: string; value: number; display: string }>;
  onSelect?: (key: string) => void;
  label: string;
  color?: string;
  height?: number;
}) {
  const max = Math.max(...items.map(item => item.value), 0);
  if (!items.length || max === 0) return <EmptyNote>No records in this selection.</EmptyNote>;
  return (
    <div className="flex items-end gap-2" style={{ height }} role="list" aria-label={label}>
      {items.map(item => (
        <button key={item.key} type="button" role="listitem" disabled={!onSelect} onClick={() => onSelect?.(item.key)}
          className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1 rounded-md px-0.5 hover:bg-muted/40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`${item.label}: ${item.display}`}>
          <span className="text-[12px] font-semibold tabular-nums" style={{ color: TEXT }}>{item.display}</span>
          <span className="w-full max-w-10 rounded-t" style={{ height: `${Math.max(2, (item.value / max) * (height - 44))}px`, background: color ?? LEAD }} />
          <span className="w-full truncate text-center text-[12px]" style={{ color: TEXT }}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
