// Attendance Overview: the dashboard for the Attendance pages. In order: Today's Attendance (four summary cards), Monthly
// Attendance, the Attendance Issues, Shift Management and Devices summaries (ModuleSummaryCards, each linking to its
// page), then Attendance Analytics: Man Hours by Branch, Attendance Trend and Attendance by Weekday (OverviewReport),
// Man Hours by Month and the year's attendance. Every section has an empty state.
// The global attendance filters (department, branch, employment type, employee, month and year) choose the people
// and the dates for every section except Devices, which belong to the whole organisation.
//
// Internal note: people come from the shared employee records; shifts and clock-ins are generated for a fixed
// snapshot (25 Nov 2026, 14:30) in data/generate.ts. Every figure is calculated from those records.
import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, Palmtree, UserCheck, Users, UserX } from "lucide-react";
import { CardTip } from "../../components/CardTip";
import { DonutChart } from "../../lib/charts";
import { C, S, type ViewMode } from "../../tokens";
import type { DayRecord } from "../data/types";
import { MONTHS_LONG, formatDate, formatClock, formatPercent, formatShortDate } from "../calc/format";
import { inPopulation, summariseToday } from "../calc/metrics";
import { DEMO_DATE, NOW_MINUTES, PERIOD_START, YESTERDAY, addDays } from "../calc/schedule";
import { useConcept } from "../state/conceptStore";
import { OverviewReport } from "./OverviewReport";
import { Columns, HBars } from "../ui/charts";
import { ModuleSummaryCards } from "../ui/ModuleSummaryCards";
import { Card, Kpi, KpiGrid, LEAD, SectionHeader, TEXT, grid } from "../ui/kit";
import { headcountOn } from "../../workforce";
import { statusWithChanges, useAllEmployeeRecords } from "../../employeeStore";

/** Late by more than 30 minutes, the app's existing "Very Late" convention (workforce.ts attendance summary). */
export const VERY_LATE_MINUTES = 30;
const pad = (n: number) => String(n).padStart(2, "0");
const round1 = (n: number) => Math.round(n * 10) / 10;
const lastDayOf = (year: number, month: number) => addDays(`${month === 11 ? year + 1 : year}-${pad(month === 11 ? 1 : month + 2)}-01`, -1);

const DONUT = [
  { key: "present", name: "Present", color: S.success },
  { key: "late", name: "Late", color: S.warning },
  { key: "veryLate", name: "Very Late", color: "#d97706" },
  { key: "absent", name: "Absent", color: S.error },
] as const;

type Analytics = { present: number; late: number; veryLate: number; absent: number; expected: number; attendance: number | null; manHours: number; hoursPerDay: number; latenessHours: number };

/** The test dashboard's figures for a set of finished days. */
function analyticsOf(records: DayRecord[]): Analytics {
  let present = 0, late = 0, veryLate = 0, absent = 0, expected = 0, worked = 0, lateMinutes = 0, personDays = 0;
  for (const r of records) {
    if (r.category === "not-employed") continue;
    if (r.expected) expected += 1;
    if (r.status === "On time") present += 1;
    else if (r.status === "Late") { lateMinutes += r.lateMinutes; if (r.lateMinutes > VERY_LATE_MINUTES) veryLate += 1; else late += 1; }
    else if (r.status === "Absent") absent += 1;
    if (r.workedMinutes > 0) { worked += r.workedMinutes; personDays += 1; }
  }
  const lateCount = late + veryLate;
  return {
    present, late, veryLate, absent, expected,
    attendance: expected ? round1(((present + lateCount) / expected) * 100) : null,
    manHours: Math.round(worked / 60),
    // Per person per day worked (Total Man Hours ÷ days people worked), so it reads as a working day's length.
    hoursPerDay: personDays ? round1(worked / 60 / personDays) : 0,
    latenessHours: lateCount ? round1(lateMinutes / lateCount / 60) : 0,
  };
}

/** A section heading of the dashboard, a step larger than the card titles below it. */
function Heading({ children, note }: { children: string; note?: string }) {
  return (
    // Employee Overview SectionHeader typography (14px semibold title, 12px description).
    <div className="mb-4">
      <h2 className="text-[14px] font-semibold" style={{ color: TEXT }}>{children}</h2>
      {note && <span className="mt-0.5 block text-[12px]" style={{ color: TEXT }}>{note}</span>}
    </div>
  );
}

function Stat({ value, label, info }: { value: string; label: string; info: string }) {
  return (
    <div className="border-b border-border py-2 last:border-b-0 @[46rem]:border-b-0 @[46rem]:py-0">
      <strong className="block text-[16px] leading-tight" style={{ color: TEXT }}>{value}</strong>
      <span className="text-[12px]" style={{ color: TEXT }}>{label} <CardTip label={label}>{info}</CardTip></span>
    </div>
  );
}

/** "Attendance for …" card: donut (Present / Late / Very Late / Absent) with the attendance rate, and the three hour figures. */
function AttendanceCard({ title, span, description, analytics, emptyText, action }: { title: string; span: string; description: string; analytics: Analytics; emptyText: string; action?: React.ReactNode }) {
  const hasData = analytics.expected > 0;
  const data = DONUT.map(part => ({ name: part.name, color: part.color, value: analytics[part.key] }));
  return (
    <Card>
      <SectionHeader title={title} description={description} action={action} info={`The big number shows how often people came to work in ${span}. 100% means nobody missed a day. The colours count work days: on time, late, very late (over 30 minutes) or missed.`} />
      {/* A card as wide as the page: the donut, with the day counts in a row above the hour figures. Otherwise inline as
          in the reference: donut and legend on the left, the hour figures in a column on the right. The
          layout follows the card's own width (a container query), so it stays inline in narrow two-column layouts
          and only stacks when the card itself is too narrow for both (phones). */}
      <div className="@container">
      <div className="grid grid-cols-1 items-center justify-items-center gap-4 @[23rem]:grid-cols-[170px_minmax(0,1fr)] @[23rem]:justify-items-stretch @[30rem]:gap-6 @[46rem]:gap-x-10 @[46rem]:gap-y-0">
        <div className="flex w-[170px] flex-col items-center gap-3 @[46rem]:contents">
          <div className="relative @[46rem]:row-span-2">
            <DonutChart textColor={C.tertiary400} tooltipTone="dark" size={170} innerRadius={50} outerRadius={76} gap={hasData ? 2 : 0} valueLabel={hasData ? "days" : undefined}
              data={hasData ? data : [{ name: "No records", color: "var(--c-border-solid)", value: 1 }]} />
            <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-[18px] leading-none" style={{ color: TEXT }}>{formatPercent(analytics.attendance)}</strong>
              <span className="mt-1 text-[10px]" style={{ color: TEXT }}>attendance</span>
            </span>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 @[46rem]:grid @[46rem]:grid-cols-4 @[46rem]:gap-x-6 @[46rem]:self-end @[46rem]:border-b @[46rem]:border-border @[46rem]:pb-4" aria-label={`${title} breakdown`}>
            {data.map(part => (
              <li key={part.name} className="flex items-center gap-1.5 text-[11px] font-semibold @[46rem]:flex-wrap @[46rem]:gap-y-0 @[46rem]:text-[12px] @[46rem]:font-normal" style={{ color: TEXT }}>
                <span className="size-2 rounded-full" style={{ background: part.color }} aria-hidden="true" />{part.name} <span className="font-normal tabular-nums @[46rem]:order-first @[46rem]:basis-full @[46rem]:text-[18px] @[46rem]:font-bold @[46rem]:leading-tight">{part.value.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="w-full min-w-0 max-w-[260px] @[23rem]:max-w-none @[46rem]:grid @[46rem]:grid-cols-4 @[46rem]:gap-x-6 @[46rem]:self-start @[46rem]:pt-4">
          <Stat value={analytics.manHours.toLocaleString()} label="Total Man Hours" info="All the hours everyone worked, added together. If 2 people work 8 hours each, that makes 16 hours." />
          <Stat value={analytics.hoursPerDay.toLocaleString()} label="Average Hours Per Day" info="How long one person usually works in a day. We add up all the hours, then share them equally between all the days people worked." />
          <Stat value={analytics.latenessHours.toLocaleString()} label="Average Hours For Lateness" info="How late people usually were when they came late. It is shown in hours, so 0.5 means half an hour." />
        </div>
      </div>
      </div>
      {!hasData && <p className="mt-3 text-center text-[12px]" style={{ color: TEXT }}>{emptyText}</p>}
    </Card>
  );
}

function ChartEmpty({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center gap-1 text-center">
      <p className="text-[13px] font-semibold" style={{ color: TEXT }}>{title}</p>
      <p className="max-w-sm text-[12px]" style={{ color: TEXT }}>{children}</p>
    </div>
  );
}

export function Overview({ viewMode }: { viewMode: ViewMode }) {
  const { engine, todayRecords, population, filters } = useConcept();
  // Month and Year are global attendance filters (the filter bar above the page).
  const { year, month } = filters;
  const monthName = MONTHS_LONG[month];
  const monthFrom = `${year}-${pad(month + 1)}-01`;
  const monthTo = lastDayOf(year, month);

  // Finished days only (up to the day before the snapshot), for the people in the global filters.
  const finished = useMemo(() => engine.days.filter(r => r.historical && r.category !== "not-employed" && inPopulation(engine.employeeById.get(r.employeeId)!, population)), [engine, population]);
  const monthRecords = useMemo(() => finished.filter(r => r.date >= monthFrom && r.date <= monthTo), [finished, monthFrom, monthTo]);
  const yearRecords = useMemo(() => finished.filter(r => r.date.startsWith(String(year))), [finished, year]);
  const monthly = useMemo(() => analyticsOf(monthRecords), [monthRecords]);
  const yearly = useMemo(() => analyticsOf(yearRecords), [yearRecords]);

  // ── Summary cards: today ──
  const today = useMemo(() => summariseToday(todayRecords), [todayRecords]);
  // Workforce figures come from the Employee Module records, counted the same way as the Employee Overview:
  // everyone still employed is in the total, including inactive employees (who are not resigned or exited, but
  // are not expected to clock in). The global filters narrow it to the chosen people.
  const employeeRecords = useAllEmployeeRecords();
  const workforce = useMemo(() => {
    const present = headcountOn(DEMO_DATE, employeeRecords).filter(employee => inPopulation({ id: employee.id, department: employee.department, branch: employee.branch, category: employee.category } as Parameters<typeof inPopulation>[0], population));
    const active = present.filter(employee => statusWithChanges(employee, DEMO_DATE) === "Active").length;
    return { total: present.length, active, inactive: present.length - active };
  }, [employeeRecords, population]);
  // Everyone active today by where they are, so the summary cards' figures can be followed (nothing is left out).
  const todayParts = useMemo(() => {
    const count = (...statuses: string[]) => todayRecords.filter(r => statuses.includes(r.status)).length;
    const noShiftOnLeave = todayRecords.filter(r => r.status === "Unscheduled" && r.leaveType).length;
    return ([["available", count("On time", "Late")], ["on leave", count("On leave")], ["absent", count("Not clocked in", "Absent")], ["shift not started yet", count("Not yet due")], ["rest day", count("Rest day")], ["public holiday", count("Public holiday")], ["excused", count("Excused")], [`no shift assigned${noShiftOnLeave ? ` (${noShiftOnLeave} on leave)` : ""}`, count("Unscheduled")]] as Array<[string, number]>).filter(([, value]) => value > 0);
  }, [todayRecords]);
  const todayText = `${formatDate(DEMO_DATE, true)} at ${formatClock(NOW_MINUTES)}`;

  // ── Charts ──
  const branchItems = useMemo(() => {
    const totals = new Map<string, number>();
    monthRecords.forEach(r => { if (r.workedMinutes > 0) { const branch = engine.employeeById.get(r.employeeId)!.branch; totals.set(branch, (totals.get(branch) ?? 0) + r.workedMinutes); } });
    return [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([branch, minutes]) => ({ key: branch, label: branch, value: minutes, display: `${Math.round(minutes / 60).toLocaleString()} h` }));
  }, [monthRecords, engine]);
  // Records start part-way through the year: months before them (or still to come) are left out rather than shown as zero.
  const yearFrom = `${year}-01-01` < PERIOD_START ? PERIOD_START : `${year}-01-01`;
  const yearTo = `${year}-12-31` > YESTERDAY ? YESTERDAY : `${year}-12-31`;
  const yearSpan = yearFrom <= yearTo ? `${formatShortDate(yearFrom)} – ${formatShortDate(yearTo)} ${year}` : String(year);
  const yearNote = yearFrom > `${year}-01-01` && yearFrom <= yearTo ? ` Records start on ${formatDate(PERIOD_START)}.` : "";
  const monthItems = useMemo(() => MONTHS_LONG.map((name, index) => {
    const minutes = yearRecords.filter(r => Number(r.date.slice(5, 7)) - 1 === index).reduce((sum, r) => sum + r.workedMinutes, 0);
    const hours = Math.round(minutes / 60);
    return { key: name, label: name.slice(0, 3), value: hours, display: hours >= 1000 ? `${round1(hours / 1000)}k` : String(hours), month: `${year}-${pad(index + 1)}` };
  }).filter(item => item.month >= yearFrom.slice(0, 7) && item.month <= yearTo.slice(0, 7)), [yearRecords, year, yearFrom, yearTo]);

  const perfFrom = monthFrom < PERIOD_START ? PERIOD_START : monthFrom;
  const perfTo = monthTo > YESTERDAY ? YESTERDAY : monthTo;
  const hasDays = perfFrom <= perfTo;
  // ── Attendance Trend and Attendance by Weekday ──
  const reportRecords = useMemo(() => (hasDays ? monthRecords.filter(r => r.date >= perfFrom && r.date <= perfTo) : []), [monthRecords, hasDays, perfFrom, perfTo]);

  const monthEmpty = monthFrom > YESTERDAY
    ? `${monthName} ${year} has not started yet. Figures appear once the first day of the month is complete.`
    : monthTo < PERIOD_START ? `No attendance was recorded in ${monthName} ${year}. Records start on ${formatDate(PERIOD_START)}.` : `No working days were expected in ${monthName} ${year}.`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <section aria-label="Today's Attendance">
        <Heading note={todayText}>{"Today's Attendance"}</Heading>
        <KpiGrid count={4}>
          <Kpi surface="overview" label="Total Employees" value={workforce.total} icon={Users} sub={`${workforce.active.toLocaleString()} active · ${workforce.inactive.toLocaleString()} inactive`} info="How many people work here. Everyone is counted, even people marked inactive. Inactive people do not need to come in." />
          <Kpi surface="overview" label="Employees On Leave" value={today.onLeave} icon={Palmtree} sub="Approved leave today" info="People with agreed time off who would have worked today. Someone with no shift is not counted here, even if they are on leave." />
          <Kpi surface="overview" label="Available Employees" value={today.clockedIn} icon={UserCheck} sub={`${today.workingNow.toLocaleString()} still clocked in`} info="People who came to work today. They count even if they came late or have gone home." />
          <Kpi surface="overview" label="Absent Employees" value={today.notClockedIn} icon={UserX} sub="Shift started, not clocked in" info="People who should be at work by now but have not clocked in. People on leave are not counted." />
        </KpiGrid>
        {todayParts.length > 0 && (
          <p className="mt-2 text-[12px]" style={{ color: TEXT }} data-today-parts>
            <strong className="font-semibold">{todayRecords.length.toLocaleString()} active employees:</strong> {todayParts.map(([label, value]) => `${value.toLocaleString()} ${label}`).join(" · ")}
          </p>
        )}
      </section>

      <section aria-label={`Attendance for ${monthName} ${year}`}>
        <AttendanceCard title={`Attendance for ${monthName.toUpperCase()} ${year}`} span={`${monthName} ${year}`} description={hasDays ? `Finished days, ${formatShortDate(perfFrom)} – ${formatShortDate(perfTo)}.` : `${monthName} ${year}.`} analytics={monthly} emptyText={monthEmpty}
          action={<Link to="/attendance-concept/attendance-list" className="inline-flex items-center gap-1 rounded text-[12px] font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: LEAD }}>View Attendance Records <ArrowRight className="size-3.5" aria-hidden="true" /></Link>} />
      </section>

      <section aria-label="Attendance management">
        <Heading>Attendance Management</Heading>
        <ModuleSummaryCards month={monthFrom.slice(0, 7)} monthText={`${monthName} ${year}`} />
      </section>

      <section aria-label="Attendance analytics">
        <Heading>Attendance Analytics</Heading>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <Card>
            <SectionHeader title="Man Hours by Branch" info="How many hours people worked at each office. A longer bar means more hours. An office with more people will often have a longer bar." description={`${monthName} ${year}. Hours worked at each office.`} />
            {branchItems.length ? <HBars columns={2} label={`Man hours by branch, ${monthName} ${year}`} items={branchItems} /> : <ChartEmpty title="No branch data for this month">{monthEmpty}</ChartEmpty>}
          </Card>

          <OverviewReport from={perfFrom} to={perfTo} records={reportRecords} monthLabel={`${monthName} ${year}`} />

          <div className="grid grid-cols-[minmax(0,1fr)] gap-4" style={grid(viewMode, 2, 1)}>
            <Card>
              <SectionHeader title="Man Hours by Month" info="How many hours everyone worked each month. A bigger bar means more hours. The letter k means thousand, so 2k is 2,000 hours." description={`${yearSpan}.${yearNote}`} />
              {monthItems.some(item => item.value > 0) ? (
                // Phones: twelve columns are too narrow for their figures, so the months are listed as bars instead.
                viewMode === "mobile"
                  ? <HBars label={`Man hours by month, ${year}`} items={monthItems.filter(item => item.value > 0).map(item => ({ ...item, label: item.key, display: `${item.value.toLocaleString()} h` }))} />
                  : <Columns label={`Man hours by month, ${year}`} items={monthItems} height={200} />
              ) : <ChartEmpty title="No available data">No hours were recorded in {year}. Records start on {formatDate(PERIOD_START)}.</ChartEmpty>}
            </Card>
            <AttendanceCard title={`Attendance for ${year}`} span={yearSpan} description={yearly.expected ? `Finished days, ${yearSpan}.${yearNote}` : String(year)} analytics={yearly}
              emptyText={`No attendance was recorded in ${year}. Records start on ${formatDate(PERIOD_START)}.`} />
          </div>
        </div>
      </section>
    </div>
  );
}
