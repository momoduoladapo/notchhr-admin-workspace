// Events module data. There is no Events backend in this application, so records created here are
// kept in this browser session only (sessionStorage), like the other Admin Workspace session stores.
// The module starts empty, matching the Test environment: no events, holidays or templates are seeded.
import { useSyncExternalStore } from "react";
import { WORKFORCE_EVENTS, type Employee } from "../workforce";

export type AssignmentScope = string; // "all", "department:<name>" or "branch:<name>"
export const ALL_EMPLOYEES_SCOPE = "all";

export type CompanyEvent = {
  id: string; name: string; templateId: string; description: string; scope: AssignmentScope; location: string;
  startDate: string; endDate: string; startTime: string; endTime: string; notifyAt: string; createdAt: string;
};
export type HolidayCategory = "National" | "Islamic" | "Christian";
export const HOLIDAY_CATEGORIES: HolidayCategory[] = ["National", "Islamic", "Christian"];
export type PublicHoliday = {
  id: string; name: string; templateId: string; description: string; scope: AssignmentScope;
  startDate: string; endDate: string; notifyAt: string; createdAt: string;
  /** Concept only: the existing form has no category field. */
  category?: HolidayCategory;
};
export type EventTemplate = { id: string; name: string; body: string; createdAt: string };
export type AnniversarySettings = {
  dobTemplateId: string; employmentTemplateId: string; weddingTemplateId: string;
  adminReminders: boolean; reminderRecipients: number[];
  promotionReminders: boolean; promotionTemplateId: string; promotionPeriods: string; designatedRecipients: number[];
};
export type EventsState = {
  events: CompanyEvent[]; holidays: PublicHoliday[]; templates: EventTemplate[];
  anniversary: AnniversarySettings | null;
  /** Which holiday categories the calendar shows. */
  visibleCategories: HolidayCategory[];
};

const STORAGE_KEY = "notchhr-events-v1";
const EMPTY: EventsState = { events: [], holidays: [], templates: [], anniversary: null, visibleCategories: [...HOLIDAY_CATEGORIES] };

const load = (): EventsState => {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? { ...EMPTY, ...JSON.parse(saved) } : EMPTY;
  } catch { return EMPTY; }
};
let state: EventsState = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
const snapshot = () => state;
const commit = (next: EventsState) => {
  state = next;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listeners.forEach(listener => listener());
};

export function useEvents(): EventsState { return useSyncExternalStore(subscribe, snapshot, snapshot); }
/** Re-reads the stored records (Refresh Calendar). */
export function reloadEvents() { state = load(); listeners.forEach(listener => listener()); }

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const nowIso = () => new Date().toISOString();

export const eventsActions = {
  saveEvent(values: Omit<CompanyEvent, "id" | "createdAt">, id?: string) {
    commit({ ...state, events: id ? state.events.map(item => item.id === id ? { ...item, ...values } : item) : [...state.events, { ...values, id: newId("evt"), createdAt: nowIso() }] });
  },
  deleteEvent(id: string) { commit({ ...state, events: state.events.filter(item => item.id !== id) }); },
  saveHoliday(values: Omit<PublicHoliday, "id" | "createdAt">, id?: string) {
    commit({ ...state, holidays: id ? state.holidays.map(item => item.id === id ? { ...item, ...values } : item) : [...state.holidays, { ...values, id: newId("hol"), createdAt: nowIso() }] });
  },
  deleteHoliday(id: string) { commit({ ...state, holidays: state.holidays.filter(item => item.id !== id) }); },
  saveTemplate(values: Pick<EventTemplate, "name" | "body">, id?: string) {
    commit({ ...state, templates: id ? state.templates.map(item => item.id === id ? { ...item, ...values } : item) : [...state.templates, { ...values, id: newId("tpl"), createdAt: nowIso() }] });
  },
  deleteTemplate(id: string) { commit({ ...state, templates: state.templates.filter(item => item.id !== id) }); },
  saveAnniversary(settings: AnniversarySettings) { commit({ ...state, anniversary: settings }); },
  setVisibleCategories(categories: HolidayCategory[]) { commit({ ...state, visibleCategories: categories }); },
};

/** Templates still referenced by an event, holiday or anniversary setting cannot be deleted. */
export function templateUsage(current: EventsState, templateId: string) {
  const a = current.anniversary;
  return current.events.filter(item => item.templateId === templateId).length
    + current.holidays.filter(item => item.templateId === templateId).length
    + (a ? [a.dobTemplateId, a.employmentTemplateId, a.weddingTemplateId, a.promotionReminders ? a.promotionTemplateId : ""].filter(value => value === templateId).length : 0);
}

// ─── Dates ────────────────────────────────────────────────────────────────────
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const pad = (value: number) => String(value).padStart(2, "0");
export const isoDay = (year: number, monthIndex: number, day: number) => `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
export const daysInMonth = (year: number, monthIndex: number) => new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
/** Today in the browser's local time. Events are forward-looking, so the calendar follows the real date. */
export const todayIso = () => { const now = new Date(); return isoDay(now.getFullYear(), now.getMonth(), now.getDate()); };
export const todayParts = () => { const [year, month] = todayIso().split("-").map(Number); return { year, monthIndex: month - 1 }; };
export const yearOptions = () => { const { year } = todayParts(); return [year - 2, year - 1, year, year + 1, year + 2]; };
export const formatDate = (iso: string) => {
  if (!iso) return "—";
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return `${pad(day)} ${MONTHS[month - 1].slice(0, 3)} ${year}`;
};
export const formatTime = (time: string) => {
  if (!time) return "—";
  const [hours, minutes] = time.split(":").map(Number);
  return `${((hours + 11) % 12) + 1}:${pad(minutes)} ${hours < 12 ? "AM" : "PM"}`;
};
export const formatDateTime = (value: string) => value ? `${formatDate(value.slice(0, 10))}, ${formatTime(value.slice(11, 16))}` : "—";
export const monthPrefix = (year: number, monthIndex: number) => `${year}-${pad(monthIndex + 1)}`;
/** Whether a date range touches the given month. */
export const overlapsMonth = (start: string, end: string, year: number, monthIndex: number) =>
  start <= isoDay(year, monthIndex, daysInMonth(year, monthIndex)) && (end || start) >= isoDay(year, monthIndex, 1);
export const coversDay = (start: string, end: string, day: string) => start <= day && (end || start) >= day;

/** Shown in the Status column, worked out from the holiday dates. */
export const holidayStatus = (holiday: Pick<PublicHoliday, "startDate" | "endDate">, today = todayIso()) =>
  holiday.endDate < today ? "Ended" : holiday.startDate > today ? "Upcoming" : "Ongoing";

// ─── Assignment scope ─────────────────────────────────────────────────────────
export const scopeLabel = (scope: AssignmentScope) => {
  if (!scope || scope === ALL_EMPLOYEES_SCOPE) return "All Employees";
  const [kind, ...rest] = scope.split(":");
  return `${kind === "department" ? "Department" : "Branch"}: ${rest.join(":")}`;
};
export function scopeOptions(employees: readonly Employee[]) {
  const departments = [...new Set(employees.map(employee => employee.department).filter(Boolean))].sort();
  const branches = [...new Set(employees.map(employee => employee.branch).filter(Boolean))].sort();
  return [
    { value: ALL_EMPLOYEES_SCOPE, label: "All Employees" },
    ...departments.map(name => ({ value: `department:${name}`, label: `Department: ${name}` })),
    ...branches.map(name => ({ value: `branch:${name}`, label: `Branch: ${name}` })),
  ];
}
export const scopeCount = (scope: AssignmentScope, employees: readonly Employee[]) => {
  if (!scope || scope === ALL_EMPLOYEES_SCOPE) return employees.length;
  const [kind, ...rest] = scope.split(":");
  const name = rest.join(":");
  return employees.filter(employee => (kind === "department" ? employee.department : employee.branch) === name).length;
};

// ─── Reminder periods ─────────────────────────────────────────────────────────
/** Up to 20 unique whole-number day offsets between 1 and 3650, separated by commas. Blank disables reminders. */
export function parseReminderPeriods(input: string): { periods: number[]; error: string } {
  const text = input.trim();
  if (!text) return { periods: [], error: "" };
  const parts = text.split(",").map(part => part.trim());
  if (parts.some(part => part === "")) return { periods: [], error: "Separate day offsets with single commas, with no empty entries." };
  if (parts.some(part => !/^\d+$/.test(part))) return { periods: [], error: "Use whole numbers of days only, for example 30, 7." };
  const periods = parts.map(Number);
  if (periods.some(value => value < 1 || value > 3650)) return { periods: [], error: "Each day offset must be between 1 and 3650." };
  if (new Set(periods).size !== periods.length) return { periods: [], error: "Each day offset can only be entered once." };
  if (periods.length > 20) return { periods: [], error: "Enter no more than 20 day offsets." };
  return { periods, error: "" };
}

// ─── Employee dates (read from the Employee module's records) ─────────────────
const LAST_PROMOTION = new Map<number, string>();
for (const event of WORKFORCE_EVENTS) if (event.type === "Promotion") LAST_PROMOTION.set(event.employeeId, event.date);
export const lastPromotionDate = (employeeId: number) => LAST_PROMOTION.get(employeeId) ?? "";

/** Employees whose birthday falls in the month. */
export const birthdaysInMonth = (employees: readonly Employee[], monthIndex: number) =>
  employees.filter(employee => employee.dateOfBirth && Number(employee.dateOfBirth.slice(5, 7)) === monthIndex + 1);
/** Employees completing a full year of service in the month (the joining month itself is not an anniversary). */
export const anniversariesInMonth = (employees: readonly Employee[], year: number, monthIndex: number) =>
  employees.filter(employee => employee.joinDate && Number(employee.joinDate.slice(5, 7)) === monthIndex + 1 && Number(employee.joinDate.slice(0, 4)) < year);
export const yearsOfService = (employee: Employee, year: number) => year - Number(employee.joinDate.slice(0, 4));

// ─── Templates ────────────────────────────────────────────────────────────────
export const PLACEHOLDERS = ["event_name", "description", "location", "end_date", "end_time", "start_date", "start_time"] as const;
const ALLOWED_TAGS = new Set(["P", "DIV", "BR", "B", "STRONG", "I", "EM", "U", "S", "STRIKE", "CODE", "PRE", "BLOCKQUOTE", "OL", "UL", "LI", "H1", "H2", "H3", "A", "IMG", "SPAN", "FONT"]);
const ALLOWED_ATTRS = new Set(["href", "src", "alt", "style", "color", "target", "rel"]);
/** Keeps formatting tags only, so stored template HTML can be shown safely. */
export function sanitizeHtml(html: string) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const walk = (node: Element) => {
    for (const child of [...node.children]) {
      if (["SCRIPT", "STYLE", "IFRAME", "OBJECT"].includes(child.tagName)) { child.remove(); continue; }
      walk(child);
      if (!ALLOWED_TAGS.has(child.tagName)) { child.replaceWith(...child.childNodes); continue; }
      for (const attr of [...child.attributes]) {
        const value = attr.value.trim().toLowerCase();
        if (!ALLOWED_ATTRS.has(attr.name) || ((attr.name === "href" || attr.name === "src") && !/^(https?:|mailto:)/.test(value)) || (attr.name === "style" && /url\(|expression/.test(value))) child.removeAttribute(attr.name);
      }
    }
  };
  const root = doc.body.firstElementChild as Element;
  walk(root);
  return root.innerHTML;
}
export const plainText = (html: string) => new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() ?? "";
