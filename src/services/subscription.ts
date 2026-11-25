// ─── Subscription service ─────────────────────────────────────────────────────
import { env } from "@/config/env";
import { apiClient } from "@/lib/apiClient";
import type { ServiceResult } from "@/types/api";

export interface SubscriptionPlan {
  planId: string;
  label: string;
  employeeUsed: number;
  employeeLimit: number;
  renewalDate: string;
  subscribedModuleIds: string[];
  status: "active" | "past_due" | "cancelled";
}

export const subscriptionService = {
  /** Fetch the current organisation's active subscription. */
  async getCurrent(): Promise<ServiceResult<SubscriptionPlan>> {
    if (env.isMockApi) {
      await new Promise(r => setTimeout(r, 300));
      return {
        ok: true,
        data: {
          planId: "premium",
          label: "HR Premium",
          employeeUsed: 248,
          employeeLimit: 540,
          renewalDate: "28 Feb 2028",
          subscribedModuleIds: ["employee","attendance","payroll","leave","announcements","approvals","events","grievance","confirmation","exit","promotions","documents","performance","learning","elearning","talent","safety","enps","volunteering","meetings","requisitions"],
          status: "active",
        },
      };
    }
    try {
      const data = await apiClient.get<SubscriptionPlan>("/subscription");
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },

  /**
   * Initiate a plan change.
   * NOTE: Actual billing mutation goes through the backend — do not implement fake payment here.
   */
  async requestPlanChange(planId: string): Promise<ServiceResult<{ message: string }>> {
    if (env.isMockApi) {
      await new Promise(r => setTimeout(r, 400));
      return { ok: true, data: { message: `Plan change to ${planId} requested.` } };
    }
    try {
      const data = await apiClient.post<{ message: string }>("/subscription/change", { planId });
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },
};
