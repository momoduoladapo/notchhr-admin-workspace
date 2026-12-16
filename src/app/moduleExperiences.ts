// ─── Existing module ↔ Concept destinations ───────────────────────────────────
// Where the "View Concept" and "View Existing Module" links go for each module. A page maps to its counterpart
// only where the two pages show the same records; every other page goes to the other experience's landing page.
// Add each new module here when its existing module and Concept exist.
import type { AttendancePage } from "./attendance/AttendanceModule";
import type { ConceptPage as AttendanceConceptPage } from "./attendance-concept/state/conceptStore";
import type { VolunteeringPage } from "./volunteering/VolunteeringModule";
import type { VolunteeringConceptPage } from "./volunteering-concept/VolunteeringConceptModule";
import type { EventsConceptPage } from "./events-concept/EventsConceptModule";
import type { ConfirmationPage } from "./confirmation/ConfirmationModule";
import type { ConfirmationConceptPage } from "./confirmation-concept/ConfirmationConceptModule";
import type { EnpsPage } from "./enps/EnpsModule";
import type { EnpsConceptPage } from "./enps-concept/EnpsConceptModule";
import type { LdPage } from "./learning-development/LdModule";
import type { LmsPage } from "./lms/LmsModule";

// Attendance: Dashboard ↔ Attendance Overview; Shift Management, Devices List and Attendance Settings are the same
// pages in both. Attendance List has no equivalent in the concept's navigation, so it opens the Overview.
const ATTENDANCE_TO_CONCEPT: Partial<Record<AttendancePage, AttendanceConceptPage>> = { dashboard: "overview", "attendance-list": "attendance-list", "shift-management": "shift-management", "devices-list": "devices-list", settings: "settings" };
const ATTENDANCE_FROM_CONCEPT: Partial<Record<AttendanceConceptPage, string>> = {
  overview: "/attendance/attendance-dashboard", "attendance-list": "/attendance/attendance-list", "attendance-issues": "/attendance/attendance-list", register: "/attendance/attendance-list",
  "shift-management": "/attendance/shift-management", "create-shift-template": "/attendance/shift-management", "devices-list": "/attendance/devices-list", settings: "/attendance/settings",
};
export const attendanceConceptPath = (page: AttendancePage) => `/attendance-concept/${ATTENDANCE_TO_CONCEPT[page] ?? "overview"}`;
export const attendanceExistingPath = (page: AttendanceConceptPage) => ATTENDANCE_FROM_CONCEPT[page] ?? "/attendance";

// Events: the existing module is one page (with tabs), so every Concept page returns to it.
export const eventsConceptPath = () => "/events/concept/overview";
export const eventsExistingPath = (_page: EventsConceptPage) => "/events";

// Volunteering: the existing module's four pages each have a Concept page with the same records.
const VOLUNTEERING_TO_CONCEPT: Record<VolunteeringPage, VolunteeringConceptPage> = { dashboard: "overview", "volunteering-event": "events", "event-requests": "requests", categories: "categories" };
const VOLUNTEERING_FROM_CONCEPT: Partial<Record<VolunteeringConceptPage, VolunteeringPage>> = { overview: "dashboard", events: "volunteering-event", requests: "event-requests", categories: "categories" };
export const volunteeringConceptPath = (page: VolunteeringPage) => `/volunteering/concept/${VOLUNTEERING_TO_CONCEPT[page]}`;
export const volunteeringExistingPath = (page: VolunteeringConceptPage) => {
  const existing = VOLUNTEERING_FROM_CONCEPT[page] ?? "dashboard";
  return existing === "dashboard" ? "/volunteering" : `/volunteering/${existing}`;
};

// Confirmation: the same three pages in both.
export const confirmationConceptPath = (page: ConfirmationPage) => `/confirmation/concept/${page === "dashboard" ? "overview" : page}`;
export const confirmationExistingPath = (page: ConfirmationConceptPage) => (page === "overview" ? "/confirmation" : `/confirmation/${page}`);

// eNPS: the same two pages in both.
export const enpsConceptPath = (page: EnpsPage) => `/enps/concept/${page === "dashboard" ? "overview" : page}`;
export const enpsExistingPath = (page: EnpsConceptPage) => (page === "overview" ? "/enps" : `/enps/${page}`);

// Learning & Development and LMS: the same pages in the test module and the Concept.
export const ldConceptPath = (page: LdPage) => `/learning-development/concept/${page}`;
export const ldExistingPath = (page: LdPage | "participants") => (page === "overview" || page === "participants" ? "/learning-development" : `/learning-development/${page}`);
export const lmsConceptPath = (page: LmsPage) => `/lms/concept/${page}`;
export const lmsExistingPath = (page: LmsPage | "learners") => (page === "dashboard" || page === "learners" ? "/lms" : `/lms/${page}`);

// Payroll: the Concept has the same pages one level deeper (/payroll/... ↔ /payroll/concept/...), sub-pages included.
export const payrollConceptPathFor = (path: string) => path.replace(/^\/payroll(?=\/|$)/, "/payroll/concept");
export const payrollExistingPathFor = (path: string) => path.replace(/^\/payroll\/concept(?=\/|$)/, "/payroll");
