// Payroll addresses (all under /payroll). The menu has eight pages; the wizards, Create Salary Scheme and the view
// pages are sub-pages of the page that opens them.
import type { PayrollKind } from "./payrollData";

export type PayrollNavId = "dashboard" | "history" | "thirteenth" | "non-payroll" | "salary-scheme" | "budget" | "transactions" | "payment-log";
export type PayrollRoute =
  | { page: PayrollNavId }
  | { page: "create"; kind: PayrollKind }
  | { page: "view"; kind: PayrollKind; id: string }
  | { page: "create-scheme" };

const SLUG: Record<PayrollKind, string> = { payroll: "history", thirteenth: "13th-month", "non-payroll": "non-payroll" };
const NAV_SLUG: Record<PayrollNavId, string> = { dashboard: "", history: "history", thirteenth: "13th-month", "non-payroll": "non-payroll", "salary-scheme": "salary-scheme", budget: "budget", transactions: "transactions", "payment-log": "payment-log" };
const kindFromSlug = (slug: string): PayrollKind | null => (slug === "history" ? "payroll" : slug === "13th-month" ? "thirteenth" : slug === "non-payroll" ? "non-payroll" : null);

export function payrollRouteFromPath(path: string): PayrollRoute {
  const parts = path.split("/").filter(Boolean).slice(1).map(decodeURIComponent);
  const [first = "", second, third] = parts;
  if (first === "create" && !second) return { page: "create", kind: "payroll" };
  const kind = kindFromSlug(first);
  if (kind) {
    if (second === "create" && kind !== "payroll") return { page: "create", kind };
    if (second === "view" && third) return { page: "view", kind, id: third };
    return { page: kind === "payroll" ? "history" : kind === "thirteenth" ? "thirteenth" : "non-payroll" };
  }
  if (first === "salary-scheme") return second === "create" ? { page: "create-scheme" } : { page: "salary-scheme" };
  const nav = (Object.keys(NAV_SLUG) as PayrollNavId[]).find(id => NAV_SLUG[id] === first && id !== "dashboard");
  return { page: nav ?? "dashboard" };
}

export function payrollPath(route: PayrollRoute): string {
  if (route.page === "create") return route.kind === "payroll" ? "/payroll/create" : `/payroll/${SLUG[route.kind]}/create`;
  if (route.page === "view") return `/payroll/${SLUG[route.kind]}/view/${encodeURIComponent(route.id)}`;
  if (route.page === "create-scheme") return "/payroll/salary-scheme/create";
  return route.page === "dashboard" ? "/payroll" : `/payroll/${NAV_SLUG[route.page]}`;
}

/** The menu item highlighted for a route. */
export function payrollNavFor(route: PayrollRoute): PayrollNavId {
  if (route.page === "create" || route.page === "view") return route.kind === "payroll" ? "history" : route.kind === "thirteenth" ? "thirteenth" : "non-payroll";
  if (route.page === "create-scheme") return "salary-scheme";
  return route.page;
}
