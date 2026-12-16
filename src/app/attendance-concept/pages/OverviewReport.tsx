// Part of the Attendance Overview's analytics: Attendance Trend (60%) and Attendance by Weekday (40%), two cards of their
// own, side by side on desktop and stacked on tablets and phones. The other restored cards were removed at the user's request (10 Dec 2026). Labels and
// calculations are the earlier report's, unchanged (calc/metrics.ts summarise): the selected month's completed days.
import { useMemo } from "react";
import type { DayRecord } from "../data/types";
import { formatPercent, formatShortDate } from "../calc/format";
import { groupRecords, summarise } from "../calc/metrics";
import { datesBetween, weekday } from "../calc/schedule";
import { CardTip } from "../../components/CardTip";
import { Columns, LineChart } from "../ui/charts";
import { Card, SectionHeader, TEXT } from "../ui/kit";

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Empty({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center gap-1 text-center">
      <p className="text-[13px] font-semibold" style={{ color: TEXT }}>{title} <CardTip label={title}>There is nothing to show for this time or these people yet. Pick another month or other people in the filters at the top.</CardTip></p>
      <p className="max-w-md text-[12px]" style={{ color: TEXT }}>{children}</p>
    </div>
  );
}

/**
 * `from`–`to` are the selected month's completed days; `records` are those days' records for the people in the
 * global filters. `monthLabel` names the month for the empty state.
 */
export function OverviewReport({ from, to, records, monthLabel }: { from: string; to: string; records: DayRecord[]; monthLabel: string }) {
  const hasDays = from <= to;
  const rangeText = hasDays ? `${formatShortDate(from)} – ${formatShortDate(to)}` : monthLabel;

  const byDate = useMemo(() => groupRecords(records, record => record.date), [records]);
  const daily = useMemo(() => (hasDays ? datesBetween(from, to) : []).map(date => ({ date, summary: summarise(byDate.get(date) ?? []) })), [byDate, from, to, hasDays]);
  // A working day is one when at least as many of these people had a shift (or leave from one) as had a rest day. So
  // weekends worked by a few rota staff are not working days, but they are when the selected people work weekends.
  const isWorkingDay = (date: string) => {
    let scheduled = 0, resting = 0;
    for (const record of byDate.get(date) ?? []) { if (record.category === "scheduled" || record.category === "leave") scheduled += 1; else if (record.category === "rest") resting += 1; }
    return scheduled > 0 && scheduled >= resting;
  };
  const expectedDays = daily.filter(day => day.summary.expected > 0);
  const workingDays = expectedDays.filter(day => isWorkingDay(day.date));
  const lightDays = expectedDays.length > workingDays.length;

  // Attendance by weekday.
  const byWeekday = useMemo(() => WEEK_ORDER.map(day => {
    const s = summarise(records.filter(record => weekday(record.date) === day));
    return { key: String(day), label: WEEKDAY_SHORT[day], value: s.attendanceRate ?? 0, display: formatPercent(s.attendanceRate), expected: s.expected };
  }).filter(item => item.expected > 0), [records]);

  if (!hasDays || records.length === 0) {
    return (
      <Card><Empty title="No completed days in this selection">{!hasDays ? `${monthLabel} has no completed days. Choose another month in the filters to see Attendance Trend and Attendance by Weekday.` : "No one in the selected people had a shift, leave or a clock-in in this month. Change the filters above."}</Empty></Card>
    );
  }

  return (
    <section aria-label="Attendance Trend and Attendance by Weekday">
      {/* The layout follows the row's own width, so the cards stack on tablets and phones. */}
      <div className="@container">
        <div className="flex flex-col gap-4 @[60rem]:flex-row @[60rem]:items-stretch" data-overview-charts>
          <Card className="@[60rem]:w-[calc((100%_-_1rem)*0.6)] @[60rem]:flex-none">
            <SectionHeader title="Attendance Trend" description={`Daily attendance rate, ${rangeText}.`} info="Each dot is one day. A high dot means most people came to work that day. A low dot means more people missed work. Pale dots are days when only a few people had to work." />
            <LineChart label={`Daily attendance rate, ${rangeText}`} formatValue={value => `${value.toFixed(0)}%`} min={0} max={100}
              points={daily.map(day => ({ date: day.date, value: day.summary.attendanceRate, light: day.summary.expected > 0 && !isWorkingDay(day.date), note: day.summary.expected ? `${day.summary.attended}/${day.summary.expected} attended, ${day.summary.late} late, ${day.summary.absent} absent` : undefined }))} />
            {expectedDays.length > 0 && (() => {
              // Highest and lowest are ranked on Monday to Friday, when most people work; weekends have only a few rota staff.
              const weekdays = expectedDays.filter(day => day.summary.attendanceRate !== null && weekday(day.date) >= 1 && weekday(day.date) <= 5);
              const rated = weekdays.length ? weekdays : expectedDays.filter(day => day.summary.attendanceRate !== null);
              const scope = weekdays.length ? "weekday" : "day";
              if (!rated.length) return null;
              const best = rated.reduce((a, b) => (b.summary.attendanceRate! > a.summary.attendanceRate! ? b : a));
              const worst = rated.reduce((a, b) => (b.summary.attendanceRate! < a.summary.attendanceRate! ? b : a));
              return (
                <>
                {lightDays && <p className="mt-1 text-[11px]" style={{ color: TEXT }}>Pale dots: days when only a few people were scheduled, such as weekends.</p>}
                <dl className="mt-3 grid grid-cols-1 gap-2 border-t border-border pt-3 text-[12px] sm:grid-cols-3" style={{ color: TEXT }}>
                  <div><dt>Working days</dt><dd className="font-semibold">{workingDays.length.toLocaleString()}</dd></div>
                  <div><dt>Highest {scope}</dt><dd className="font-semibold">{formatShortDate(best.date)} · {formatPercent(best.summary.attendanceRate)} <span className="font-normal">({best.summary.attended}/{best.summary.expected} expected)</span></dd></div>
                  <div><dt>Lowest {scope}</dt><dd className="font-semibold">{formatShortDate(worst.date)} · {formatPercent(worst.summary.attendanceRate)} <span className="font-normal">({worst.summary.attended}/{worst.summary.expected} expected)</span></dd></div>
                </dl>
                </>
              );
            })()}
          </Card>
          <Card className="@[60rem]:w-[calc((100%_-_1rem)*0.4)] @[60rem]:flex-none">
            <SectionHeader title="Attendance by Weekday" info="Shows which days people come to work the most. A taller bar is better. 95% means about 95 out of every 100 people who should work that day came in." description={`Attendance rate on each day of the week, ${rangeText}.`} />
            {byWeekday.length ? <Columns label={`Attendance rate by weekday, ${rangeText}`} items={byWeekday} height={240} /> : <Empty title="No expected days">No working days were expected in this period.</Empty>}
          </Card>
        </div>
      </div>
    </section>
  );
}
