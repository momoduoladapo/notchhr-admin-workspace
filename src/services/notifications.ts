// ─── Notifications service ────────────────────────────────────────────────────
import { env } from "@/config/env";
import { apiClient } from "@/lib/apiClient";
import type { NotificationSummary } from "@/types/notification";
import type { ServiceResult } from "@/types/api";
import { mockNotifications } from "@/fixtures/notifications";

export const notificationsService = {
  /** Fetch notification list and unread count. */
  async getSummary(): Promise<ServiceResult<NotificationSummary>> {
    if (env.isMockApi) return mockNotifications();
    try {
      const data = await apiClient.get<NotificationSummary>("/notifications");
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },

  /** Mark a single notification as read. */
  async markRead(id: string): Promise<ServiceResult<void>> {
    if (env.isMockApi) {
      await new Promise(r => setTimeout(r, 100));
      return { ok: true, data: undefined };
    }
    try {
      await apiClient.patch(`/notifications/${id}/read`);
      return { ok: true, data: undefined };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },

  /** Mark all notifications as read. */
  async markAllRead(): Promise<ServiceResult<void>> {
    if (env.isMockApi) {
      await new Promise(r => setTimeout(r, 100));
      return { ok: true, data: undefined };
    }
    try {
      await apiClient.post("/notifications/mark-all-read");
      return { ok: true, data: undefined };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },
};
