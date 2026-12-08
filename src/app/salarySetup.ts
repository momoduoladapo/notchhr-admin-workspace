// Setup Salary (Gross): salary items, statutory settings and the gross calculation.
// Amounts are worked out in kobo with BigInt, so very large salaries stay exact.
import { useSyncExternalStore } from "react";
import { divideRounded, parseKobo } from "./money";

export type SalaryFrequency = "Monthly" | "Quarterly" | "Bi Annually" | "Annually";
export type SalaryItemKey = "basic" | "transport" | "housing" | "leave" | "medical";

/** Payments per year for each frequency. */
export const PAYMENTS_PER_YEAR: Record<SalaryFrequency, bigint> = { Monthly: 12n, Quarterly: 4n, "Bi Annually": 2n, Annually: 1n };

/** The salary items and the frequencies each one offers. */
export const SALARY_ITEMS: ReadonlyArray<{ key: SalaryItemKey; label: string; frequencies: readonly SalaryFrequency[] }> = [
  { key: "basic", label: "Basic", frequencies: ["Monthly", "Quarterly", "Bi Annually", "Annually"] },
  { key: "transport", label: "Transport", frequencies: ["Monthly", "Quarterly", "Bi Annually", "Annually"] },
  { key: "housing", label: "Housing", frequencies: ["Monthly", "Quarterly", "Bi Annually", "Annually"] },
  { key: "leave", label: "Leave", frequencies: ["Monthly", "Annually"] },
  { key: "medical", label: "Medical", frequencies: ["Monthly", "Annually"] },
];

export type SalaryItemSetting = {
  /** Amount per payment, as typed (naira). */
  value: string;
  taxable: boolean;
  pensionable: boolean;
  notPayable: boolean;
  frequency: SalaryFrequency;
  derived: boolean;
  /**
   * Leave and Medical only: ticked to include the item. New setups start with both unticked, and their inputs open
   * when ticked. Setups saved before this flag existed have no value here and keep counting as they did.
   */
  enabled?: boolean;
};

/** Salary items that are unticked by default and must be ticked to be used. */
export const OPTIONAL_SALARY_ITEMS: readonly SalaryItemKey[] = ["leave", "medical"];
export const isSalaryItemEnabled = (key: SalaryItemKey, item: SalaryItemSetting) => !OPTIONAL_SALARY_ITEMS.includes(key) || item.enabled !== false;

export type SalarySetup = {
  country: "Nigeria";
  enableTax: boolean;
  taxType: "PAYE";
  enablePension: boolean;
  pensionTypeId: string;
  enableNHF: boolean;
  enableNHIS: boolean;
  enableNSITF: boolean;
  items: Record<SalaryItemKey, SalaryItemSetting>;
  /**
   * Other Allowances from the salary saved before Setup Salary (Gross), per month, in kobo. Kept exactly as it was,
   * separate from the five salary items, and counted in the gross once (as it was before). No statutory settings.
   * Missing on setups saved before this field existed: their earlier Other Allowances were not kept, so it counts as 0.
   */
  legacyOtherMonthlyKobo?: string;
  /** Saved totals in kobo, as strings because they can exceed the safe integer range. */
  monthlyGrossKobo: string;
  annualGrossKobo: string;
};

export const blankItem = (value = ""): SalaryItemSetting => ({ value, taxable: false, pensionable: false, notPayable: false, frequency: "Monthly", derived: false });

export type SalaryTotals = {
  /** Annual amount of each item in kobo (0 when Not Payable). */
  perItem: Record<SalaryItemKey, bigint>;
  /** Annual amount of the five salary items. */
  itemsAnnual: bigint;
  /** Existing Other Allowances, per month and per year. */
  legacyMonthly: bigint;
  legacyAnnual: bigint;
  annual: bigint;
  monthly: bigint;
  invalid: SalaryItemKey[];
};

/**
 * PROVISIONAL (to be checked against the Test system): each payable item's amount × its payments per year,
 * and Monthly Gross = that annual amount ÷ 12, rounded to the kobo.
 * Items marked Not Payable keep their values and settings but are left out of the gross.
 * Existing Other Allowances (monthly) are added once: × 12 to the annual, as-is to the monthly, as before.
 * Derived Value does not change any amount. No tax, pension, NHF, NHIS or NSITF amounts are calculated.
 */
export function calculateSalary(items: Record<SalaryItemKey, SalaryItemSetting>, legacyMonthly = 0n): SalaryTotals {
  const perItem = {} as Record<SalaryItemKey, bigint>;
  const invalid: SalaryItemKey[] = [];
  let annual = 0n;
  SALARY_ITEMS.forEach(({ key, frequencies }) => {
    const item = items[key];
    // An unticked Leave or Medical item keeps its typed value but is not counted (and not checked).
    if (!isSalaryItemEnabled(key, item)) { perItem[key] = 0n; return; }
    const text = item.value.trim();
    const amount = text ? parseKobo(text) : 0n;
    if (amount === null) { invalid.push(key); perItem[key] = 0n; return; }
    const frequency = frequencies.includes(item.frequency) ? item.frequency : "Monthly";
    perItem[key] = item.notPayable ? 0n : amount * PAYMENTS_PER_YEAR[frequency];
    annual += perItem[key];
  });
  return { perItem, itemsAnnual: annual, legacyMonthly, legacyAnnual: legacyMonthly * 12n, annual: annual + legacyMonthly * 12n, monthly: divideRounded(annual, 12n) + legacyMonthly, invalid };
}

/**
 * Values for the existing salary record's monthly fields. Basic, Housing and Transport are each item's own monthly
 * equivalent; Other keeps the existing Other Allowances unchanged. Nothing is moved between components.
 * Leave and Medical have no field there, so the gross is always read from the saved setup.
 */
export function compatibilityFields(totals: SalaryTotals) {
  const monthly = (key: SalaryItemKey) => divideRounded(totals.perItem[key], 12n);
  return { basic: monthly("basic"), housing: monthly("housing"), transport: monthly("transport"), other: totals.legacyMonthly };
}

// ─── Pension types ──────────────────────────────────────────────────────────────────────────

/**
 * A pension contribution type shown as "first% : second% Contribution", like the default "10% : 8% Contribution".
 * Which party each rate belongs to is not confirmed, so the rates are kept in display order only.
 */
export type PensionType = { id: string; firstRate: string; secondRate: string; custom: boolean; /** Display name when it is not "first% : second% Contribution". */ label?: string };
export const DEFAULT_PENSION_TYPE: PensionType = { id: "pension-10-8", firstRate: "10", secondRate: "8", custom: false };
/** Second built-in option under Enable Pension. Only the employer contributes (no second rate). */
export const EMPLOYER_20_PENSION_TYPE: PensionType = { id: "pension-20-employer", firstRate: "20", secondRate: "", custom: false, label: "20% Employer's Contributions" };
const BUILT_IN_PENSION_TYPES = [DEFAULT_PENSION_TYPE, EMPLOYER_20_PENSION_TYPE];
export const pensionTypeLabel = (type: Pick<PensionType, "firstRate" | "secondRate"> & { label?: string }) => type.label ?? `${type.firstRate}% : ${type.secondRate}% Contribution`;

const PENSION_KEY = "notchhr-pension-types-v1";
let pensionTypes: PensionType[] = (() => {
  try {
    const stored = typeof sessionStorage === "undefined" ? null : JSON.parse(sessionStorage.getItem(PENSION_KEY) ?? "null");
    // Types saved earlier in this session used employerRate/employeeRate for the same two rates.
    const custom = Array.isArray(stored) ? stored.filter(item => item && item.custom && typeof item.id === "string")
      .map((item: Record<string, string>) => ({ id: item.id, firstRate: String(item.firstRate ?? item.employerRate ?? ""), secondRate: String(item.secondRate ?? item.employeeRate ?? ""), custom: true })) : [];
    return [...BUILT_IN_PENSION_TYPES, ...custom];
  } catch {
    return [...BUILT_IN_PENSION_TYPES];
  }
})();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
function commitPensionTypes(next: PensionType[]) {
  pensionTypes = next;
  try { sessionStorage.setItem(PENSION_KEY, JSON.stringify(next.filter(item => item.custom))); } catch { /* storage unavailable */ }
  listeners.forEach(listener => listener());
}

export const usePensionTypes = () => useSyncExternalStore(subscribe, () => pensionTypes, () => pensionTypes);

export function addPensionType(firstRate: string, secondRate: string): PensionType {
  const type: PensionType = { id: `pension-${Date.now().toString(36)}`, firstRate, secondRate, custom: true };
  commitPensionTypes([...pensionTypes, type]);
  return type;
}

export function deletePensionType(id: string) {
  commitPensionTypes(pensionTypes.filter(item => item.id !== id || !item.custom));
}

/** A percentage from 0 to 100 with up to two decimal places, normalised ("08.50" → "8.5"), or null. */
export function parseRate(value: string): string | null {
  const text = value.trim().replace(/%$/, "");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return null;
  const number = Number(text);
  return number >= 0 && number <= 100 ? String(number) : null;
}
