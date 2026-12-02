// One day drawn as a time band: scheduled shift (outline), worked sessions
// (solid), breaks (gaps), lateness, early departure, overtime and open sessions.
import { C, S } from "../../tokens";
import type { DayRecord } from "../data/types";
import { formatClock } from "../calc/format";
import { NOW_MINUTES } from "../calc/schedule";
import { TEXT } from "./kit";

export type Axis = { from: number; to: number };

/** An axis that fits every scheduled shift and session in the records, on whole hours. */
export function axisFor(records: DayRecord[]): Axis {
  let from = 7 * 60;
  let to = 19 * 60;
  for (const record of records) {
    if (record.scheduledStart !== null) { from = Math.min(from, record.scheduledStart); to = Math.max(to, record.scheduledEnd!); }
    for (const session of record.sessions) { from = Math.min(from, session.inAt); to = Math.max(to, session.outAt ?? session.inAt + 60); }
  }
  return { from: Math.floor(from / 60) * 60 - 60, to: Math.ceil(to / 60) * 60 + 60 };
}

export function AxisLabels({ axis }: { axis: Axis }) {
  const step = axis.to - axis.from > 16 * 60 ? 240 : 120;
  const ticks: number[] = [];
  for (let t = Math.ceil(axis.from / step) * step; t <= axis.to; t += step) ticks.push(t);
  return (
    <div className="relative h-4" aria-hidden="true">
      {ticks.map(t => { const pct = ((t - axis.from) / (axis.to - axis.from)) * 100; return <span key={t} className={`absolute ${pct < 4 ? "" : pct > 96 ? "-translate-x-full" : "-translate-x-1/2"} text-[12px] tabular-nums`} style={{ left: `${pct}%`, color: TEXT }}>{formatClock(t).replace(" (+1)", "⁺¹")}</span>; })}
    </div>
  );
}

export function DayTimeline({ record, axis, height = 22 }: { record: DayRecord; axis: Axis; height?: number }) {
  const span = axis.to - axis.from;
  const pos = (minutes: number) => `${Math.max(0, Math.min(100, ((minutes - axis.from) / span) * 100))}%`;
  const width = (from: number, to: number) => `${Math.max(0.4, ((Math.min(to, axis.to) - Math.max(from, axis.from)) / span) * 100)}%`;
  const now = record.isToday ? NOW_MINUTES : null;
  const parts: string[] = [];
  if (record.scheduledStart !== null) parts.push(`scheduled ${formatClock(record.scheduledStart)}–${formatClock(record.scheduledEnd)}`);
  record.sessions.forEach((session, i) => parts.push(`session ${i + 1} ${formatClock(session.inAt)}–${session.outAt === null ? "open" : formatClock(session.outAt)}`));
  return (
    <div className="relative w-full overflow-hidden rounded" style={{ height, background: "var(--c-tertiary50)" }} role="img" aria-label={`${record.date}: ${record.status}${parts.length ? `, ${parts.join(", ")}` : ""}`}>
      {record.scheduledStart !== null && record.scheduledEnd !== null && (
        <div className="absolute inset-y-0 rounded" style={{ left: pos(record.scheduledStart), width: width(record.scheduledStart, record.scheduledEnd), border: `1.5px dashed ${C.purple}`, background: "rgba(68, 15, 124, 0.06)" }} title={`Scheduled ${formatClock(record.scheduledStart)}–${formatClock(record.scheduledEnd)}`} />
      )}
      {record.flags.late && record.scheduledStart !== null && record.firstIn !== null && (
        <div className="absolute" style={{ left: pos(record.scheduledStart), width: width(record.scheduledStart, record.firstIn), top: 0, height: 4, background: S.warning }} title={`Late by ${record.lateMinutes} min`} />
      )}
      {record.flags.earlyDeparture && record.lastOut !== null && record.scheduledEnd !== null && (
        <div className="absolute" style={{ left: pos(record.lastOut), width: width(record.lastOut, record.scheduledEnd), bottom: 0, height: 4, background: S.error }} title={`Left ${record.earlyMinutes} min early`} />
      )}
      {record.sessions.map(session => {
        const open = session.outAt === null;
        const end = open ? (now ?? Math.max(session.inAt + 60, record.scheduledEnd ?? session.inAt + 60)) : session.outAt!;
        return (
          <div key={session.id} className="absolute rounded-sm" style={{
            left: pos(session.inAt), width: width(session.inAt, end), top: 5, bottom: 5,
            background: open ? "rgba(214, 33, 150, 0.18)" : session.simulatedCorrection ? C.magenta : C.purple, border: open ? `1.5px dashed ${C.magenta}` : undefined,
          }} title={`${formatClock(session.inAt)} – ${open ? (record.flags.missingClockOut ? "missing clock-out" : "still clocked in") : formatClock(session.outAt)}${session.simulatedCorrection ? " (corrected)" : ""}`} />
        );
      })}
      {record.overtimeMinutes > 0 && record.scheduledEnd !== null && record.lastOut !== null && record.lastOut > record.scheduledEnd && (
        <div className="absolute" style={{ left: pos(record.scheduledEnd), width: width(record.scheduledEnd, record.lastOut), bottom: 0, height: 4, background: S.success }} title={`Overtime ${record.overtimeMinutes} min`} />
      )}
      {now !== null && <div className="absolute inset-y-0 w-px" style={{ left: pos(now), background: S.error }} title={`${formatClock(NOW_MINUTES)} snapshot`} />}
    </div>
  );
}

export function TimelineLegend() {
  const item = (swatch: React.ReactNode, text: string) => <span className="inline-flex items-center gap-1.5">{swatch}{text}</span>;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]" style={{ color: TEXT }}>
      {item(<span className="inline-block h-3 w-5 rounded-sm" style={{ border: `1.5px dashed ${C.purple}`, background: "rgba(68,15,124,0.06)" }} />, "Scheduled shift")}
      {item(<span className="inline-block h-2.5 w-5 rounded-sm" style={{ background: C.purple }} />, "Worked session")}
      {item(<span className="inline-block h-2.5 w-5 rounded-sm" style={{ background: C.magenta }} />, "Corrected")}
      {item(<span className="inline-block h-2.5 w-5 rounded-sm" style={{ background: "rgba(214,33,150,0.18)", border: `1.5px dashed ${C.magenta}` }} />, "Open session")}
      {item(<span className="inline-block h-1 w-5" style={{ background: S.warning }} />, "Lateness (top)")}
      {item(<span className="inline-block h-1 w-5" style={{ background: S.error }} />, "Early departure (bottom)")}
      {item(<span className="inline-block h-1 w-5" style={{ background: S.success }} />, "Overtime (bottom)")}
      <span>Gaps between sessions are breaks.</span>
    </div>
  );
}
