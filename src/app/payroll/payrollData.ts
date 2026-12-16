// Payroll sample data, taken from the Figma Payroll design (file 8TFODZCi8a1Eg06d4t0VSZ, Payments section, branded
// MyXalary). Records are session-only demo data: they are not the employee or salary records of the Admin Workspace,
// and nothing here is sent anywhere. Where the design contradicts itself the values follow the drawing and the
// difference is listed in the module report (for example Net Salary drawn higher than Gross Salary).
import { useSyncExternalStore } from "react";
import { newId } from "../volunteering/volunteeringData";

export type ApprovalStatus = "Approved" | "Active" | "Rejected";
export type PaymentStatus = "Paid" | "Not Paid";
export type PayrollKind = "payroll" | "thirteenth" | "non-payroll";
export type PayrollRecord = {
  id: string; kind: PayrollKind; month: string; gross: number | null; net: number | null; amount: number | null;
  status: ApprovalStatus; paymentStatus: PaymentStatus; created: string;
  /** Set on payrolls made with a wizard in this session. */
  draft?: { year: string; month: string; scheme?: string; paymentDate: string; instant: boolean; employees: string[]; description?: string; file?: string };
};
export type SalaryScheme = { id: string; name: string; type: string; created: string; draft?: SchemeDraft };
export type BudgetItem = { id: string; description: string; amount: number };
export type LogStatus = "Completed" | "on-hold" | "Ongoing";
export type PaymentLogItem = { id: string; amount: number; status: LogStatus; beneficiary: string; description: string; date: string };
export type TransactionType = "Topup" | "Credit" | "Debit";
export type Transaction = { id: string; amount: number; description: string; type: TransactionType; balance: number | null; created: string; demo?: boolean };

// ─── Options drawn in the Figma dropdowns ─────────────────────────────────────
export const YEARS = ["2023", "2024", "2025", "2026"];
export const MONTHS = ["May", "June", "July", "August"];
export const SCHEME_TYPES = ["Gross", "Basic", "Hourly", "Daily"];
export const TAX_OPTIONS = ["PAYE", "Withholding Tax 1%", "Withholding Tax 5%", "Withholding Tax 6%", "Withholding Tax 10%"];
export const PENSION_OPTIONS = ["10% : 8%", "20% Employer's Contribution"];
export const BENEFICIARIES = ["Folarin Olugbade", "Olamide Jubril", "Lanre Oluwamidara", "Dare Olaeda"];
export const BANKS = ["Access", "Kuda", "GT Bank", "Zenith Bank"];
export const BRANCHES = ["Ikoyi"];
export const VARIANCE_MONTHS = ["April"];
export const VARIANCE_PAYROLLS = ["February Salary", "March Salary", "April Salary", "May Salary", "June Salary"];
export const AVAILABLE_BALANCE = "₦ 108,713,263.51";
export const LOREM = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incidor";
export const ATTACHMENT_EXAMPLE = "may-2023-payroll.xls";

// ─── Lists ────────────────────────────────────────────────────────────────────
const P = (month: string, status: ApprovalStatus, paymentStatus: PaymentStatus): Omit<PayrollRecord, "id"> =>
  ({ kind: "payroll", month, gross: 300000, net: 400000, amount: null, status, paymentStatus, created: "8/11/2022" });
const PAYROLLS = [
  P("April (2023)", "Approved", "Paid"), P("March (2023)", "Approved", "Paid"), P("February (2023)", "Active", "Paid"), P("January (2023)", "Approved", "Paid"),
  P("December (2022)", "Rejected", "Not Paid"), P("November (2022)", "Active", "Not Paid"), P("October (2022)", "Active", "Not Paid"), P("September (2022)", "Active", "Not Paid"),
  P("August (2022)", "Active", "Not Paid"), P("July (2022)", "Active", "Not Paid"), P("June (2022)", "Active", "Not Paid"), P("May (2022)", "Rejected", "Not Paid"),
].map((p, i) => ({ ...p, id: `pr${i + 1}` }));

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_STATUS: Array<[ApprovalStatus, PaymentStatus]> = [
  ["Approved", "Paid"], ["Approved", "Paid"], ["Active", "Paid"], ["Approved", "Paid"], ["Rejected", "Not Paid"], ["Active", "Not Paid"],
  ["Active", "Not Paid"], ["Active", "Not Paid"], ["Active", "Not Paid"], ["Active", "Not Paid"], ["Active", "Not Paid"], ["Rejected", "Not Paid"],
];
const monthly = (kind: PayrollKind, prefix: string): PayrollRecord[] => MONTH_NAMES.map((month, i) =>
  ({ id: `${prefix}${i + 1}`, kind, month, gross: null, net: null, amount: 300000, status: MONTH_STATUS[i][0], paymentStatus: MONTH_STATUS[i][1], created: "8/11/2022" }));

const SCHEMES: SalaryScheme[] = PAYROLLS.map((p, i) => ({ id: `ss${i + 1}`, name: p.month, type: "Gross", created: "22/05/2023" }));

const BUDGET_ROWS: Array<[string, number]> = [
  ["Food", 23000], ["House", 12000], ["Health", 46000], ["Leave", 11000], ["Requisitions", 19000], ["Training", 35000], ["Courses", 23500], ["Administration", 26095],
  ["Logistics", 32490], ["Operations", 23000], ["Sales", 23000], ["Imprest", 12000], ["Cleaning", 11000], ["Air-Conditioning", 46000], ["Security", 32490],
];
const BUDGET: BudgetItem[] = BUDGET_ROWS.map(([description, amount], i) => ({ id: `b${i + 1}`, description, amount }));
const LOG_STATUSES: LogStatus[] = ["Completed", "on-hold", "Ongoing"];
const PAYMENT_LOG: PaymentLogItem[] = BUDGET_ROWS.map(([, amount], i) => ({ id: `pl${i + 1}`, amount, status: LOG_STATUSES[i % 3], beneficiary: "ooseni@atb.tech", description: "N/A", date: "May 23, 2023" }));
const TRANSACTIONS: Transaction[] = (["Topup", "Credit", "Debit", "Credit", "Debit"] as TransactionType[]).map((type, i) =>
  ({ id: `tx${i + 1}`, amount: 300000, description: "Bank Transfer Fee", type, balance: 300000, created: "8/11/2022" }));
/** Transactions summary as drawn (5 / 1 / 2 / 2, ₦5,458,500.00 Total Spent). */
export const TRANSACTION_METRICS = { total: 5, topup: 1, transfer: 2, withdraw: 2, spent: "₦5,458,500.00" };

// ─── Wizard tables ────────────────────────────────────────────────────────────
export type PayEmployee = { name: string; gross: number; net: number; bonus: number; deduction: number; tax: number; pension: number; employerPension: number };
const E = (name: string): PayEmployee => ({ name, gross: 300000, net: 280000, bonus: 50000, deduction: 5000, tax: 1000, pension: 0, employerPension: 0 });
/** Create Payroll step 3 lists these five people; step 2 draws Olamide Jubril, Folarin Olugbade and then repeats Adeniyi Osomo. */
export const EMPLOYEES: PayEmployee[] = ["Olamide Jubril", "Folarin Olugbade", "Adeniyi Osomo", "Babajide Obisanya", "Joel Adesanya"].map(E);
/** Step 3 draws a ₦8,000.00 bonus (step 2 draws ₦50,000.00); kept as drawn. */
export const STEP3_BONUS = 8000;
/** Totals drawn on step 3 and step 4; the design does not say how they are worked out. */
export const DRAWN_TOTAL_SALARY = 300000;
export const DRAWN_PAYMENT_DATE = "26/02/2023 - 26/02/2023";
export const PAY_COLUMNS = ["Gross Amount", "Net Amount", "Bonus", "Deduction", "Tax", "Pension", "Employer Pension"] as const;
export type PayColumn = typeof PAY_COLUMNS[number];
export const payValue = (e: PayEmployee, column: PayColumn) => ({ "Gross Amount": e.gross, "Net Amount": e.net, Bonus: e.bonus, Deduction: e.deduction, Tax: e.tax, Pension: e.pension, "Employer Pension": e.employerPension }[column]);
/** Payroll Variance View: each person twice, May 2023 against April 2023. */
export const VARIANCE_PEOPLE = ["Olamide Jubril", "Leko Masun", "Fred Mago", "Dare Siwaju", "Fred Jagunlo", "Rerin Gbadun"];
/** Non-payroll step 2 columns and values as drawn. */
export const NON_PAYROLL_ROWS = EMPLOYEES.map((e, i) => ({ name: e.name, amount: 300000, bank: "Sparkle MFB", code: "51320", account: "3123456789", accountName: "N/A", remark: i % 2 ? "Excellent" : "Good", idNo: "N/A", reason: i % 2 ? "Holiday" : "Training" }));

// ─── View pages (figures drawn for April (2023)) ─────────────────────────────
export const VIEW_FIGURES = {
  payroll: [["Total Selections", "6"], ["Total Gross Salary", "₦1,126,090"], ["Total Net Salary", "₦8,946,090"], ["Payment Date", "May 20, 2023"], ["Total Tax", "₦77,126.81"], ["Employee Pension", "₦36,127.00"], ["Employer Pension", "₦45,950.00"], ["Charges", "₦5,500.00"]],
  thirteenth: [["Total Selections", "6"], ["Total 13-Month Amount", "₦1,126,090"], ["Payment Date", "May 20, 2023"], ["Total Tax", "₦77,126.81"], ["Charges", "₦5,500.00"]],
  "non-payroll": [["Total Selections", "6"], ["Total Non Payroll Amount", "₦1,126,090"], ["Payment Date", "May 20, 2023"], ["Charges", "₦5,500.00"]],
} as const;
export const BREAKDOWN_ROWS = [["2023", 20567], ["2022", 61880], ["2022", 44000]] as const;
export const AUDIT_ENTRY = "Odunola Susanna created payroll for May, 2023 on May 19, 2023, 12:26:11 PM. The Workflow Stage is CREATE PAYROLL.";

// ─── Salary scheme draft ──────────────────────────────────────────────────────
export type SchemeItem = { id: string; name: string; percent: string };
export type SchemeDraft = {
  name: string; derivedFrom: string; taxOn: boolean; tax: string; pensionOn: boolean; pension: string; items: SchemeItem[];
  leaveOn: boolean; leave: string; leavePay: string; medicalOn: boolean; medical: string; medicalPay: string; nhf: boolean; nhis: boolean; nsitf: boolean;
  nonMonthly: SchemeItem[];
};
export const emptySchemeDraft = (): SchemeDraft => ({
  name: "", derivedFrom: "Gross", taxOn: false, tax: "", pensionOn: false, pension: "",
  items: [{ id: "basic", name: "Basic", percent: "0" }, { id: "transport", name: "Transport", percent: "0" }, { id: "housing", name: "Housing", percent: "0" }],
  leaveOn: false, leave: "0", leavePay: "Pay With Payroll", medicalOn: false, medical: "0", medicalPay: "Pay With Payroll", nhf: false, nhis: false, nsitf: false, nonMonthly: [],
});

// ─── Formatting ───────────────────────────────────────────────────────────────
export const naira = (value: number | null | undefined, decimals = true) =>
  (value === null || value === undefined || Number.isNaN(value) ? "N/A" : `₦${value.toLocaleString("en-NG", decimals ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : undefined)}`);
/** Dates as drawn in the lists (8/11/2022: month/day/year without leading zeros). */
export const listDate = (d = new Date()) => `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
export const isoToDrawn = (iso: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ""; const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
export const kindLabel: Record<PayrollKind, string> = { payroll: "Payroll", thirteenth: "13th Month", "non-payroll": "Non Payroll" };

// ─── Session store ────────────────────────────────────────────────────────────
export type PayrollState = { payrolls: PayrollRecord[]; thirteenth: PayrollRecord[]; nonPayroll: PayrollRecord[]; schemes: SalaryScheme[]; budget: BudgetItem[]; paymentLog: PaymentLogItem[]; transactions: Transaction[] };
const INITIAL: PayrollState = { payrolls: PAYROLLS, thirteenth: monthly("thirteenth", "tm"), nonPayroll: monthly("non-payroll", "np"), schemes: SCHEMES, budget: BUDGET, paymentLog: PAYMENT_LOG, transactions: TRANSACTIONS };
const STORAGE_KEY = "notchhr-payroll-v1";
const load = (): PayrollState => { try { const saved = sessionStorage.getItem(STORAGE_KEY); return saved ? { ...INITIAL, ...JSON.parse(saved) } : INITIAL; } catch { return INITIAL; } };
let state = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const commit = (next: Partial<PayrollState>) => {
  state = { ...state, ...next };
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable: records stay for this page only */ }
  listeners.forEach(listener => listener());
};
export const usePayroll = () => useSyncExternalStore(subscribe, () => state, () => state);
export const getPayroll = () => state;
const listKey: Record<PayrollKind, "payrolls" | "thirteenth" | "nonPayroll"> = { payroll: "payrolls", thirteenth: "thirteenth", "non-payroll": "nonPayroll" };
export const recordsOf = (s: PayrollState, kind: PayrollKind) => s[listKey[kind]];
export const findRecord = (kind: PayrollKind, id: string) => recordsOf(state, kind).find(r => r.id === id);
export const findRecordByMonth = (s: PayrollState, month: string) => s.payrolls.find(r => r.month === month);

export const payrollActions = {
  /** Finish on a wizard: the new payroll goes to the top of its history with the first status drawn for new rows. */
  addRecord(kind: PayrollKind, draft: NonNullable<PayrollRecord["draft"]>) {
    const id = newId(kind === "payroll" ? "pr" : kind === "thirteenth" ? "tm" : "np");
    // Payroll History rows read "April (2023)"; the 13th Month and Non Payroll lists show the month only.
    const month = kind === "payroll" ? `${draft.month} (${draft.year})` : draft.month;
    const record: PayrollRecord = { id, kind, month, gross: null, net: null, amount: null, status: "Active", paymentStatus: "Not Paid", created: listDate(), draft };
    commit({ [listKey[kind]]: [record, ...recordsOf(state, kind)] } as Partial<PayrollState>);
    return id;
  },
  deleteRecord(kind: PayrollKind, id: string) { commit({ [listKey[kind]]: recordsOf(state, kind).filter(r => r.id !== id) } as Partial<PayrollState>); },
  addScheme(draft: SchemeDraft) {
    const created = (() => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; })();
    commit({ schemes: [{ id: newId("ss"), name: draft.name.trim(), type: draft.derivedFrom, created, draft }, ...state.schemes] });
  },
  deleteScheme(id: string) { commit({ schemes: state.schemes.filter(s => s.id !== id) }); },
  addBudget(description: string, amount: number) { commit({ budget: [...state.budget, { id: newId("b"), description: description.trim(), amount }] }); },
  /** Transfer and Topup are demonstrations: they add a row marked as demo data and move no money. */
  addTransaction(type: TransactionType, amount: number, description: string) {
    commit({ transactions: [{ id: newId("tx"), amount, description, type, balance: null, created: listDate(), demo: true }, ...state.transactions] });
  },
  reset() { commit(INITIAL); },
};
