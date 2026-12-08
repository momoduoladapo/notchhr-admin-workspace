// Individual Bonus, Deduction, Benefit and Tax Relief records. Manual entries and spreadsheet
// imports are saved here in the same shape, and the list pages and the employee profile read
// from here. Employee-level counts and totals are always worked out from the individual records.
// Stored in this browser session, like the other Admin Workspace data.
import { useSyncExternalStore } from "react";
import { EMPLOYEES, fullName, type Employee } from "./workforce";

export type CompensationKind = "bonuses" | "deductions" | "tax-relief" | "benefits";

export type CompensationRecord = {
  id: string;
  employeeId: number;
  employeeName: string;
  department: string;
  /** Bonus, deduction, relief or benefit type. Empty when not recorded. */
  type: string;
  /** Amount in kobo. */
  amountKobo: number;
  startDate?: string;
  endDate?: string;
  taxYear?: string;
  reference?: string;
  provider?: string;
  reason?: string;
  /** Bonuses only: whether the bonus is taxable. Undefined when not recorded. */
  taxable?: boolean;
  /** Bonuses only: the debit general ledger code, when recorded. */
  debitGlCode?: string;
  /** Tax Relief only: the supporting document attached to this record. */
  evidence?: EvidenceFile;
  source: "Manual" | "Spreadsheet";
  fileName?: string;
  /**
   * Set on a historical total: one amount recorded for this many items, with no detail for the individual items.
   * Counts as that many items in the employee's count. Not split into separate records.
   */
  historicalCount?: number;
  createdAt: string;
  updatedAt?: string;
};

/** A supporting document attached to one record. The file itself is kept by id (see storeEvidence). */
export type EvidenceFile = { id: string; name: string; type: string; size: number; uploadedAt: string };

export type ImportedFile = { fingerprint: string; fileName: string; importedAt: string; count: number };

const KINDS: CompensationKind[] = ["bonuses", "deductions", "tax-relief", "benefits"];
const storageKey = (kind: CompensationKind) => `notchhr-compensation-${kind}-v3`;
// Version 2 split historical totals evenly into separate records; those are merged back into one total on load.
const SPLIT_KEY = (kind: CompensationKind) => `notchhr-compensation-${kind}-v2`;
const IMPORTS_KEY = "notchhr-compensation-imports-v1";
// Earlier per-employee totals saved by the list pages in this session.
const LEGACY_KEYS: Record<CompensationKind, { key: string; count: string; amount: string }> = {
  bonuses: { key: "notchhr-bonus-records-v1", count: "bonusCount", amount: "amountEarned" },
  deductions: { key: "notchhr-deduction-records-v1", count: "deductionCount", amount: "totalDeduction" },
  "tax-relief": { key: "notchhr-tax-relief-records-v1", count: "reliefCount", amount: "amountEarned" },
  benefits: { key: "notchhr-benefit-records-v1", count: "benefitCount", amount: "amountEarned" },
};

type Total = { employee: Employee; count: number; amountNaira: number; reason?: string };
const rounded = (amount: number) => Math.round(amount / 1000) * 1000;
const fulltime = EMPLOYEES.filter(employee => employee.category === "Fulltime");
// The starting records the list pages have always shown, as per-employee totals.
const STARTING_TOTALS: Record<CompensationKind, Total[]> = {
  bonuses: fulltime.filter((_, index) => index % 14 === 2).slice(0, 11).map((employee, index) => ({ employee, count: 1 + (index % 3 === 0 ? 1 : 0), amountNaira: rounded(employee.annualPay * 0.04) })),
  deductions: fulltime.filter((_, index) => index % 14 === 5).slice(0, 11).map((employee, index) => ({ employee, count: 2 + (index % 4), amountNaira: rounded(employee.annualPay * 0.095) })),
  "tax-relief": fulltime.filter((_, index) => index % 14 === 11).slice(0, 11).map((employee, index) => ({ employee, count: 1 + (index % 2), amountNaira: rounded(employee.annualPay * 0.03) })),
  benefits: fulltime.filter((_, index) => index % 18 === 8).slice(0, 8).map((employee, index) => ({ employee, count: 1 + (index % 3), amountNaira: rounded(employee.annualPay * 0.06) })),
};

/** A per-employee total is kept as one historical total with its recorded count. It is never split into items. */
function historicalTotal(kind: CompensationKind, total: Total, index: number): CompensationRecord {
  return {
    id: `${kind}-total-${index + 1}`,
    employeeId: total.employee.id,
    employeeName: fullName(total.employee),
    department: total.employee.department,
    type: "",
    amountKobo: Math.round(total.amountNaira * 100),
    reason: total.reason,
    source: "Manual",
    createdAt: "",
    historicalCount: Math.max(1, Math.floor(total.count)),
  };
}

/** Records saved by version 2: evenly split pieces of a historical total are merged back into that total. */
function mergeSplitRecords(kind: CompensationKind, stored: CompensationRecord[]): CompensationRecord[] {
  const pattern = new RegExp(`^${kind}-(\\d+)-(\\d+)$`);
  const merged = new Map<string, CompensationRecord>();
  const result: CompensationRecord[] = [];
  stored.forEach(record => {
    const match = pattern.exec(record.id);
    // A piece someone edited is kept as they saved it.
    if (!match || record.updatedAt || record.createdAt) { result.push(record); return; }
    const key = `${record.employeeId}-${match[1]}`;
    const total = merged.get(key);
    if (total) { total.amountKobo += record.amountKobo; total.historicalCount = (total.historicalCount ?? 1) + 1; return; }
    const first: CompensationRecord = { ...record, id: `${kind}-total-${match[1]}`, historicalCount: 1 };
    merged.set(key, first);
    result.push(first);
  });
  return result;
}

function legacyTotals(kind: CompensationKind): Total[] | null {
  try {
    const legacy = LEGACY_KEYS[kind];
    const stored = JSON.parse(sessionStorage.getItem(legacy.key) ?? "null");
    if (!Array.isArray(stored)) return null;
    const byName = new Map(EMPLOYEES.map(employee => [fullName(employee), employee]));
    return stored.flatMap((row: Record<string, unknown>) => {
      const employee = byName.get(String(row.employeeName ?? ""));
      const amount = Number(String(row[legacy.amount] ?? "").replace(/[,\s₦]/g, ""));
      if (!employee || !Number.isFinite(amount)) return [];
      return [{ employee: { ...employee, department: String(row.department ?? employee.department) }, count: Number(row[legacy.count]) || 1, amountNaira: amount, reason: typeof row.reason === "string" && row.reason ? row.reason : undefined }];
    });
  } catch {
    return null;
  }
}

const validRecords = (value: unknown): CompensationRecord[] | null =>
  Array.isArray(value) ? value.filter(record => record && typeof record.id === "string" && Number.isFinite(record.amountKobo)) : null;

function load(kind: CompensationKind): CompensationRecord[] {
  if (typeof sessionStorage === "undefined") return STARTING_TOTALS[kind].map((total, index) => historicalTotal(kind, total, index));
  const read = (key: string) => { try { return validRecords(JSON.parse(sessionStorage.getItem(key) ?? "null")); } catch { return null; } };
  const current = read(storageKey(kind));
  if (current) return current;
  const split = read(SPLIT_KEY(kind));
  const totals = split ? null : legacyTotals(kind) ?? STARTING_TOTALS[kind];
  const records = split ? mergeSplitRecords(kind, split) : totals!.map((total, index) => historicalTotal(kind, total, index));
  // Saved straight away, so earlier per-employee totals are converted only once.
  try { sessionStorage.setItem(storageKey(kind), JSON.stringify(records)); } catch { /* storage unavailable */ }
  return records;
}

let state = Object.fromEntries(KINDS.map(kind => [kind, load(kind)])) as Record<CompensationKind, CompensationRecord[]>;
let imports: Record<string, ImportedFile[]> = (() => {
  try { return typeof sessionStorage === "undefined" ? {} : JSON.parse(sessionStorage.getItem(IMPORTS_KEY) ?? "{}") ?? {}; } catch { return {}; }
})();
const listeners = new Set<() => void>();

function commit(kind: CompensationKind, records: CompensationRecord[]) {
  state = { ...state, [kind]: records };
  try { sessionStorage.setItem(storageKey(kind), JSON.stringify(records)); } catch { /* storage unavailable */ }
  listeners.forEach(listener => listener());
}
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };

export function useCompensationRecords(kind: CompensationKind): CompensationRecord[] {
  return useSyncExternalStore(subscribe, () => state[kind], () => state[kind]);
}

let sequence = 0;
const newId = (kind: CompensationKind) => `${kind}-${Date.now().toString(36)}-${(sequence += 1).toString(36)}`;
const now = () => new Date().toISOString();

export function addCompensationRecords(kind: CompensationKind, records: Array<Omit<CompensationRecord, "id" | "createdAt">>) {
  const created = records.map(record => ({ ...record, id: newId(kind), createdAt: now() }));
  commit(kind, [...created, ...state[kind]]);
  return created;
}

export function updateCompensationRecord(kind: CompensationKind, id: string, values: Omit<CompensationRecord, "id" | "createdAt" | "source">) {
  const previous = state[kind].find(record => record.id === id);
  commit(kind, state[kind].map(record => record.id === id ? { ...record, ...values, updatedAt: now() } : record));
  // Replaced evidence is removed with the record change, so no orphaned file is kept.
  if (previous?.evidence && "evidence" in values && values.evidence?.id !== previous.evidence.id) removeEvidence(previous.evidence.id);
}

export function deleteCompensationRecord(kind: CompensationKind, id: string) {
  const record = state[kind].find(item => item.id === id);
  commit(kind, state[kind].filter(item => item.id !== id));
  // A deleted record's evidence goes with it.
  if (record?.evidence) removeEvidence(record.evidence.id);
}

// ─── Evidence files ─────────────────────────────────────────────────────────────────────────
// The file is read once and kept for this browser session: in memory, and in session storage
// when it fits. Records only hold the file's details, so lists stay small.
const evidenceKey = (id: string) => `notchhr-compensation-evidence-${id}`;
const evidenceFiles = new Map<string, string>();

/** Reads the chosen file and keeps it, returning the details to save on the record. */
export function storeEvidence(file: File): Promise<EvidenceFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("The file could not be read."));
    reader.onload = () => {
      const id = `evidence-${Date.now().toString(36)}-${(sequence += 1).toString(36)}`;
      const dataUrl = String(reader.result);
      evidenceFiles.set(id, dataUrl);
      try { sessionStorage.setItem(evidenceKey(id), dataUrl); } catch { /* too large for session storage: kept in memory for this visit */ }
      resolve({ id, name: file.name, type: file.type, size: file.size, uploadedAt: now() });
    };
    reader.readAsDataURL(file);
  });
}

/** The stored file as a data URL, or null when it is no longer available in this browser session. */
export function evidenceDataUrl(id: string): string | null {
  return evidenceFiles.get(id) ?? (typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(evidenceKey(id)));
}

export function removeEvidence(id: string) {
  evidenceFiles.delete(id);
  try { sessionStorage.removeItem(evidenceKey(id)); } catch { /* storage unavailable */ }
}

export function findImportedFile(kind: CompensationKind, fingerprint: string) {
  return (imports[kind] ?? []).find(item => item.fingerprint === fingerprint) ?? null;
}

export function recordImportedFile(kind: CompensationKind, file: ImportedFile) {
  imports = { ...imports, [kind]: [file, ...(imports[kind] ?? [])] };
  try { sessionStorage.setItem(IMPORTS_KEY, JSON.stringify(imports)); } catch { /* storage unavailable */ }
}

/** The same item recorded twice: same employee, type, amount and dates. */
export const duplicateKey = (record: Pick<CompensationRecord, "employeeId" | "type" | "amountKobo" | "startDate" | "endDate" | "taxYear" | "reference">) =>
  [record.employeeId, record.type.trim().toLowerCase(), record.amountKobo, record.startDate ?? "", record.endDate ?? "", record.taxYear ?? "", (record.reference ?? "").trim().toLowerCase()].join("|");

export type EmployeeTotal = { employeeId: number; employeeName: string; department: string; count: number; totalKobo: number; records: CompensationRecord[] };

/** How many items one record counts as: a historical total counts as the items it covers. */
export const recordItemCount = (record: CompensationRecord) => record.historicalCount ?? 1;

/** Employee-level count and total, worked out from the individual records. */
export function totalsByEmployee(records: CompensationRecord[]): EmployeeTotal[] {
  const totals = new Map<number, EmployeeTotal>();
  records.forEach(record => {
    const current = totals.get(record.employeeId) ?? { employeeId: record.employeeId, employeeName: record.employeeName, department: record.department, count: 0, totalKobo: 0, records: [] };
    current.count += recordItemCount(record);
    current.totalKobo += record.amountKobo;
    current.records.push(record);
    totals.set(record.employeeId, current);
  });
  return [...totals.values()];
}
