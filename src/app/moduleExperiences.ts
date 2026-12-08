// ─── Existing module ↔ Concept destinations ───────────────────────────────────
// Where the "View Concept" and "View Existing Module" links go for each module. A page maps to its counterpart
// only where the two pages show the same records; every other page goes to the other experience's landing page.
// Add each new module here (for example Confirmation) when its existing module and Concept exist.
import type { AttendancePage } from "./attendance/AttendanceModule";
import type { ConceptPage as AttendanceConceptPage } from "./attendance-concept/state/conceptStore";
import type { VolunteeringPage } from "./volunteering/VolunteeringModule";
import type { VolunteeringConceptPage } from "./volunteering-concept/VolunteeringConceptModule";
import type { EventsConceptPage } from "./events-concept/EventsConceptModule";

// Attendance: Dashboard ↔ Attendance Overview, Attendance List ↔ Attendance Register (both list each employee's
// attendance day by day). Other pages have no reliable equivalent.
const ATTENDANCE_TO_CONCEPT: Partial<Record<AttendancePage, AttendanceConceptPage>> = { dashboard: "overview", "attendance-list": "register" };
const ATTENDANCE_FROM_CONCEPT: Partial<Record<AttendanceConceptPage, string>> = { overview: "/attendance/attendance-dashboard", register: "/attendance/attendance-list" };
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
