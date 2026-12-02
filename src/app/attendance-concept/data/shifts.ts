import type { ShiftTemplate, ShiftTemplateId } from "./types";

// Shift patterns used by the concept. `name` is the readable name shown to users;
// `code` is an internal identifier only and is never the primary label on screen.
export const SHIFT_TEMPLATES: Record<ShiftTemplateId, ShiftTemplate> = {
  day8: {
    id: "day8", name: "Day shift", code: "D8",
    start: 8 * 60, end: 17 * 60, breakMinutes: 60, days: [1, 2, 3, 4, 5],
    description: "Monday to Friday, with a 1-hour unpaid break (8 working hours).",
  },
  day9: {
    id: "day9", name: "Day shift", code: "D9",
    start: 9 * 60, end: 18 * 60, breakMinutes: 60, days: [1, 2, 3, 4, 5],
    description: "Monday to Friday, with a 1-hour unpaid break (8 working hours).",
  },
  early: {
    id: "early", name: "Early shift", code: "E",
    start: 6 * 60, end: 14 * 60, breakMinutes: 30, days: [1, 2, 3, 4, 5],
    description: "Monday to Friday, with a 30-minute unpaid break (7.5 working hours).",
  },
  night: {
    id: "night", name: "Night shift", code: "N",
    start: 22 * 60, end: 31 * 60, breakMinutes: 60, days: [1, 2, 3, 4, 5],
    description: "Starts Monday to Friday evenings and finishes at 07:00 the next morning, with a 1-hour unpaid break (8 working hours).",
  },
  rota: {
    id: "rota", name: "12-hour rota", code: "R",
    start: 7 * 60, end: 19 * 60, breakMinutes: 60, days: null, rota: { on: 4, off: 2, anchor: "2026-08-31" },
    description: "Four 12-hour days on, then two days off, on any day of the week, with a 1-hour unpaid break (11 working hours).",
  },
};

export const TEMPLATE_LIST = Object.values(SHIFT_TEMPLATES);

export const netMinutes = (template: ShiftTemplate) => template.end - template.start - template.breakMinutes;

const clock = (minutes: number) => `${String(Math.floor((minutes % 1440) / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** "08:00–17:00", or "22:00–07:00" for a shift that finishes the next morning. Every screen uses this one format. */
export const shiftTimes = (template: ShiftTemplate) => `${clock(template.start)}–${clock(template.end)}`;

/** "Day shift, 08:00–17:00": the single-string form used in lists, messages, reports and exports. */
export const shiftLabel = (template: ShiftTemplate) => `${template.name}, ${shiftTimes(template)}`;
