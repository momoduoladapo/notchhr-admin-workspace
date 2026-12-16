import { useEffect, useState } from "react";
import { CalendarClock, ClipboardList, LayoutDashboard, MonitorSmartphone, Settings2 } from "lucide-react";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import type { ViewMode } from "../tokens";
import { AttendanceContext, useAttendanceState, type ShiftTemplate } from "./attendanceData";
import { AttendanceDashboardPage } from "./AttendanceDashboardPage";
import { AttendanceListPage, type AttendanceListTab } from "./AttendanceListPage";
import { AttendanceSettingsPage } from "./AttendanceSettingsPage";
import { DevicesListPage } from "./DevicesListPage";
import { ShiftManagementPage, type ShiftTab } from "./ShiftManagementPage";
import { TestShiftTemplatePage } from "./TestShiftTemplatePage";

export type AttendancePage = "dashboard" | "attendance-list" | "devices-list" | "shift-management" | "settings";

// Address of each Attendance page, under /attendance.
export const ATTENDANCE_SLUGS: Record<AttendancePage, string> = {
  dashboard: "attendance-dashboard",
  "attendance-list": "attendance-list",
  "devices-list": "devices-list",
  "shift-management": "shift-management",
  settings: "settings",
};
export const attendancePageFromPath = (path: string): AttendancePage => {
  const slug = path.split("/").filter(Boolean)[1];
  return (Object.keys(ATTENDANCE_SLUGS) as AttendancePage[]).find(page => ATTENDANCE_SLUGS[page] === slug) ?? "dashboard";
};

export const ATTENDANCE_NAV_ITEMS: NavigationItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "attendance-list", label: "Attendance List", icon: ClipboardList },
  { id: "devices-list", label: "Devices List", icon: MonitorSmartphone },
  { id: "shift-management", label: "Shift Management", icon: CalendarClock },
  { id: "settings", label: "Attendance Settings", icon: Settings2 },
];

// The preview's device toggle sets the view mode. On a real narrow screen the desktop
// mode would squeeze the content beside the sidebar, so Attendance follows the screen width too.
function useScreenViewMode(viewMode: ViewMode): ViewMode {
  const [width, setWidth] = useState(() => window.innerWidth);
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  if (viewMode !== "desktop") return viewMode;
  return width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop";
}

export function AttendanceModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl, organisationBranches }: {
  page: AttendancePage;
  onPageChange: (page: AttendancePage) => void;
  viewMode: ViewMode;
  navigationPreference: EmployeeNavigationPreference;
  navigationControl: React.ReactNode;
  organisationBranches: string[];
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const store = useAttendanceState();
  const [listTab, setListTab] = useState<AttendanceListTab>("attendance");
  const [shiftTab, setShiftTab] = useState<ShiftTab>("policies");
  const [templateDialog, setTemplateDialog] = useState<{ template: ShiftTemplate | null } | null>(null);
  const navigate = (id: string) => { setTemplateDialog(null); onPageChange(id as AttendancePage); };
  const common = {
    viewMode,
    onModuleHome: () => onPageChange("dashboard"),
    navigationControl,
    horizontalNavigation: navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={ATTENDANCE_NAV_ITEMS} /> : null,
  };
  // Creating or editing a template opens the approved Create Shift Template wizard (shared with the Concept) in place
  // of Shift Management. It saves to this environment's own store.
  const createTemplate = () => {
    if (page !== "shift-management") onPageChange("shift-management");
    setShiftTab("policies");
    setTemplateDialog({ template: null });
  };

  return (
    <AttendanceContext.Provider value={store}>
      <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={ATTENDANCE_NAV_ITEMS} menuLabel="Attendance">
        {page === "dashboard" && <AttendanceDashboardPage {...common} onCreateShiftTemplate={createTemplate} />}
        {page === "attendance-list" && <AttendanceListPage {...common} tab={listTab} onTabChange={setListTab} onCreateTemplate={createTemplate} />}
        {page === "devices-list" && <DevicesListPage {...common} />}
        {page === "shift-management" && templateDialog && (
          <TestShiftTemplatePage {...common} template={templateDialog.template} onDone={() => { setShiftTab("policies"); setTemplateDialog(null); }} />
        )}
        {page === "shift-management" && !templateDialog && (
          <ShiftManagementPage {...common} tab={shiftTab} onTabChange={setShiftTab} onCreateTemplate={createTemplate} onEditTemplate={template => setTemplateDialog({ template })} />
        )}
        {page === "settings" && <AttendanceSettingsPage {...common} organisationBranches={organisationBranches} onOpenDevices={() => onPageChange("devices-list")} />}
      </EmployeeNavigationShell>
    </AttendanceContext.Provider>
  );
}
