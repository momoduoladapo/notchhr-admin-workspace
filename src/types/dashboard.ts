// ─── Dashboard types ───────────────────────────────────────────────────────────

export interface KpiStat {
  label: string;
  value: string;
  trend: string;
  compare: string;
  status: string;
  trendUp: boolean;
  statusType: "success" | "warning" | "neutral" | "info" | "danger";
}

export interface GrowthDataPoint {
  month: string;
  employees: number;
}

export interface DeptDataPoint {
  name: string;
  value: number;
  color: string;
}

export interface AttendanceDataPoint {
  name: string;
  value: number;
  color: string;
}

export interface LeaveDataPoint {
  name: string;
  value: number;
  color: string;
}

export interface PendingApprovalItem {
  type: string;
  count: number;
  time: string;
}

export interface DashboardSummary {
  kpis: KpiStat[];
  growth: GrowthDataPoint[];
  departments: DeptDataPoint[];
  attendance: { data: AttendanceDataPoint[]; total: number };
  leave: LeaveDataPoint[];
  pendingApprovals: PendingApprovalItem[];
}
