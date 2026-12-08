// Volunteering module data (existing experience at /volunteering). There is no Volunteering backend in
// this application, so records are kept in this browser session only (sessionStorage), like the other
// Admin Workspace session stores. Nothing is seeded: the Test environment shows every list empty.
import { useSyncExternalStore } from "react";
import type { Employee } from "../workforce";

export type Category = { id: string; name: string; description: string; active: boolean; createdAt: string };

/** "Create Volunteering Event": an event open to everyone eligible. */
export type VolunteeringEvent = {
  id: string; name: string; categoryId: string; eligibility: string; location: string; description: string;
  startDate: string; endDate: string; startTime: string; endTime: string; budgetedMinutes: number;
  draft: boolean; createdBy: string; createdAt: string;
};

/** "Create Event": an event for specific employees. One request row is kept per employee. */
export type EventRequest = {
  id: string; groupId: string; employeeId: number; name: string; categoryId: string; location: string; description: string;
  startDate: string; endDate: string; startTime: string; endTime: string; budgetedMinutes: number;
  status: "Draft" | "Approved"; source: "Admin"; createdBy: string; createdAt: string;
};

export type VolunteeringState = { categories: Category[]; events: VolunteeringEvent[]; requests: EventRequest[] };

const STORAGE_KEY = "notchhr-volunteering-v1";
const EMPTY: VolunteeringState = { categories: [], events: [], requests: [] };
const load = (): VolunteeringState => {
  try { const saved = sessionStorage.getItem(STORAGE_KEY); return saved ? { ...EMPTY, ...JSON.parse(saved) } : EMPTY; } catch { return EMPTY; }
};
let state = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
const snapshot = () => state;
const commit = (next: VolunteeringState) => { state = next; sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); listeners.forEach(listener => listener()); };
export const useVolunteering = () => useSyncExternalStore(subscribe, snapshot, snapshot);

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
/** The signed-in Admin Workspace user. The Test header shows the account owner. */
export const CURRENT_USER = "Admin";

export const volunteeringActions = {
  saveCategory(values: Pick<Category, "name" | "description" | "active">, id?: string) {
    commit({ ...state, categories: id ? state.categories.map(item => item.id === id ? { ...item, ...values } : item) : [...state.categories, { ...values, id: newId("cat"), createdAt: new Date().toISOString() }] });
  },
  deleteCategory(id: string) { commit({ ...state, categories: state.categories.filter(item => item.id !== id) }); },
  saveEvent(values: Omit<VolunteeringEvent, "id" | "createdAt" | "createdBy">, id?: string) {
    commit({ ...state, events: id ? state.events.map(item => item.id === id ? { ...item, ...values } : item) : [...state.events, { ...values, id: newId("vev"), createdBy: CURRENT_USER, createdAt: new Date().toISOString() }] });
  },
  deleteEvent(id: string) { commit({ ...state, events: state.events.filter(item => item.id !== id) }); },
  /** Creates (or replaces) the request rows of one "Create Event" submission. */
  saveRequestGroup(values: Omit<EventRequest, "id" | "groupId" | "employeeId" | "createdAt" | "createdBy" | "source">, employeeIds: number[], groupId?: string) {
    const existing = groupId ? state.requests.filter(item => item.groupId === groupId) : [];
    const id = groupId ?? newId("grp");
    const createdAt = existing[0]?.createdAt ?? new Date().toISOString();
    const rows: EventRequest[] = employeeIds.map(employeeId => ({ ...values, id: existing.find(item => item.employeeId === employeeId)?.id ?? newId("req"), groupId: id, employeeId, source: "Admin", createdBy: CURRENT_USER, createdAt }));
    commit({ ...state, requests: [...state.requests.filter(item => item.groupId !== id), ...rows] });
  },
  deleteRequestGroup(groupId: string) { commit({ ...state, requests: state.requests.filter(item => item.groupId !== groupId) }); },
};

export const categoryUsage = (current: VolunteeringState, categoryId: string) =>
  current.events.filter(item => item.categoryId === categoryId).length + new Set(current.requests.filter(item => item.categoryId === categoryId).map(item => item.groupId)).size;

// ─── Dates and formatting ─────────────────────────────────────────────────────
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (value: number) => String(value).padStart(2, "0");
export const todayIso = () => { const now = new Date(); return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; };
export const todayParts = () => { const [year, month] = todayIso().split("-").map(Number); return { year, monthIndex: month - 1 }; };
export const yearOptions = () => { const { year } = todayParts(); return [year - 2, year - 1, year, year + 1]; };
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
export const formatMinutes = (minutes: number) => {
  if (!minutes) return "0 minutes";
  const h = Math.floor(minutes / 60); const m = minutes % 60;
  return [h ? `${h} hr${h > 1 ? "s" : ""}` : "", m ? `${m} min${m > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ");
};
export const inMonth = (iso: string, year: number, monthIndex: number | null) => iso.startsWith(monthIndex === null ? `${year}` : `${year}-${pad(monthIndex + 1)}`);

/** Event status worked out from the dates; drafts stay drafts. */
export function eventStatus(item: { draft?: boolean; status?: string; startDate: string; endDate: string }, today = todayIso()) {
  if (item.draft || item.status === "Draft") return "Draft";
  if (item.endDate < today) return "Completed";
  if (item.startDate > today) return "Upcoming";
  return "In Progress";
}

// ─── Eligibility (same options as other Admin Workspace assignment fields) ────
export const ALL_EMPLOYEES = "all";
export const eligibilityLabel = (value: string) => {
  if (!value || value === ALL_EMPLOYEES) return "All Employees";
  const [kind, ...rest] = value.split(":");
  return `${kind === "department" ? "Department" : "Branch"}: ${rest.join(":")}`;
};
export function eligibilityOptions(employees: readonly Employee[]) {
  const departments = [...new Set(employees.map(employee => employee.department))].sort();
  const branches = [...new Set(employees.map(employee => employee.branch))].sort();
  return [{ value: ALL_EMPLOYEES, label: "All Employees" }, ...departments.map(name => ({ value: `department:${name}`, label: `Department: ${name}` })), ...branches.map(name => ({ value: `branch:${name}`, label: `Branch: ${name}` }))];
}

// ─── Export as xlsx (no extra dependency: a stored ZIP with one worksheet) ─────
const encoder = new TextEncoder();
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (data: Uint8Array) => { let crc = 0xffffffff; for (const byte of data) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0; };
const le = (value: number, bytes: number) => Array.from({ length: bytes }, (_, index) => (value >>> (index * 8)) & 0xff);
const join = (parts: Uint8Array[]) => { const out = new Uint8Array(parts.reduce((t, p) => t + p.length, 0)); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; }); return out; };
function zip(files: Array<{ name: string; content: string }>) {
  const locals: Uint8Array[] = []; const centrals: Uint8Array[] = []; let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name); const data = encoder.encode(file.content); const crc = crc32(data);
    const local = join([new Uint8Array([...le(0x04034b50, 4), ...le(20, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(crc, 4), ...le(data.length, 4), ...le(data.length, 4), ...le(name.length, 2), ...le(0, 2)]), name, data]);
    centrals.push(join([new Uint8Array([...le(0x02014b50, 4), ...le(20, 2), ...le(20, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(crc, 4), ...le(data.length, 4), ...le(data.length, 4), ...le(name.length, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 4), ...le(offset, 4)]), name]));
    locals.push(local); offset += local.length;
  }
  const local = join(locals); const central = join(centrals);
  return join([local, central, new Uint8Array([...le(0x06054b50, 4), ...le(0, 2), ...le(0, 2), ...le(files.length, 2), ...le(files.length, 2), ...le(central.length, 4), ...le(local.length, 4), ...le(0, 2)])]);
}
const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const column = (index: number) => { let n = index + 1; let s = ""; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };

/** Builds the workbook bytes; exported separately so it can be checked. */
export function buildXlsx(sheetName: string, rows: Array<Array<string | number>>) {
  const sheet = rows.map((row, r) => `<row r="${r + 1}">${row.map((cell, c) => typeof cell === "number" ? `<c r="${column(c)}${r + 1}"><v>${cell}</v></c>` : `<c r="${column(c)}${r + 1}" t="inlineStr"><is><t>${xml(cell)}</t></is></c>`).join("")}</row>`).join("");
  return zip([
    { name: "[Content_Types].xml", content: `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>` },
    { name: "_rels/.rels", content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { name: "xl/workbook.xml", content: `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xml(sheetName.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>` },
    { name: "xl/worksheets/sheet1.xml", content: `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheet}</sheetData></worksheet>` },
  ]);
}
export function downloadXlsx(fileName: string, sheetName: string, rows: Array<Array<string | number>>) {
  const url = URL.createObjectURL(new Blob([buildXlsx(sheetName, rows)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = fileName; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
