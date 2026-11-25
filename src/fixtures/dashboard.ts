// ─── Dashboard fixtures (mock adapter) ───────────────────────────────────────
import type { DashboardSummary } from "@/types/dashboard";
import type { ServiceResult } from "@/types/api";
import { APPROVAL_GROUPS, CURRENT_MONTH, CURRENT_YEAR, DASHBOARD_KPIS, attendanceData, dashboardPeriod, departmentData, growthData, leaveData } from "@/app/dashboardMetrics";

const delay = (ms = 400) => new Promise<void>(r => setTimeout(r, ms));

export async function mockDashboardSummary(): Promise<ServiceResult<DashboardSummary>> {
  await delay();
  const period = dashboardPeriod("monthly", CURRENT_MONTH, CURRENT_YEAR);
  const attendance = attendanceData(period);
  return {
    ok: true,
    data: {
      kpis: DASHBOARD_KPIS.map(kpi => ({ label: kpi.label, value: kpi.value.toLocaleString(), trend: kpi.trend, compare: kpi.compare, status: kpi.good ? "On track" : "Monitor", trendUp: kpi.good, statusType: kpi.good ? "success" as const : "warning" as const })),
      growth: growthData(period),
      departments: departmentData(period).slices.map(({ name, value, color }) => ({ name, value, color })),
      attendance: { total: attendance.expected, data: attendance.slices.map(({ name, value, color }) => ({ name, value, color })) },
      leave: leaveData(period).map(({ name, value, color }) => ({ name, value, color })),
      pendingApprovals: APPROVAL_GROUPS.map(group => ({ ...group, time: "Awaiting action" })),
    },
  };
}
