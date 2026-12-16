// ─── Payroll Concept: employee pay records ────────────────────────────────────
// One pay record per employee per month, from the employee directory's own payroll rule (workforce.ts payrollFor):
// everyone on record at month end with annual pay above zero (Fulltime; Outsourced staff are paid by their vendor),
// monthly gross = annual pay ÷ 12 × the year's pay index. Totals therefore equal the Admin Dashboard's payroll
// figures. Failed payments use payrollFor's monthly count; which people's payments failed is demo seeding.
// No net pay, deductions, tax or bank details are calculated: those rules are not specified.
import { TODAY, chance, earlier, headcountOn, monthEnd, payIndexFor, payrollFor, type Employee } from "../workforce";

export type PayStatus = "Paid" | "Failed";
export type PayRecord = {
  id: string; employeeId: number; year: number; month: number; key: string;
  /** Last day of the pay month (or today for the current month): the date the global filter uses. */
  periodEnd: string; gross: number; status: PayStatus;
};

/** Pay records start with the first year that has a pay index in workforce.ts. */
export const FIRST_PAY_YEAR = 2024;
const LAST = { year: Number(TODAY.slice(0, 4)), month: Number(TODAY.slice(5, 7)) - 1 };
export const monthKeyOf = (year: number, month: number) => `${year}-${String(month + 1).padStart(2, "0")}`;

const byMonth = new Map<string, PayRecord[]>();
function build(year: number, month: number): PayRecord[] {
  const key = monthKeyOf(year, month);
  const cached = byMonth.get(key);
  if (cached) return cached;
  const periodEnd = earlier(monthEnd(year, month), TODAY);
  const payees = headcountOn(periodEnd).filter(employee => employee.annualPay > 0);
  const failedCount = payrollFor(year, month).failed;
  const failed = new Set([...payees].sort((a, b) => chance("pay-failed", year, month, a.id) - chance("pay-failed", year, month, b.id)).slice(0, failedCount).map(e => e.id));
  const index = payIndexFor(year);
  const records = payees.map(employee => ({
    id: `PAY-${key}-${employee.id}`, employeeId: employee.id, year, month, key, periodEnd,
    gross: employee.annualPay / 12 * index, status: failed.has(employee.id) ? "Failed" as const : "Paid" as const,
  }));
  byMonth.set(key, records);
  return records;
}

/** Every pay month from January 2024 to the current month, oldest first. */
export const PAY_MONTHS = (() => {
  const months: Array<{ year: number; month: number; key: string }> = [];
  for (let year = FIRST_PAY_YEAR; year <= LAST.year; year += 1) for (let month = 0; month < 12; month += 1) {
    if (year === LAST.year && month > LAST.month) break;
    months.push({ year, month, key: monthKeyOf(year, month) });
  }
  return months;
})();

export const payRecordsForMonth = (year: number, month: number) => (year < FIRST_PAY_YEAR || year * 12 + month > LAST.year * 12 + LAST.month ? [] : build(year, month));
let all: PayRecord[] | null = null;
export const allPayRecords = () => (all ??= PAY_MONTHS.flatMap(m => build(m.year, m.month)));

/** Pay records for one employee, newest first (used by the employee profile). */
export const payRecordsFor = (employeeId: number) => allPayRecords().filter(r => r.employeeId === employeeId).sort((a, b) => b.key.localeCompare(a.key));
export const payrollPersonPath = (employeeId: number) => `/payroll/concept/employee-pay?employee=${employeeId}`;

/** Total that matches workforce payrollFor (rounded once). */
export const totalGross = (records: readonly PayRecord[]) => Math.round(records.reduce((s, r) => s + r.gross, 0));
export const payeeIsFulltime = (employee: Employee) => employee.annualPay > 0;

export const formatNaira = (value: number) => `₦${Math.round(value).toLocaleString("en-NG")}`;
export const compactNaira = (value: number) =>
  value >= 1e9 ? `₦${(value / 1e9).toFixed(2)}B` : value >= 1e6 ? `₦${(value / 1e6).toFixed(1)}M` : value >= 1e3 ? `₦${(value / 1e3).toFixed(0)}K` : `₦${Math.round(value)}`;
