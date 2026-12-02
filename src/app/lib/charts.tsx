import { useRef, useState } from "react";

// Dark informational tooltip surface (opt-in through tooltipTone="dark").
const DARK_TIP = { background: "#2D2640", color: "#FFFFFF", borderColor: "transparent", boxShadow: "0 8px 24px rgba(45, 38, 64, 0.28)" };
const DARK_TIP_MUTED = "rgba(255, 255, 255, 0.72)";

// Lightweight SVG chart components with no charting-library dependency.

// ─── Donut / Pie chart ─────────────────────────────────────────────────────

interface DonutSlice {
  value: number;
  color: string;
  name?: string;
}

interface DonutChartProps {
  data: DonutSlice[];
  size?: number;
  innerRadius?: number;
  outerRadius?: number;
  startAngle?: number; // degrees, 90 = top
  gap?: number;        // degrees gap between slices
  valueLabel?: string; // enables segment tooltips, e.g. "employees"
  textColor?: string; // tooltip text colour
  tooltipTone?: "light" | "dark"; // "dark": dark surface, white text, placed beside the data
}

export function DonutChart({
  data,
  size = 160,
  innerRadius,
  outerRadius,
  startAngle = 90,
  gap = 0,
  valueLabel,
  textColor = "var(--c-tertiary)",
  tooltipTone = "light",
}: DonutChartProps) {
  const [hover, setHover] = useState<{ index: number; x: number; y: number } | null>(null);
  const cx = size / 2;
  const cy = size / 2;
  const r  = outerRadius ?? size * 0.45;
  const ri = innerRadius  ?? r  * 0.6;
  const total = data.reduce((s, d) => s + d.value, 0) || 1;

  const toXY = (a: number, rad: number) => ({
    x: cx + Math.cos(a) * rad,
    y: cy + Math.sin(a) * rad,
  });

  const gapRad = (gap * Math.PI) / 180;
  let angle = -startAngle * (Math.PI / 180);
  const arcs: { d: string; color: string; slice: DonutSlice; mid: { x: number; y: number } }[] = [];

  for (const slice of data) {
    const sweep = (slice.value / total) * (2 * Math.PI) - gapRad;
    if (sweep <= 0) { angle += gapRad; continue; }
    const end   = angle + sweep;
    const large = sweep > Math.PI ? 1 : 0;
    const p1 = toXY(angle, r);
    const p2 = toXY(end,   r);
    const p3 = toXY(end,   ri);
    const p4 = toXY(angle, ri);
    arcs.push({
      color: slice.color,
      slice,
      mid: toXY(angle + sweep / 2, (r + ri) / 2),
      d: [
        `M ${p1.x} ${p1.y}`,
        `A ${r} ${r} 0 ${large} 1 ${p2.x} ${p2.y}`,
        `L ${p3.x} ${p3.y}`,
        `A ${ri} ${ri} 0 ${large} 0 ${p4.x} ${p4.y}`,
        "Z",
      ].join(" "),
    });
    angle = end + gapRad;
  }

  if (!valueLabel) {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
        {arcs.map((arc, i) => (
          <path key={i} d={arc.d} fill={arc.color} />
        ))}
      </svg>
    );
  }

  const hovered = hover ? arcs[hover.index] : undefined;
  const percentOf = (value: number) => ((value / total) * 100).toFixed(1);

  return (
    <div className="relative" style={{ width: size, height: size }} onMouseLeave={() => setHover(null)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
        {arcs.map((arc, i) => (
          <path
            key={i}
            d={arc.d}
            fill={arc.color}
            tabIndex={0}
            role="img"
            aria-label={`${arc.slice.name}: ${arc.slice.value.toLocaleString()} ${valueLabel}, ${percentOf(arc.slice.value)}% of total`}
            style={{ outline: "none", transition: "opacity 150ms", opacity: hovered && hover?.index !== i ? 0.45 : 1 }}
            onMouseMove={event => {
              const bounds = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
              if (bounds) setHover({ index: i, x: event.clientX - bounds.left, y: event.clientY - bounds.top });
            }}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover({ index: i, ...arc.mid })}
            onBlur={() => setHover(null)}
          />
        ))}
      </svg>
      {hover && hovered && (
        <div
          className="pointer-events-none absolute z-20 rounded-lg border border-border px-2.5 py-2 shadow-lg"
          style={{
            left: hover.x,
            top: hover.y,
            transform: tooltipTone === "dark"
              ? (hover.x >= size / 2 ? "translate(14px, -50%)" : "translate(calc(-100% - 14px), -50%)")
              : "translate(-30%, calc(-100% - 10px))",
            background: "var(--popover)",
            color: textColor,
            ...(tooltipTone === "dark" ? DARK_TIP : {}),
            fontFamily: "Poppins, sans-serif",
            whiteSpace: "nowrap",
          }}
        >
          <div className="flex items-center gap-1.5 text-[10px]" style={{ color: tooltipTone === "dark" ? DARK_TIP_MUTED : "var(--c-tertiary400)" }}>
            <span className="size-1.5 rounded-full" style={{ background: hovered.color }} />
            {hovered.slice.name}
          </div>
          <div className="mt-0.5 text-[12px] font-bold">{hovered.slice.value.toLocaleString()} {valueLabel}</div>
          <div className="text-[10px]" style={{ color: tooltipTone === "dark" ? DARK_TIP_MUTED : "var(--c-tertiary400)" }}>{percentOf(hovered.slice.value)}% of {total.toLocaleString()}</div>
        </div>
      )}
    </div>
  );
}

// ─── Area chart (single series) ────────────────────────────────────────────
// Fixed 300-unit internal coordinate space; SVG fills container via width="100%".

interface AreaPoint {
  [key: string]: string | number;
}

interface SimpleAreaChartProps {
  data: AreaPoint[];
  dataKey: string;
  xKey?: string;
  height?: number;
  stroke?: string;
  fill?: string;
  fillOpacity?: number;
  strokeWidth?: number;
  showGrid?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  showDots?: boolean;
  interactive?: boolean;
  tickColor?: string;
  gridColor?: string;
  valueLabel?: string; // unit shown after the hovered value
  textColor?: string; // tooltip text colour
  tooltipTone?: "light" | "dark"; // "dark": dark surface, white text, placed beside the data
}

const VW = 300; // virtual width — SVG viewBox unit

// Axis labels sit outside the stretched SVG so the type keeps its shape. The
// first and last labels are pulled inside the chart edges.
function AxisLabels({ labels, color, left = 0 }: { labels: string[]; color: string; left?: number }) {
  const step = Math.max(1, Math.ceil(labels.length / 7));
  const shown = labels.map((label, index) => ({ label, index })).filter(({ index }) => index % step === 0 && (index === 0 || labels.length - 1 - index >= step) || index === labels.length - 1);
  return (
    <div className="relative h-4" style={{ marginLeft: left }}>
      {shown.map(({ label, index }) => {
        const position = labels.length < 2 ? 50 : (index / (labels.length - 1)) * 100;
        const shift = labels.length < 2 ? -50 : index === 0 ? 0 : index === labels.length - 1 ? -100 : -50;
        return <span key={index} className="absolute top-0.5 whitespace-nowrap text-[10px] leading-none" style={{ left: `${position}%`, transform: `translateX(${shift}%)`, color, fontFamily: "Poppins, sans-serif" }}>{label}</span>;
      })}
    </div>
  );
}

// `floorY` stops the curve overshooting below the baseline, e.g. under zero.
function smoothPath(points: Array<{ x: number; y: number }>, floorY = Infinity) {
  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;

    const previous = points[index - 1];
    const beforePrevious = points[Math.max(0, index - 2)];
    const next = points[Math.min(points.length - 1, index + 1)];
    const control1X = previous.x + (point.x - beforePrevious.x) / 6;
    const control1Y = Math.min(floorY, previous.y + (point.y - beforePrevious.y) / 6);
    const control2X = point.x - (next.x - previous.x) / 6;
    const control2Y = Math.min(floorY, point.y - (next.y - previous.y) / 6);

    return `${path} C ${control1X.toFixed(1)} ${control1Y.toFixed(1)} ${control2X.toFixed(1)} ${control2Y.toFixed(1)} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
  }, "");
}

export function SimpleAreaChart({
  data,
  dataKey,
  xKey,
  height = 150,
  stroke    = "var(--c-purple)",
  fill      = "var(--c-purple)",
  fillOpacity = 0.12,
  strokeWidth = 2,
  showGrid  = false,
  showXAxis = false,
  showYAxis = false,
  showDots  = false,
  interactive = false,
  tickColor = "var(--c-tertiary300)",
  gridColor = "var(--c-border-solid)",
  valueLabel,
  textColor = "var(--c-tertiary)",
  tooltipTone = "light",
}: SimpleAreaChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const values = data.map(d => Number(d[dataKey]) || 0);
  const labels = xKey ? data.map(d => String(d[xKey])) : [];
  const minV   = Math.min(...values);
  const maxV   = Math.max(...values);
  const range  = maxV - minV || 1;

  const padT = 6;
  const padB = 4;
  const padL = 4;
  const axisGutter = showYAxis ? 30 : 0;
  const padR = 4;
  const H = showXAxis ? height - 16 : height;
  const chartW = VW  - padL - padR;
  const chartH = H   - padT - padB;

  const px = (i: number) => padL + (i / (data.length - 1 || 1)) * chartW;
  // A flat non-zero series sits mid-chart so it does not read as zero.
  const py = (v: number) => maxV === minV && maxV !== 0
    ? padT + chartH / 2
    : padT + chartH - ((v - minV) / range) * chartH;

  const pts  = data.map((d, i) => ({ x: px(i), y: py(Number(d[dataKey]) || 0) }));
  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + chartH).toFixed(1)} Z`;

  const yTicks = showYAxis ? [minV, Math.round((minV + maxV) / 2), maxV] : [];
  const hoverPosition = hoverIndex === null || data.length < 2
    ? 0
    : (hoverIndex / (data.length - 1)) * 100;
  const tooltipTransform = hoverPosition < 18
    ? "translateX(0)"
    : hoverPosition > 82
      ? "translateX(-100%)"
      : "translateX(-50%)";

  return (
    <div className="relative w-full min-w-0 overflow-hidden">
      <svg
        ref={svgRef}
        height={H}
        viewBox={`0 0 ${VW} ${H}`}
        preserveAspectRatio="none"
        style={{
          display: "block",
          width: `calc(100% - ${axisGutter}px)`,
          marginLeft: axisGutter,
          minWidth: 0,
          cursor: interactive ? "crosshair" : "default",
        }}
        onMouseMove={event => {
          if (!interactive || !svgRef.current || data.length === 0) return;
          const bounds = svgRef.current.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
          setHoverIndex(Math.round(ratio * (data.length - 1)));
        }}
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          <linearGradient id={`sag-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={fill} stopOpacity={fillOpacity * 2} />
            <stop offset="100%" stopColor={fill} stopOpacity={0} />
          </linearGradient>
        </defs>
        {showGrid && [0.25, 0.5, 0.75, 1].map(t => {
          const y = padT + chartH * (1 - t);
          return <line key={t} x1={padL} y1={y} x2={VW - padR} y2={y} stroke={gridColor} strokeWidth={0.5} strokeDasharray="4 3" />;
        })}
        <path d={area} fill={`url(#sag-${dataKey})`} />
        <path d={line} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {showDots && pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={2.5} fill={stroke} stroke="var(--c-white)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        ))}
        {hoverIndex !== null && (
          <>
            <line
              x1={px(hoverIndex)}
              y1={padT}
              x2={px(hoverIndex)}
              y2={padT + chartH}
              stroke="var(--c-tertiary300)"
              strokeWidth={0.75}
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx={pts[hoverIndex].x}
              cy={pts[hoverIndex].y}
              r={3.5}
              fill={stroke}
              stroke="var(--c-white)"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
      </svg>
      {showYAxis && yTicks.map((v, i) => (
        <span key={i} className="absolute left-0 text-[10px] leading-none" style={{ top: py(v), transform: "translateY(-50%)", color: tickColor, fontFamily: "Poppins, sans-serif" }}>{v}</span>
      ))}
      {showXAxis && <AxisLabels labels={labels} color={tickColor} left={axisGutter} />}
      {hoverIndex !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border border-border px-2.5 py-2 shadow-lg"
          style={{
            left: `${hoverPosition}%`,
            transform: tooltipTone === "dark" ? (hoverPosition > 55 ? "translateX(calc(-100% - 12px))" : "translateX(12px)") : tooltipTransform,
            background: "var(--popover)",
            color: textColor,
            ...(tooltipTone === "dark" ? DARK_TIP : {}),
            fontFamily: "Poppins, sans-serif",
            whiteSpace: "nowrap",
          }}
        >
          <div className="text-[10px]" style={{ color: tooltipTone === "dark" ? DARK_TIP_MUTED : "var(--c-tertiary400)" }}>
            {labels[hoverIndex] ?? `Point ${hoverIndex + 1}`}
          </div>
          <div className="mt-0.5 text-[12px] font-bold">{valueLabel ? `${Number(data[hoverIndex][dataKey]).toLocaleString()} ${valueLabel}` : data[hoverIndex][dataKey]}</div>
        </div>
      )}
    </div>
  );
}

// ─── Multi-series area chart ───────────────────────────────────────────────

interface MultiSeries {
  key: string;
  label?: string; // tooltip name; defaults to the key
  stroke: string;
  fill: string;
  fillOpacity?: number;
  strokeWidth?: number;
}

interface MultiAreaChartProps {
  data: AreaPoint[];
  series: MultiSeries[];
  xKey?: string;
  height?: number;
  showGrid?: boolean;
  showXAxis?: boolean;
  showDots?: boolean;
  tickColor?: string;
  gridColor?: string;
  textColor?: string; // tooltip text colour
  tooltipTone?: "light" | "dark"; // "dark": dark surface, white text, placed beside the data
}

export function MultiAreaChart({
  data,
  series,
  xKey,
  height    = 200,
  showGrid  = true,
  showXAxis = true,
  showDots = true,
  tickColor = "var(--c-tertiary300)",
  gridColor = "var(--c-border-solid)",
  textColor = "var(--c-tertiary)",
  tooltipTone = "light",
}: MultiAreaChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const labels    = xKey ? data.map(d => String(d[xKey])) : [];
  const allValues = series.flatMap(s => data.map(d => Number(d[s.key]) || 0));
  const minV      = Math.min(...allValues, 0);
  const maxV      = Math.max(...allValues, 1);
  const range     = maxV - minV || 1;

  const H = showXAxis ? height - 16 : height;
  const padT = 4;
  const padB = 4;
  const padL = 4;
  const padR = 4;
  const chartW = VW  - padL - padR;
  const chartH = H   - padT - padB;

  const px = (i: number) => padL + (i / (data.length - 1 || 1)) * chartW;
  const py = (v: number) => padT + chartH - ((v - minV) / range) * chartH;
  const seriesPoints = series.map(s => ({
    ...s,
    points: data.map((d, i) => ({ x: px(i), y: py(Number(d[s.key]) || 0) })),
  }));
  const hoverPosition = hoverIndex === null || data.length < 2
    ? 0
    : (hoverIndex / (data.length - 1)) * 100;
  const tooltipTransform = hoverPosition < 18
    ? "translateX(0)"
    : hoverPosition > 82
      ? "translateX(-100%)"
      : "translateX(-50%)";

  return (
    <div className="relative w-full min-w-0 overflow-hidden">
      <svg
        ref={svgRef}
        width="100%"
        height={H}
        viewBox={`0 0 ${VW} ${H}`}
        preserveAspectRatio="none"
        style={{ display: "block", width: "100%", maxWidth: "100%", minWidth: 0, cursor: "crosshair" }}
        onMouseMove={event => {
          if (!svgRef.current || data.length === 0) return;
          const bounds = svgRef.current.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
          setHoverIndex(Math.round(ratio * (data.length - 1)));
        }}
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          {series.map(s => (
            <linearGradient key={s.key} id={`mag-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor={s.fill} stopOpacity={(s.fillOpacity ?? 0.15) * 2} />
              <stop offset="100%" stopColor={s.fill} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        {showGrid && [0.25, 0.5, 0.75, 1].map(t => {
          const y = padT + chartH * (1 - t);
          return <line key={t} x1={padL} y1={y} x2={VW - padR} y2={y} stroke={gridColor} strokeWidth={0.5} strokeDasharray="4 3" />;
        })}
        {seriesPoints.map(s => {
          const line = smoothPath(s.points, padT + chartH);
          const area = `${line} L ${s.points[s.points.length - 1].x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${s.points[0].x.toFixed(1)} ${(padT + chartH).toFixed(1)} Z`;
          return (
            <g key={s.key}>
              <path d={area} fill={`url(#mag-${s.key})`} />
              <path d={line} fill="none" stroke={s.stroke} strokeWidth={s.strokeWidth ?? 1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              {showDots && s.points.map((point, index) => (
                <circle
                  key={index}
                  cx={point.x}
                  cy={point.y}
                  r={2}
                  fill={s.stroke}
                  stroke="var(--c-white)"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          );
        })}
        {hoverIndex !== null && (
          <>
            <line
              x1={px(hoverIndex)}
              y1={padT}
              x2={px(hoverIndex)}
              y2={padT + chartH}
              stroke="var(--c-tertiary300)"
              strokeWidth={0.75}
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
            {seriesPoints.map(s => (
              <circle
                key={s.key}
                cx={s.points[hoverIndex].x}
                cy={s.points[hoverIndex].y}
                r={3.5}
                fill={s.stroke}
                stroke="var(--c-white)"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </>
        )}
      </svg>
      {showXAxis && <AxisLabels labels={labels} color={tickColor} />}
      {hoverIndex !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border border-border px-2.5 py-2 shadow-lg"
          style={{
            left: `${hoverPosition}%`,
            transform: tooltipTone === "dark" ? (hoverPosition > 55 ? "translateX(calc(-100% - 12px))" : "translateX(12px)") : tooltipTransform,
            background: "var(--popover)",
            color: textColor,
            ...(tooltipTone === "dark" ? DARK_TIP : {}),
            fontFamily: "Poppins, sans-serif",
            whiteSpace: "nowrap",
          }}
        >
          <div className="mb-1 text-[10px]" style={{ color: tooltipTone === "dark" ? DARK_TIP_MUTED : "var(--c-tertiary400)" }}>
            {labels[hoverIndex] ?? `Point ${hoverIndex + 1}`}
          </div>
          {series.map(s => (
            <div key={s.key} className="flex items-center justify-between gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 capitalize">
                <span className="size-1.5 rounded-full" style={{ background: s.stroke }} />
                {s.label ?? s.key}
              </span>
              <strong>{data[hoverIndex][s.key]}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
