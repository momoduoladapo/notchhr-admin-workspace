// ─── Dashboard service ────────────────────────────────────────────────────────
import { env } from "@/config/env";
import { apiClient } from "@/lib/apiClient";
import type { DashboardSummary } from "@/types/dashboard";
import type { ServiceResult } from "@/types/api";
import { mockDashboardSummary } from "@/fixtures/dashboard";

export const dashboardService = {
  /** Fetch all dashboard summary data in a single call. */
  async getSummary(): Promise<ServiceResult<DashboardSummary>> {
    if (env.isMockApi) return mockDashboardSummary();
    try {
      const data = await apiClient.get<DashboardSummary>("/analytics/dashboard");
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },
};
