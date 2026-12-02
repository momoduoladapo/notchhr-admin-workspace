// Shared formatting, so screens and the CSV export show identical values.
import { DEMO_DATE, NOW_MINUTES } from "./schedule";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Minutes from the shift date's midnight → "08:05", or "07:00 (+1)" the next day. */
export function formatClock(minutes: number | null): string {
  if (minutes === null) return "—";
  const day = Math.floor(minutes / 1440);
  const within = ((minutes % 1440) + 1440) % 1440;
  const text = `${String(Math.floor(within / 60)).padStart(2, "0")}:${String(within % 60).padStart(2, "0")}`;
  return day > 0 ? `${text} (+${day})` : text;
}

/** 485 → "8h 05m"; 0 → "0h 00m". */
export function formatDuration(minutes: number): string {
  const sign = minutes < 0 ? "−" : "";
  const value = Math.abs(Math.round(minutes));
  return `${sign}${Math.floor(value / 60)}h ${String(value % 60).padStart(2, "0")}m`;
}

/** Hours to one decimal: 485 → "8.1". */
export const formatHours = (minutes: number) => (Math.round((minutes / 60) * 10) / 10).toFixed(1);

/** A percentage, or "—" when there is nothing to divide by. */
export const formatPercent = (value: number | null) => (value === null ? "—" : `${value.toFixed(1)}%`);

export function formatDate(iso: string, withWeekday = false): string {
  const [year, month, day] = iso.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${withWeekday ? `${weekday} ` : ""}${day} ${MONTHS[month - 1]} ${year}`;
}
export const formatShortDate = (iso: string) => {
  const [, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
};
export const weekdayName = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
};

/** Parses "HH:MM" into minutes; returns null for invalid input. */
export function parseClock(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

/** The dataset's snapshot, e.g. "Wed 25 Nov 2026, 14:30". */
export const SNAPSHOT_TEXT = `${formatDate(DEMO_DATE, true)}, ${formatClock(NOW_MINUTES)}`;
