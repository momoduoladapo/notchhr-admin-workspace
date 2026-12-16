// Events Concept calculations. Everything is worked out from the Events records (shared with the
// existing Events module) and the Employee module's directory; nothing is seeded or estimated.
import type { Employee } from "../workforce";
import { fullName } from "../workforce";
import {
  coversDay, daysInMonth, isoDay, overlapsMonth, type CompanyEvent, type EventsState, type HolidayCategory, type PublicHoliday,
} from "../events/eventsData";
import type { CalendarItem } from "../events/eventsUi";
import { C } from "../tokens";

export type AgendaKind = "event" | "holiday" | "birthday" | "anniversary";
export type AgendaItem = { id: string; kind: AgendaKind; date: string; title: string; detail: string; record?: CompanyEvent | PublicHoliday; employee?: Employee };

export const KIND_META: Record<AgendaKind, { label: string; colour: string; background: string }> = {
  event: { label: "Company event", colour: C.purple, background: C.purple100 },
  holiday: { label: "Public holiday", colour: "var(--s-error)", background: "var(--s-error50)" },
  birthday: { label: "Birthday", colour: C.magenta, background: C.magenta100 },
  anniversary: { label: "Work anniversary", colour: "var(--s-info)", background: "var(--s-info50)" },
};

const tone = (kind: AgendaKind) => ({ colour: KIND_META[kind].colour, background: KIND_META[kind].background });

export type Layers = { event: boolean; birthday: boolean; anniversary: boolean; holidayCategories: HolidayCategory[]; uncategorised: boolean };

const addDaysIso = (iso: string, days: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return isoDay(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};
export const daysBetween = (from: string, to: string) => {
  const t = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((t(to) - t(from)) / 86_400_000);
};
const holidayVisible = (holiday: PublicHoliday, layers?: Layers) => !layers || (holiday.category ? layers.holidayCategories.includes(holiday.category) : layers.uncategorised);

/** Every dated item between two days (inclusive), one entry per day for multi-day records' start only. */
export function agenda(state: EventsState, employees: readonly Employee[], from: string, to: string, layers?: Layers): AgendaItem[] {
  const items: AgendaItem[] = [];
  if (!layers || layers.event) for (const event of state.events) if (event.startDate <= to && event.endDate >= from) {
    items.push({ id: event.id, kind: "event", date: event.startDate < from ? from : event.startDate, title: event.name, detail: event.location, record: event });
  }
  for (const holiday of state.holidays) if (holidayVisible(holiday, layers) && holiday.startDate <= to && holiday.endDate >= from) {
    items.push({ id: holiday.id, kind: "holiday", date: holiday.startDate < from ? from : holiday.startDate, title: holiday.name, detail: holiday.category ? `${holiday.category} holiday` : "Public holiday", record: holiday });
  }
  const span = daysBetween(from, to);
  for (let offset = 0; offset <= span; offset++) {
    const day = addDaysIso(from, offset);
    const monthDay = day.slice(5);
    for (const employee of employees) {
      if ((!layers || layers.birthday) && employee.dateOfBirth?.slice(5) === monthDay) items.push({ id: `bday-${employee.id}-${day}`, kind: "birthday", date: day, title: fullName(employee), detail: employee.department, employee });
      const years = Number(day.slice(0, 4)) - Number(employee.joinDate?.slice(0, 4));
      if ((!layers || layers.anniversary) && employee.joinDate?.slice(5) === monthDay && years > 0) items.push({ id: `anniv-${employee.id}-${day}`, kind: "anniversary", date: day, title: fullName(employee), detail: `${years} year${years > 1 ? "s" : ""} of service`, employee });
    }
  }
  return items.sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title));
}
export const nextDays = (today: string, days: number) => ({ from: today, to: addDaysIso(today, days - 1) });

/** Calendar entries for one month. Birthdays and anniversaries are grouped per day so the grid stays readable. */
export function monthCalendarItems(state: EventsState, employees: readonly Employee[], year: number, monthIndex: number, layers: Layers): CalendarItem[] {
  const from = isoDay(year, monthIndex, 1);
  const to = isoDay(year, monthIndex, daysInMonth(year, monthIndex));
  const items: CalendarItem[] = [];
  if (layers.event) for (const event of state.events) if (overlapsMonth(event.startDate, event.endDate, year, monthIndex)) items.push({ id: event.id, label: event.name, start: event.startDate, end: event.endDate, kind: "event", ...tone("event") });
  for (const holiday of state.holidays) if (holidayVisible(holiday, layers) && overlapsMonth(holiday.startDate, holiday.endDate, year, monthIndex)) items.push({ id: holiday.id, label: holiday.name, start: holiday.startDate, end: holiday.endDate, kind: "holiday", ...tone("holiday") });
  const people = agenda({ ...state, events: [], holidays: [] }, employees, from, to, { ...layers, event: false });
  const grouped = new Map<string, { birthday: number; anniversary: number }>();
  for (const item of people) {
    const entry = grouped.get(item.date) ?? { birthday: 0, anniversary: 0 };
    if (item.kind === "birthday") entry.birthday++; else if (item.kind === "anniversary") entry.anniversary++;
    grouped.set(item.date, entry);
  }
  for (const [day, entry] of grouped) {
    if (entry.birthday) items.push({ id: `bday-${day}`, label: `${entry.birthday} birthday${entry.birthday > 1 ? "s" : ""}`, start: day, end: day, kind: "birthday", ...tone("birthday") });
    if (entry.anniversary) items.push({ id: `anniv-${day}`, label: `${entry.anniversary} anniversar${entry.anniversary > 1 ? "ies" : "y"}`, start: day, end: day, kind: "anniversary", ...tone("anniversary") });
  }
  return items;
}

export const itemsOnDay = (state: EventsState, employees: readonly Employee[], day: string, layers: Layers) =>
  agenda(state, employees, day, day, layers).filter(item => item.kind === "birthday" || item.kind === "anniversary" || (item.record && coversDay(item.record.startDate, item.record.endDate, day)));

/** Checks the concept surfaces on the Overview. Each is a plain fact about the records, not a score. */
export function attentionChecks(state: EventsState, today: string) {
  const upcoming = [...state.events, ...state.holidays].filter(item => item.endDate >= today);
  const startOf = (item: CompanyEvent | PublicHoliday) => `${item.startDate}T${"startTime" in item && item.startTime ? item.startTime : "00:00"}`;
  return {
    noTemplates: state.templates.length === 0,
    anniversaryNotSetUp: !(state.anniversary?.dobTemplateId && state.anniversary?.employmentTemplateId),
    notifyAfterStart: upcoming.filter(item => item.notifyAt && item.notifyAt > startOf(item)),
    notifyPassed: upcoming.filter(item => item.notifyAt && item.notifyAt.slice(0, 10) < today && item.startDate >= today),
    uncategorised: state.holidays.filter(item => !item.category),
  };
}

/** The employees an event or holiday is assigned to ("all", "department:<name>" or "branch:<name>"). */
export function scopeMembers(scope: string, employees: readonly Employee[]): readonly Employee[] {
  if (!scope || scope === "all") return employees;
  const [kind, ...rest] = scope.split(":");
  const name = rest.join(":");
  return employees.filter(employee => (kind === "department" ? employee.department : employee.branch) === name);
}
