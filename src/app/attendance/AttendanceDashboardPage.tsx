import { useMemo, useState } from "react";
import { CalendarPlus, UserCheck, UserMinus, UserX, Users } from "lucide-react";
import { Button } from "../components/ui/button";
import type { ViewMode } from "../tokens";
import {
  MONTHS, MONTHS_SHORT, dashboardCounts, isoDay, pad, periodAnalytics, round1, todayParts, useAttendance, workedHours,
  type AttendanceState, type PeriodAnalytics,
} from "./attendanceData";
import { ColumnChart, EmptyState, MetricTile, MonthSelect, PageFrame, SectionTitle, StatCard, Surface, TEXT, YearSelect, cardGrid } from "./attendanceUi";

function AnalyticsMetrics({ analytics, viewMode }: { analytics: PeriodAnalytics; viewMode: ViewMode }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(4, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))" }}>
      <MetricTile label="Attendance" value={`${analytics.attendance}%`} />
      <MetricTile label="Total Man Hours" value={analytics.manHours} />
      <MetricTile label="Average Hours Per Day" value={analytics.hoursPerDay} />
      <MetricTile label="Average Hours For Lateness" value={analytics.latenessHours} />
    </div>
  );
}

// Chart canvas: draws the bars when the period has data, otherwise keeps the frame and shows the empty message.
function ChartCanvas({ data, emptyMessage, valueLabel }: { data: Array<{ name: string; value: number }>; emptyMessage: string; valueLabel: string }) {
  const hasData = data.some(item => item.value > 0);
  return (
    <div className="mt-3 h-[220px]">
      {hasData ? (
        <ColumnChart data={data} valueLabel={valueLabel} />
      ) : (
        <EmptyState message={emptyMessage} height="h-full" />
      )}
    </div>
  );
}

// Monthly chart: attendance hours by branch for the selected month.
function branchHours(state: AttendanceState, prefix: string) {
  const branchOf = new Map(state.roster.map(employee => [employee.id, employee.branch]));
  const totals = new Map<string, number>();
  for (const record of state.records.filter(item => item.date.startsWith(prefix))) {
    const branch = branchOf.get(record.employeeId) ?? "Not Assigned";
    totals.set(branch, (totals.get(branch) ?? 0) + workedHours(record));
  }
  return [...totals.entries()].map(([name, value]) => ({ name, value: round1(value) }));
}

export function AttendanceDashboardPage({ viewMode, onModuleHome, onCreateShiftTemplate, navigationControl, horizontalNavigation }: {
  viewMode: ViewMode;
  onModuleHome: () => void;
  onCreateShiftTemplate: () => void;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const { state } = useAttendance();
  const today = todayParts();
  const [year, setYear] = useState(today.year);
  const [monthIndex, setMonthIndex] = useState(today.monthIndex);
  const counts = dashboardCounts(state);
  const monthPrefix = `${year}-${pad(monthIndex + 1)}`;
  const monthly = useMemo(() => periodAnalytics(state, monthPrefix), [state, monthPrefix]);
  const yearly = useMemo(() => periodAnalytics(state, String(year)), [state, year]);
  const monthlyChart = useMemo(() => branchHours(state, monthPrefix), [state, monthPrefix]);
  const yearlyChart = useMemo(() => MONTHS_SHORT.map((name, index) => ({ name, value: periodAnalytics(state, isoDay(year, index, 1).slice(0, 7)).manHours })), [state, year]);
  const isMobile = viewMode === "mobile";

  return (
    <PageFrame
      crumb="Dashboard"
      onModuleHome={onModuleHome}
      title="Attendance Dashboard"
      description="Attendance summary and analytics for your organisation."
      viewMode={viewMode}
      navigationControl={navigationControl}
      horizontalNavigation={horizontalNavigation}
    >
      <section>
        <div className={`mb-3 flex ${isMobile ? "flex-col items-start" : "items-center justify-between"} gap-2`}>
          <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>Analytics</h2>
          <div className="flex flex-wrap items-center gap-2">
            <YearSelect value={year} onChange={setYear} />
            <Button type="button" size="sm" className="h-8 text-[10px]" onClick={onCreateShiftTemplate}><CalendarPlus /> Create Shift Template</Button>
          </div>
        </div>
        <div className="grid gap-4" style={cardGrid(viewMode)}>
          <StatCard surface="overview" label="Total Employees" value={counts.total} icon={Users} viewMode={viewMode} />
          <StatCard surface="overview" label="Employees On Leave" value={counts.onLeave} icon={UserMinus} viewMode={viewMode} />
          <StatCard surface="overview" label="Available Employees" value={counts.available} icon={UserCheck} viewMode={viewMode} />
          <StatCard surface="overview" label="Absent Employees" value={counts.absent} icon={UserX} viewMode={viewMode} />
        </div>
      </section>

      <div className="grid gap-4" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(2, minmax(0, 1fr))" : "1fr" }}>
        <Surface variant="overview">
          <SectionTitle
            variant="overview"
            title="Monthly Attendance Analytics"
            description={`${MONTHS[monthIndex]} ${year}`}
            action={<MonthSelect value={monthIndex} onChange={setMonthIndex} label="Analytics month" />}
          />
          <AnalyticsMetrics analytics={monthly} viewMode={viewMode} />
          <ChartCanvas data={monthlyChart} emptyMessage="No branch data for this month" valueLabel="man hours" />
        </Surface>
        <Surface variant="overview">
          <SectionTitle variant="overview" title="Yearly Attendance Analytics" description={String(year)} />
          <AnalyticsMetrics analytics={yearly} viewMode={viewMode} />
          <ChartCanvas data={yearlyChart} emptyMessage="No available data" valueLabel="man hours" />
        </Surface>
      </div>
    </PageFrame>
  );
}
