// ─── Notification types ────────────────────────────────────────────────────────

export type NotificationCategory =
  | "leave"
  | "payroll"
  | "approval"
  | "announcement"
  | "system"
  | "general";

export interface NotificationItem {
  id: string;
  title: string;
  body?: string;
  category: NotificationCategory;
  isRead: boolean;
  createdAt: string;
  /** Optional deep-link path within the app (e.g. "/employees/all"). */
  linkPath?: string;
}

export interface NotificationSummary {
  items: NotificationItem[];
  unreadCount: number;
}
