// Volunteering Concept state. Kept apart from the existing module (/volunteering): its own storage key
// and its own DEMONSTRATION records, so a proposal can be reviewed with realistic volume. Demonstration
// events, categories and participation are generated here and labelled as such in the interface;
// people are taken from the Employee records so names, departments and branches stay consistent.
import { useSyncExternalStore } from "react";
import { EMPLOYEES } from "../workforce";

export type CCategory = { id: string; name: string; description: string; active: boolean; createdAt: string };
export type CEvent = {
  id: string; name: string; categoryId: string; kind: "open" | "assigned"; eligibility: string; location: string; description: string;
  startDate: string; endDate: string; startTime: string; endTime: string; budgetedMinutes: number; draft: boolean; createdAt: string;
};
export type RequestStatus = "Pending" | "Approved" | "Declined";
export type HoursStatus = "Not submitted" | "Awaiting approval" | "Approved" | "Declined";
export type Attendance = "Not recorded" | "Attended" | "Did not attend";
export type Participation = {
  id: string; eventId: string; employeeId: number; source: "Employee" | "Admin"; status: RequestStatus; requestedAt: string; reason?: string;
  attendance: Attendance; hoursMinutes: number; hoursStatus: HoursStatus; rating: number | null;
};
export type ConceptState = { categories: CCategory[]; events: CEvent[]; participation: Participation[]; log: Array<{ at: string; text: string }> };

const KEY = "notchhr-volunteering-concept-v1";
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const today = () => iso(new Date());
const shift = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return iso(d); };

/** Deterministic demonstration data, dated around today. */
export function demonstrationData(): ConceptState {
  const people = EMPLOYEES.filter(employee => employee.status === "Active Employee").slice(0, 60);
  const categories: CCategory[] = [
    ["Environment", "Clean-ups, tree planting and recycling drives."], ["Education", "Tutoring, reading clubs and school support."], ["Community Health", "Health awareness and blood donation drives."],
    ["Food Support", "Food banks and community kitchens."], ["Mentoring", "Career mentoring for students and graduates."], ["Disaster Relief", "Support after floods and emergencies."],
  ].map(([name, description], index) => ({ id: `ccat-${index + 1}`, name, description, active: index !== 5, createdAt: `${shift(-200 + index * 9)}T09:00:00.000Z` }));
  const spec: Array<[string, number, number, number, number, CEvent["kind"], string, boolean]> = [
    // name, category, start offset, length (days), budget hrs, kind, location, draft
    ["Beach Clean-up", 0, -40, 0, 4, "open", "Elegushi Beach, Lagos", false],
    ["Reading Club at Ikeja Primary", 1, -18, 0, 3, "open", "Ikeja Primary School", false],
    ["Blood Donation Drive", 2, -6, 1, 2, "open", "Head Office, Lagos", false],
    ["Community Kitchen Shift", 3, 0, 0, 5, "assigned", "Yaba Community Hall", false],
    ["Graduate Mentoring Day", 4, 6, 0, 3, "open", "Head Office, Lagos", false],
    ["Tree Planting Week", 0, 14, 4, 6, "open", "Abuja Office grounds", false],
    ["School Supplies Packing", 1, 25, 0, 2, "assigned", "Warehouse, Ikeja", false],
    ["Health Awareness Walk", 2, 38, 0, 3, "open", "Victoria Island", true],
  ];
  const events: CEvent[] = spec.map(([name, cat, start, length, hrs, kind, location, draft], index) => ({
    id: `cev-${index + 1}`, name, categoryId: categories[cat].id, kind, eligibility: "all", location, description: `${name} organised by the People team.`,
    startDate: shift(start), endDate: shift(start + length), startTime: "09:00", endTime: `${pad(9 + hrs)}:00`, budgetedMinutes: hrs * 60, draft, createdAt: `${shift(start - 21)}T10:00:00.000Z`,
  }));
  const participation: Participation[] = [];
  let n = 0;
  events.filter(event => !event.draft).forEach((event, eventIndex) => {
    const size = [9, 7, 8, 5, 6, 10, 4][eventIndex] ?? 5;
    const past = event.endDate < today();
    const running = event.startDate <= today() && event.endDate >= today();
    for (let i = 0; i < size; i++) {
      const employee = people[(eventIndex * 7 + i * 3) % people.length];
      const seed = (eventIndex * 31 + i * 17) % 10;
      const status: RequestStatus = event.kind === "assigned" ? "Approved" : past ? (seed < 8 ? "Approved" : "Declined") : seed < 5 ? "Approved" : seed < 8 ? "Pending" : "Declined";
      const attended = status === "Approved" && past ? (seed < 7 ? "Attended" : "Did not attend") : "Not recorded";
      const hoursStatus: HoursStatus = attended === "Attended" ? (seed < 3 ? "Approved" : seed < 6 ? "Awaiting approval" : "Approved") : "Not submitted";
      participation.push({
        id: `cpar-${++n}`, eventId: event.id, employeeId: employee.id, source: event.kind === "assigned" ? "Admin" : "Employee", status,
        requestedAt: `${shift(Math.min(-1, (Number(event.startDate.slice(8)) % 5) - 12 + i))}T08:${pad(i)}:00.000Z`, reason: status === "Declined" ? "Event is full" : undefined,
        attendance: attended as Attendance, hoursMinutes: attended === "Attended" ? event.budgetedMinutes - (seed % 3) * 30 : 0, hoursStatus,
        rating: attended === "Attended" && hoursStatus === "Approved" ? 3 + (seed % 3) : null,
      });
      if (running && i === 0) participation[participation.length - 1].attendance = "Not recorded";
    }
  });
  return { categories, events, participation, log: [] };
}

const load = (): ConceptState => { try { const saved = sessionStorage.getItem(KEY); return saved ? JSON.parse(saved) : demonstrationData(); } catch { return demonstrationData(); } };
let state = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
const snapshot = () => state;
const commit = (next: ConceptState, text?: string) => {
  state = text ? { ...next, log: [{ at: new Date().toISOString(), text }, ...next.log].slice(0, 50) } : next;
  sessionStorage.setItem(KEY, JSON.stringify(state)); listeners.forEach(listener => listener());
};
export const useConceptState = () => useSyncExternalStore(subscribe, snapshot, snapshot);
const id = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export const conceptActions = {
  reset() { commit(demonstrationData()); },
  saveCategory(values: Pick<CCategory, "name" | "description" | "active">, categoryId?: string) {
    commit({ ...state, categories: categoryId ? state.categories.map(item => item.id === categoryId ? { ...item, ...values } : item) : [...state.categories, { ...values, id: id("ccat"), createdAt: new Date().toISOString() }] }, `${categoryId ? "Updated" : "Created"} category ${values.name}`);
  },
  deleteCategory(categoryId: string) { commit({ ...state, categories: state.categories.filter(item => item.id !== categoryId) }); },
  saveEvent(values: Omit<CEvent, "id" | "createdAt">, employeeIds: number[], eventId?: string) {
    const eid = eventId ?? id("cev");
    const events = eventId ? state.events.map(item => item.id === eventId ? { ...item, ...values } : item) : [...state.events, { ...values, id: eid, createdAt: new Date().toISOString() }];
    let participation = state.participation;
    if (values.kind === "assigned") {
      const kept = participation.filter(item => item.eventId !== eid || employeeIds.includes(item.employeeId));
      const existing = new Set(kept.filter(item => item.eventId === eid).map(item => item.employeeId));
      participation = [...kept, ...employeeIds.filter(e => !existing.has(e)).map(employeeId => ({ id: id("cpar"), eventId: eid, employeeId, source: "Admin" as const, status: "Approved" as const, requestedAt: new Date().toISOString(), attendance: "Not recorded" as const, hoursMinutes: 0, hoursStatus: "Not submitted" as const, rating: null }))];
    }
    commit({ ...state, events, participation }, `${eventId ? "Updated" : values.draft ? "Saved draft" : "Created"} ${values.name}`);
  },
  publish(eventId: string) { const e = state.events.find(item => item.id === eventId); commit({ ...state, events: state.events.map(item => item.id === eventId ? { ...item, draft: false } : item) }, `Published ${e?.name}`); },
  deleteEvent(eventId: string) { commit({ ...state, events: state.events.filter(item => item.id !== eventId), participation: state.participation.filter(item => item.eventId !== eventId) }); },
  decide(ids: string[], status: "Approved" | "Declined", reason?: string) {
    commit({ ...state, participation: state.participation.map(item => ids.includes(item.id) ? { ...item, status, reason: status === "Declined" ? reason : undefined } : item) }, `${status} ${ids.length} request${ids.length > 1 ? "s" : ""}`);
  },
  setAttendance(ids: string[], attendance: Attendance) {
    commit({ ...state, participation: state.participation.map(item => ids.includes(item.id) ? { ...item, attendance } : item) }, `Marked ${ids.length} as ${attendance.toLowerCase()}`);
  },
  decideHours(ids: string[], hoursStatus: "Approved" | "Declined") {
    commit({ ...state, participation: state.participation.map(item => ids.includes(item.id) && item.hoursStatus === "Awaiting approval" ? { ...item, hoursStatus } : item) }, `${hoursStatus} hours for ${ids.length} volunteer${ids.length > 1 ? "s" : ""}`);
  },
};

// ─── Derived figures ──────────────────────────────────────────────────────────
export function eventState(event: CEvent, now = today()) {
  if (event.draft) return "Draft";
  if (event.endDate < now) return "Completed";
  if (event.startDate > now) return "Upcoming";
  return "In Progress";
}
export const approvedMinutes = (rows: Participation[]) => rows.filter(item => item.hoursStatus === "Approved").reduce((sum, item) => sum + item.hoursMinutes, 0);
export const averageRating = (rows: Participation[]) => { const rated = rows.filter(item => item.rating !== null); return rated.length ? rated.reduce((s, i) => s + (i.rating ?? 0), 0) / rated.length : null; };
export const formatHours = (minutes: number) => { const h = Math.floor(minutes / 60); const m = minutes % 60; return minutes === 0 ? "0 hrs" : `${h ? `${h} hr${h > 1 ? "s" : ""}` : ""}${h && m ? " " : ""}${m ? `${m} min` : ""}`; };
