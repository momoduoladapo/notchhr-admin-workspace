// ─── Dashboard fixtures (mock adapter) ───────────────────────────────────────
import type { DashboardSummary } from "@/types/dashboard";
import type { ServiceResult } from "@/types/api";

const delay = (ms = 400) => new Promise<void>(r => setTimeout(r, ms));

export const DASHBOARD_DEPARTMENT_DISTRIBUTION = [
  { name: "Engineering",       value: 12, color: "var(--c-purple)"       },
  { name: "Sales & Marketing", value: 22, color: "var(--c-magenta)"      },
  { name: "Finance",           value: 12, color: "var(--c-purple300)"    },
  { name: "HR",                value: 12, color: "var(--c-tertiary400)"  },
  { name: "Operations",        value: 7,  color: "var(--c-tertiary)"     },
  { name: "Others",            value: 7,  color: "var(--c-purple200)"    },
] as const;

export async function mockDashboardSummary(): Promise<ServiceResult<DashboardSummary>> {
  await delay();
  return {
    ok: true,
    data: {
      kpis: [
        { label: "Total Employees",   value: "248", trend: "+12.5%", compare: "vs last month", status: "Growing",        trendUp: true,  statusType: "success" },
        { label: "Active Employees",  value: "231", trend: "+8.3%",  compare: "vs last month", status: "Monitor Closely", trendUp: true,  statusType: "warning" },
        { label: "Total Departments", value: "12",  trend: "+2",     compare: "this quarter",  status: "Stable",         trendUp: true,  statusType: "neutral" },
        { label: "New Hires",         value: "18",  trend: "+6",     compare: "vs last month", status: "Ahead of Plan",  trendUp: true,  statusType: "info"    },
        { label: "Exits",             value: "5",   trend: "-2",     compare: "vs last month", status: "Attrition Risk", trendUp: false, statusType: "danger"  },
      ],
      growth: [
        { month: "Feb 26", employees: 205 },
        { month: "Mar 26", employees: 211 },
        { month: "Apr 26", employees: 220 },
        { month: "May 26", employees: 238 },
        { month: "Jun 26", employees: 248 },
        { month: "Jul 26", employees: 254 },
      ],
      departments: DASHBOARD_DEPARTMENT_DISTRIBUTION.map(department => ({ ...department })),
      attendance: {
        total: 239,
        data: [
          { name: "Present",   value: 193, color: "#22c55e" },
          { name: "Late",      value: 25,  color: "#f59e0b" },
          { name: "Very Late", value: 8,   color: "#d97706" },
          { name: "Absent",    value: 13,  color: "#ef4444" },
        ],
      },
      leave: [
        { name: "Annual",    value: 42, color: "var(--c-purple)"    },
        { name: "Sick",      value: 18, color: "var(--c-magenta)"   },
        { name: "Maternity", value: 8,  color: "var(--c-purple300)" },
        { name: "Unpaid",    value: 5,  color: "var(--c-tertiary300)" },
      ],
      pendingApprovals: [
        { type: "Promotion Requests", count: 4, time: "8 hours ago" },
        { type: "Payroll Change",     count: 2, time: "8 hours ago" },
        { type: "Exit Requests",      count: 1, time: "8 hours ago" },
        { type: "Requisition",        count: 1, time: "8 hours ago" },
      ],
    },
  };
}
