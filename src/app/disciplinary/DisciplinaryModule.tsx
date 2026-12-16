// NotchHR Grievance test module at /grievance (old /disciplinary links redirect here): the Figma D&G design (file 8TFODZCi8a1Eg06d4t0VSZ,
// section 193:67593, branded MyXalary) for the Admin (HR) Workspace. It uses the Employee navigation shell and shared
// components, like the other test modules. Menu as drawn (component 193:42109). Reporting & Analytics has no drawn
// screen and shows a "not designed" note. There is no Concept yet; the pages accept `concept` for a later one.
//
// Corrections to the prototype are listed in the module report (entity names on delete/view/created dialogs, the
// dismiss/resolve labels and targets, the case management row menu, and close buttons that went nowhere).
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { BarChart3, ClipboardCheck, FileText, FolderOpen, LayoutDashboard, ListChecks, MessageSquareWarning, Scale, ShieldAlert } from "lucide-react";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import type { ViewMode } from "../tokens";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { EventsFrame } from "../events/eventsUi";
import { CasePage } from "./dgCase";
import { findCase } from "./dgData";
import { DgDialogs, type DgDialog } from "./dgDialogs";
import { Cases, Dashboard, FollowUpsPage, IncidentReports, Investigations, Policies, Queries, Records, Reporting, type DgPageProps } from "./dgPages";
import { dgNavFor, dgPath, dgRouteFromPath, type DgNavId, type DgRoute } from "./dgRoutes";

export const DG_NAV: Array<NavigationItem & { id: DgNavId }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "policies", label: "Policies", icon: FileText },
  { id: "incident-reports", label: "Incident Reports", icon: ShieldAlert },
  { id: "cases", label: "Cases Management", icon: FolderOpen },
  { id: "investigations", label: "Investigations & Resolutions", icon: Scale },
  { id: "follow-ups", label: "Actions & Follow-Ups", icon: ListChecks },
  { id: "reporting", label: "Reporting & Analytics", icon: BarChart3 },
  { id: "records", label: "Compliance & Records", icon: ClipboardCheck },
  { id: "queries", label: "Query & Responses", icon: MessageSquareWarning },
];
export const DG_DESCRIPTION = "Sample data from the design. It is separate from your employee records; nothing is sent to employees.";
const LABEL: Record<DgNavId, string> = Object.fromEntries(DG_NAV.map(n => [n.id, n.label])) as Record<DgNavId, string>;

type Crumb = { label: string; onClick?: () => void };
function crumbsFor(route: DgRoute, go: (r: DgRoute) => void, toDashboard: () => void): Crumb[] {
  const base: Crumb[] = [{ label: "Dashboard", onClick: toDashboard }];
  if (route.page === "dashboard") return [...base, { label: "Grievance" }];
  const module: Crumb = { label: "Grievance", onClick: () => go({ page: "dashboard" }) };
  if (route.page === "case") return [...base, module, { label: "Cases Management", onClick: () => go({ page: "cases" }) }, { label: findCase(route.caseId)?.number ?? `#${route.caseId}` }];
  return [...base, module, { label: LABEL[route.page] }];
}

export function DgPageContent({ route, ...props }: DgPageProps & { route: DgRoute }) {
  if (route.page === "case") return <CasePage caseId={route.caseId} {...props} />;
  switch (route.page) {
    case "policies": return <Policies tab={route.tab ?? "policies"} {...props} />;
    case "incident-reports": return <IncidentReports {...props} />;
    case "cases": return <Cases {...props} />;
    case "investigations": return <Investigations {...props} />;
    case "follow-ups": return <FollowUpsPage {...props} />;
    case "reporting": return <Reporting {...props} />;
    case "records": return <Records {...props} />;
    case "queries": return <Queries {...props} />;
    default: return <Dashboard {...props} />;
  }
}

export function DisciplinaryModule({ viewMode: previewViewMode, navigationPreference, navigationControl }: {
  viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const location = useLocation();
  const routerNavigate = useNavigate();
  const route = dgRouteFromPath(location.pathname);
  const [dialog, setDialog] = useState<DgDialog>(null);
  const go = (next: DgRoute) => { setDialog(null); routerNavigate(dgPath(next)); };
  const active = dgNavFor(route);
  const onNav = (id: string) => go({ page: id as DgNavId });
  return (
    <EmployeeNavigationShell preference={navigationPreference} activeItem={active} onNavigate={onNav} viewMode={viewMode} items={DG_NAV} menuLabel="Grievance">
      <EventsFrame crumbs={crumbsFor(route, go, () => routerNavigate("/dashboard"))} title="Grievance" description={DG_DESCRIPTION} viewMode={viewMode} navigationControl={navigationControl}
        horizontalNavigation={navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={active} onNavigate={onNav} items={DG_NAV} /> : null}>
        <div key={location.pathname} data-dg-page={route.page}>
          <DgPageContent route={route} viewMode={viewMode} go={go} openDialog={setDialog} />
        </div>
      </EventsFrame>
      <DgDialogs dialog={dialog} setDialog={setDialog} go={go} />
    </EmployeeNavigationShell>
  );
}
