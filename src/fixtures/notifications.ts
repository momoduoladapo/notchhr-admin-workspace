// ─── Notifications fixtures (mock adapter) ────────────────────────────────────
import type { NotificationSummary } from "@/types/notification";
import type { ServiceResult } from "@/types/api";

const delay = (ms = 300) => new Promise<void>(r => setTimeout(r, ms));

export async function mockNotifications(): Promise<ServiceResult<NotificationSummary>> {
  await delay();
  return {
    ok: true,
    data: {
      unreadCount: 3,
      items: [
        {
          id: "notif-001",
          category: "approval",
          title: "Promotion Request",
          body: "Odunola Oseni has submitted a promotion request for your review.",
          read: false,
          createdAt: "2026-10-02T08:42:00Z",
          link: "/all-employees",
        },
        {
          id: "notif-002",
          category: "approval",
          title: "Payroll Change",
          body: "2 payroll adjustment requests are awaiting your approval.",
          read: false,
          createdAt: "2026-10-02T07:15:00Z",
          link: "/all-employees",
        },
        {
          id: "notif-003",
          category: "system",
          title: "System Update",
          body: "NotchHR has been updated to version 3.2. See what's new.",
          read: false,
          createdAt: "2026-10-01T18:00:00Z",
          link: null,
        },
        {
          id: "notif-004",
          category: "employee",
          title: "New Hire Onboarded",
          body: "Amaka Eze has completed the onboarding process.",
          read: true,
          createdAt: "2026-09-30T11:30:00Z",
          link: "/all-employees",
        },
        {
          id: "notif-005",
          category: "leave",
          title: "Leave Request Approved",
          body: "Your annual leave request for Oct 10–14 has been approved.",
          read: true,
          createdAt: "2026-09-29T09:00:00Z",
          link: null,
        },
      ],
    },
  };
}
