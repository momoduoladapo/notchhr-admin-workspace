// Grievance module addresses (all under /grievance). The nine menu pages follow the Figma menu component
// (193:42109); Policies has five tabs as sub-paths; a case has its own page at /grievance/cases/<number>.
// Unknown segments (including a future /grievance/concept) resolve to the dashboard. The older /disciplinary
// addresses still open the same pages and are rewritten to /grievance (see App.tsx).
export type DgNavId = "dashboard" | "policies" | "incident-reports" | "cases" | "investigations" | "follow-ups" | "reporting" | "records" | "queries";
export type PolicyTab = "policies" | "grievance-type" | "disciplinary-type" | "penalties" | "categories";
export type DgRoute = { page: DgNavId; tab?: PolicyTab } | { page: "case"; caseId: string };

export const DG_BASE = "/grievance";
export const DG_LEGACY_BASE = "/disciplinary";

export const NAV_IDS: DgNavId[] = ["dashboard", "policies", "incident-reports", "cases", "investigations", "follow-ups", "reporting", "records", "queries"];
export const POLICY_TABS: PolicyTab[] = ["policies", "grievance-type", "disciplinary-type", "penalties", "categories"];

export function dgRouteFromPath(path: string): DgRoute {
  const parts = path.split("/").filter(Boolean).slice(1).map(p => { try { return decodeURIComponent(p); } catch { return p; } });
  const [first = "", second] = parts;
  if (first === "cases" && second) return { page: "case", caseId: second.replace(/^#/, "") };
  if (first === "policies") return { page: "policies", tab: POLICY_TABS.includes(second as PolicyTab) ? (second as PolicyTab) : "policies" };
  const nav = NAV_IDS.find(id => id === first && id !== "dashboard");
  return { page: nav ?? "dashboard" };
}

export function dgPath(route: DgRoute): string {
  if (route.page === "case") return `${DG_BASE}/cases/${encodeURIComponent(route.caseId.replace(/^#/, ""))}`;
  if (route.page === "dashboard") return DG_BASE;
  if (route.page === "policies") return !route.tab || route.tab === "policies" ? `${DG_BASE}/policies` : `${DG_BASE}/policies/${route.tab}`;
  return `${DG_BASE}/${route.page}`;
}

/** The menu item highlighted for a route: a case page belongs to Cases Management. */
export const dgNavFor = (route: DgRoute): DgNavId => (route.page === "case" ? "cases" : route.page);
