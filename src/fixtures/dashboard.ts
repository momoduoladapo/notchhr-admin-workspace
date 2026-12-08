// ─── Dashboard fixtures (mock adapter) ───────────────────────────────────────
import type { DashboardSummary } from "@/types/dashboard";
import type { ServiceResult } from "@/types/api";
import { APPROVAL_GROUPS, CURRENT_MONTH, CURRENT_YEAR, attendanceData, dashboardKpis, dashboardPeriod, departmentData, growthData, leaveData } from "@/app/dashboardMetrics";
import { statusWithChanges, withChanges } from "@/app/employeeStore";
import { ALL_EMPLOYEES } from "@/app/workforce";

const delay = (ms = 400) => new Promise<void>(r => setTimeout(r, ms));

export async function mockDashboardSummary(): Promise<ServiceResult<DashboardSummary>> {
  await delay();
  const period = dashboardPeriod("monthly", CURRENT_MONTH, CURRENT_YEAR);
  const attendance = attendanceData(period);
  // Same records and status rule as the Dashboard, including this session's changes.
  const records = ALL_EMPLOYEES.map(employee => withChanges(employee));
  return {
    ok: true,
    data: {
      kpis: dashboardKpis(records, statusWithChanges).map(kpi => ({ label: kpi.label, value: kpi.value.toLocaleString(), trend: kpi.trend, compare: kpi.compare, status: kpi.good ? "On track" : "Monitor", trendUp: kpi.good, statusType: kpi.good ? "success" as const : "warning" as const })),
      growth: growthData(period),
      departments: departmentData(period, records).slices.map(({ name, value, color }) => ({ name, value, color })),
      attendance: { total: attendance.expected, data: attendance.slices.map(({ name, value, color }) => ({ name, value, color })) },
      leave: leaveData(period).map(({ name, value, color }) => ({ name, value, color })),
      pendingApprovals: APPROVAL_GROUPS.map(group => ({ ...group, time: "Awaiting action" })),
    },
  };
}
