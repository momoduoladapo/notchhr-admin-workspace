// NotchHR Learning & Development test module at /learning-development: the Figma L&D design (file section 164:69730)
// for the Admin Workspace. Six pages, as in the source menu: Overview, Trainings, Requests, Feedback, Courses and
// Expenditure (the Budget page). It uses the Employee navigation shell and shared module components, like Attendance,
// Events, Volunteering, Confirmation and eNPS. The Planner, Programs, Supervisor and Employee areas in the Figma
// sitemap are not drawn and are not built.
import { useState } from "react";
import { useNavigate } from "react-router";
import { BarChart3, BookOpen, ClipboardList, LayoutDashboard, MessageSquare, Wallet } from "lucide-react";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import type { ViewMode } from "../tokens";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { EventsFrame } from "../events/eventsUi";
import { LdDialogs, type LdDialog } from "./ldDialogs";
import { BudgetPage, Courses, Feedback, Overview, Requests, Trainings, type LdPageProps } from "./ldPages";

export type LdPage = "overview" | "trainings" | "requests" | "feedback" | "courses" | "budget";
export const LD_NAV: Array<NavigationItem & { id: LdPage }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "trainings", label: "Trainings", icon: BarChart3 },
  { id: "requests", label: "Requests", icon: ClipboardList },
  { id: "feedback", label: "Feedback", icon: MessageSquare },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "budget", label: "Expenditure", icon: Wallet },
];
const IDS = LD_NAV.map(item => item.id);
export const ldPageFromPath = (path: string, depth = 1): LdPage => { const part = path.split("/").filter(Boolean)[depth] as LdPage; return IDS.includes(part) ? part : "overview"; };
/** Page titles drawn beside "Learning & Development" (the Trainings page shows "All Trainings", Budget shows "Budget"). */
export const LD_CRUMB: Record<LdPage, string> = { overview: "Dashboard", trainings: "All Trainings", requests: "Requests", feedback: "Feedback", courses: "Courses", budget: "Budget" };
export const LD_DESCRIPTION = "Sample data from the design (2023). It is separate from your employee records.";

export function LdPageContent({ page, ...props }: LdPageProps & { page: LdPage }) {
  if (page === "trainings") return <Trainings {...props} />;
  if (page === "requests") return <Requests {...props} />;
  if (page === "feedback") return <Feedback {...props} />;
  if (page === "courses") return <Courses {...props} />;
  if (page === "budget") return <BudgetPage {...props} />;
  return <Overview {...props} />;
}

export function LdModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: LdPage; onPageChange: (page: LdPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const routerNavigate = useNavigate();
  const [dialog, setDialog] = useState<LdDialog>(null);
  const navigate = (id: string) => onPageChange(id as LdPage);
  return (
    <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={LD_NAV} menuLabel="Learning & Development">
      <EventsFrame
        crumbs={[{ label: "Dashboard", onClick: () => routerNavigate("/dashboard") }, ...(page === "overview" ? [] : [{ label: "Learning & Development", onClick: () => navigate("overview") }]), { label: page === "overview" ? "Learning & Development" : LD_CRUMB[page] }]}
        title={`Learning & Development | ${LD_CRUMB[page]}`} description={LD_DESCRIPTION} viewMode={viewMode} navigationControl={navigationControl}
        horizontalNavigation={navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={LD_NAV} /> : null}>
        <LdPageContent page={page} viewMode={viewMode} openDialog={setDialog} onNavigate={onPageChange} />
      </EventsFrame>
      <LdDialogs dialog={dialog} setDialog={setDialog} onNavigate={onPageChange} />
    </EmployeeNavigationShell>
  );
}
