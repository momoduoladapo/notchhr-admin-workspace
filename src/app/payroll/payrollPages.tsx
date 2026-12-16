// Payroll pages from Figma: Payroll History, 13th Month, Non Payroll, Salary Scheme, Payroll Budget,
// Transactions, Payment Log, and the View Payroll / View 13th Month / View Non Payroll pages (with the Payroll
// Variance View). The wizards and Create Salary Scheme are in payrollWizards.tsx.
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "../components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import type { ViewMode } from "../tokens";
import {
  BRANCHES, EMPLOYEES, PAY_COLUMNS, TRANSACTION_METRICS, VARIANCE_PEOPLE, VIEW_FIGURES,
  findRecord, naira, payValue, recordsOf, usePayroll, type BudgetItem, type PayColumn, type PayEmployee, type PaymentLogItem, type PayrollKind, type PayrollRecord, type SalaryScheme, type Transaction,
} from "./payrollData";
import type { PayrollDialog } from "./payrollDialogs";
import type { PayrollRoute } from "./payrollRoutes";
import {
  Card, DataTable, Figure, FOCUS, ListPager, ListToolbar, PageHead, PINK, Pill, PURPLE, SimpleSelect, TEXT, Toggle, amountSort, figureCols, pinkLightBtn, purpleBtn, usePayList,
  type Column, type ListConfig, type RowAction,
} from "./payrollUi";

export type PayrollPageProps = { viewMode: ViewMode; go: (route: PayrollRoute) => void; openDialog: (dialog: PayrollDialog) => void };

// ─── Header actions: "Other Payments" menu and Create Payroll ────────────────
export function OtherPayments({ go, openDialog }: Pick<PayrollPageProps, "go" | "openDialog">) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="h-8 gap-1 text-xs">Other Payments<ChevronDown className="size-3.5" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="font-['Poppins']">
        <DropdownMenuItem className="text-xs" onSelect={() => go({ page: "create", kind: "thirteenth" })}>13th Month</DropdownMenuItem>
        <DropdownMenuItem className="text-xs" onSelect={() => go({ page: "create", kind: "non-payroll" })}>Non-Payroll</DropdownMenuItem>
        <DropdownMenuItem className="text-xs" onSelect={() => openDialog({ kind: "audit" })}>View All Audits</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
const CreatePayroll = ({ go }: Pick<PayrollPageProps, "go">) => <Button type="button" size="sm" {...purpleBtn} onClick={() => go({ page: "create", kind: "payroll" })}>Create Payroll</Button>;

// ─── Dashboard: see payrollDashboard.tsx (Figma "New Payments Dashboard", node 193:66742) ───

// ─── Payroll History, 13th Month, Non Payroll ────────────────────────────────
const STATUS_FILTERS: ListConfig<PayrollRecord>["filters"] = [
  { label: "By Payment Status", options: ["Paid", "Not Paid"], match: (r, v) => r.paymentStatus === v },
  { label: "By Status", options: ["Approved", "Active", "Rejected"], match: (r, v) => r.status === v },
];
export function recordActions(kind: PayrollKind, go: PayrollPageProps["go"], openDialog: PayrollPageProps["openDialog"]): Array<RowAction<PayrollRecord>> {
  return [
    { label: "View", onSelect: r => go({ page: "view", kind, id: r.id }) },
    // The prototype opens a blank Create form for Edit and Clone; that is kept.
    { label: "Edit", onSelect: () => go({ page: "create", kind }) },
    { label: "Clone", onSelect: () => go({ page: "create", kind }) },
    { label: "Audit", onSelect: () => openDialog({ kind: "audit" }) },
    { label: "Export", onSelect: () => openDialog({ kind: "export" }) },
    { label: "Delete", onSelect: r => openDialog({ kind: "delete-record", record: kind, id: r.id, label: r.month }) },
  ];
}

export function RecordList({ kind, viewMode, go, openDialog }: PayrollPageProps & { kind: PayrollKind }) {
  const s = usePayroll();
  const rows = recordsOf(s, kind);
  const list = usePayList(rows, { search: r => `${r.month} ${r.status} ${r.paymentStatus}`, filters: STATUS_FILTERS });
  const title = kind === "payroll" ? "Payroll History" : kind === "thirteenth" ? "13th Month" : "Non Payroll";
  const columns: Array<Column<PayrollRecord>> = [
    { label: "Payroll Month", cell: r => <button type="button" className={`rounded text-left hover:underline ${FOCUS}`} onClick={() => go({ page: "view", kind, id: r.id })}>{r.month}</button> },
    ...(kind === "payroll"
      ? [{ label: "Gross Salary", cell: (r: PayrollRecord) => naira(r.gross) }, { label: "Net Salary", cell: (r: PayrollRecord) => naira(r.net) }]
      : [{ label: "Payment Amount", cell: (r: PayrollRecord) => naira(r.amount) }]),
    { label: "Status", cell: r => <Pill value={r.status} /> },
    { label: "Payment Status", cell: r => <Pill value={r.paymentStatus} /> },
    { label: "Date Created", cell: r => r.created },
  ];
  return (
    <Card label={title}>
      <PageHead title={title} viewMode={viewMode}>
        {kind === "payroll" ? <><OtherPayments go={go} openDialog={openDialog} /><CreatePayroll go={go} /></>
          : <Button type="button" size="sm" {...purpleBtn} onClick={() => go({ page: "create", kind })}>{kind === "thirteenth" ? "Create 13th Month" : "Create Non Payroll"}</Button>}
      </PageHead>
      <ListToolbar list={list} viewMode={viewMode} />
      <DataTable caption={title} rows={list.pageRows} columns={columns} actions={recordActions(kind, go, openDialog)} rowLabel={r => r.month} empty={`No ${title.toLowerCase()} records found`} />
      <ListPager list={list} label="records" />
    </Card>
  );
}

// ─── Salary Scheme ────────────────────────────────────────────────────────────
export function SchemeList({ viewMode, go, openDialog }: PayrollPageProps) {
  const { schemes } = usePayroll();
  const list = usePayList(schemes, { search: r => `${r.name} ${r.type}` });
  const columns: Array<Column<SalaryScheme>> = [{ label: "Scheme Name", cell: r => r.name }, { label: "Scheme Type", cell: r => r.type }, { label: "Date Created", cell: r => r.created }];
  const none = "The design does not say where this leads";
  return (
    <Card label="Salary Scheme">
      <PageHead title="Salary Scheme" viewMode={viewMode}><Button type="button" size="sm" {...purpleBtn} onClick={() => go({ page: "create-scheme" })}>Create Scheme</Button></PageHead>
      <ListToolbar list={list} viewMode={viewMode} />
      <DataTable caption="Salary schemes" rows={list.pageRows} columns={columns} rowLabel={r => r.name} empty="No salary schemes found" minWidth={560}
        actions={[{ label: "View", onSelect: () => undefined, disabled: true, hint: none }, { label: "Edit", onSelect: () => undefined, disabled: true, hint: none }, { label: "Delete", onSelect: r => openDialog({ kind: "delete-scheme", id: r.id, label: r.name }) }]} />
      <ListPager list={list} label="schemes" />
    </Card>
  );
}

// ─── Payroll Budget (heading and breadcrumb corrected from "Payroll History" / "Payment Log") ──
export function BudgetPage({ viewMode, openDialog }: PayrollPageProps) {
  const { budget } = usePayroll();
  const list = usePayList(budget, { search: r => r.description, filters: [amountSort<BudgetItem>("By Amount", r => r.amount)] });
  return (
    <Card label="Payroll Budget">
      <PageHead title="Payroll Budget" viewMode={viewMode}><Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "add-budget" })}>Create Budget</Button></PageHead>
      <ListToolbar list={list} viewMode={viewMode} />
      <DataTable caption="Payroll budget" numbered offset={list.offset} rows={list.pageRows} columns={[{ label: "Description", cell: r => r.description }, { label: "Amount", cell: r => naira(r.amount) }]} rowLabel={r => r.description} empty="No budget items found" minWidth={480}
        actions={[{ label: "Edit", onSelect: () => undefined, disabled: true, hint: "The design has no edit form for a budget item" }]} />
      <ListPager list={list} label="items" />
    </Card>
  );
}

// ─── Transactions ─────────────────────────────────────────────────────────────
export function TransactionsPage({ viewMode, openDialog }: PayrollPageProps) {
  const { transactions } = usePayroll();
  const list = usePayList(transactions, { search: r => `${r.description} ${r.type}`, filters: [{ label: "By Type", options: ["Topup", "Credit", "Debit"], match: (r, v) => r.type === v }] });
  const demoTopups = transactions.filter(t => t.demo && t.type === "Topup").length;
  const demoTransfers = transactions.filter(t => t.demo && t.type === "Debit").length;
  const columns: Array<Column<Transaction>> = [
    { label: "Amount", cell: r => naira(r.amount) }, { label: "Description", cell: r => r.description }, { label: "Type", cell: r => r.type },
    { label: "Balance", cell: r => naira(r.balance) }, { label: "Date Created", cell: r => r.created },
  ];
  return (
    <div className="grid gap-4">
      <Card label="Transactions summary">
        <PageHead title="Transactions" viewMode={viewMode}>
          <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "transfer" })}>Transfer/Withdraw</Button>
          <Button type="button" size="sm" {...pinkLightBtn} onClick={() => openDialog({ kind: "topup" })}>Topup</Button>
        </PageHead>
        <div className="grid gap-3" style={figureCols(viewMode, 5)}>
          <Figure label="Total Transactions" value={String(transactions.length)} />
          <Figure label="Total Topup" value={String(TRANSACTION_METRICS.topup + demoTopups)} />
          <Figure label="Total Transfer" value={String(TRANSACTION_METRICS.transfer + demoTransfers)} />
          <Figure label="Total Withdraw" value={String(TRANSACTION_METRICS.withdraw)} />
          <Figure label="Total Spent" value={TRANSACTION_METRICS.spent} tone="pink" />
        </div>
        <p className="mt-2 text-[10px]" style={{ color: TEXT }}>Total Spent is the figure drawn in the design. Transfers and topups made here are demonstrations: no money moves.</p>
      </Card>
      <Card label="Transactions">
        <ListToolbar list={list} viewMode={viewMode} />
        <DataTable caption="Transactions" rows={list.pageRows} columns={columns} rowLabel={r => `${r.type} ${naira(r.amount)} ${r.created}`} empty="No transactions found"
          actions={[{ label: "View", onSelect: r => openDialog({ kind: "transaction", id: r.id }) }, { label: "Report", onSelect: () => undefined, disabled: true, hint: "The design does not say where Report leads" }]} />
        <ListPager list={list} label="transactions" />
      </Card>
    </div>
  );
}

// ─── Payment Log ──────────────────────────────────────────────────────────────
export function PaymentLogPage({ viewMode, openDialog }: PayrollPageProps) {
  const { paymentLog } = usePayroll();
  const list = usePayList(paymentLog, {
    search: r => `${r.beneficiary} ${r.status} ${r.description}`,
    filters: [amountSort<PaymentLogItem>("By Amount", r => r.amount), { label: "By Status", options: ["Completed", "on-hold", "Ongoing"], match: (r, v) => r.status === v }, { label: "By Date", options: ["May 23, 2023"], match: (r, v) => r.date === v }],
  });
  const columns: Array<Column<PaymentLogItem>> = [
    { label: "Amount", cell: r => naira(r.amount) }, { label: "Status", cell: r => <Pill value={r.status} /> }, { label: "Beneficiary", cell: r => r.beneficiary },
    { label: "Description", cell: r => r.description }, { label: "Date", cell: r => r.date },
  ];
  return (
    <Card label="Payment Log">
      <PageHead title="Payment Log" viewMode={viewMode} />
      <ListToolbar list={list} viewMode={viewMode} />
      <DataTable caption="Payment log" numbered offset={list.offset} rows={list.pageRows} columns={columns} rowLabel={r => `payment ${naira(r.amount)} ${r.id}`} empty="No payments found"
        actions={[{ label: "Retry", onSelect: r => openDialog({ kind: "payment-log", action: "Retry", id: r.id }) }, { label: "Refund", onSelect: r => openDialog({ kind: "payment-log", action: "Refund", id: r.id }) }]} />
      <ListPager list={list} label="payments" />
    </Card>
  );
}

// ─── Employee tables (wizard step 2 and View Payroll), with column toggle and variance view ──
type EmployeeRow = PayEmployee & { id: string };
export const employeeRows = (names?: string[]): EmployeeRow[] => (names ? EMPLOYEES.filter(e => names.includes(e.name)) : EMPLOYEES).map(e => ({ ...e, id: e.name }));
const VARIANCE_LEGEND = (
  <div className="mb-3 rounded-md border border-border p-3 text-[11px]" style={{ color: TEXT }} role="note">
    <p className="font-semibold">Note:</p>
    <p>Payroll Variance View</p>
    <p><span className="font-semibold text-[var(--s-error)]">Red:</span> There has been a reduction in benefit value from previous payroll being compared</p>
    <p><span className="font-semibold text-[var(--s-success)]">Green:</span> There is an increase in benefit value in current payroll being compared</p>
  </div>
);
type VarianceRow = { id: string; name: string; date: string };
/** The two differences drawn: Olamide Jubril, April 2023, Gross (₦3000) and Employer Pension (₦12000). */
function varianceCell(row: VarianceRow, column: PayColumn) {
  const base = naira(payValue(EMPLOYEES[0], column));
  const diff = row.name === VARIANCE_PEOPLE[0] && row.date === "April 2023" ? (column === "Gross Amount" ? { text: "(₦3000)", tone: "var(--s-error)" } : column === "Employer Pension" ? { text: "(₦12000)", tone: "var(--s-success)" } : null) : null;
  return diff ? <span>{base} <span style={{ color: diff.tone }}>{diff.text}</span></span> : base;
}
export function VarianceTable({ columns }: { columns: PayColumn[] }) {
  const rows: VarianceRow[] = VARIANCE_PEOPLE.flatMap(name => [{ id: `${name}-may`, name, date: "May 2023" }, { id: `${name}-apr`, name, date: "April 2023" }]);
  return (
    <>
      {VARIANCE_LEGEND}
      <DataTable caption="Payroll variance" rows={rows} rowLabel={r => `${r.name} ${r.date}`} empty="No variance rows" minWidth={980}
        columns={[{ label: "Name", cell: r => (r.date === "May 2023" ? r.name : "") }, { label: "Date", cell: r => r.date }, ...columns.map(c => ({ label: c, cell: (r: VarianceRow) => varianceCell(r, c) }))]} />
      <p className="mt-2 text-[10px]" style={{ color: TEXT }}>Sample comparison from the design (May 2023 against April 2023); it does not change with the payroll selected.</p>
    </>
  );
}

/** "Toggle Columns" select: show or hide table columns; "Branch" opens the drawn "Filter By Branch" select. */
export function ColumnToggle({ hidden, setHidden, branch, setBranch, label = "Toggle Columns" }: { hidden: Set<PayColumn>; setHidden: (s: Set<PayColumn>) => void; branch: string | null; setBranch: (b: string | null) => void; label?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild><Button type="button" variant="outline" size="sm" className="h-8 gap-1 text-xs">{label}<ChevronDown className="size-3.5" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="font-['Poppins']">
          <DropdownMenuLabel className="text-[11px]">Columns</DropdownMenuLabel>
          {PAY_COLUMNS.map(c => (
            <DropdownMenuCheckboxItem key={c} className="text-xs" checked={!hidden.has(c)} onSelect={e => e.preventDefault()}
              onCheckedChange={on => { const next = new Set(hidden); if (on) next.delete(c); else next.add(c); setHidden(next); }}>{c}</DropdownMenuCheckboxItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem className="text-xs" checked={branch !== null} onCheckedChange={on => setBranch(on ? "" : null)}>Branch</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {branch !== null && <SimpleSelect label="Filter By Branch" value={branch} options={BRANCHES} onChange={setBranch} className="w-36" />}
    </div>
  );
}
export const branchNote = (branch: string | null) => (branch ? <p className="mb-2 text-[10px]" style={{ color: TEXT }}>Branch is not recorded for the sample employees, so the list is not filtered by {branch}.</p> : null);

// ─── View pages ───────────────────────────────────────────────────────────────
export function ViewRecord({ kind, id, viewMode, go, openDialog }: PayrollPageProps & { kind: PayrollKind; id: string }) {
  usePayroll();
  const record = findRecord(kind, id);
  const [hidden, setHidden] = useState<Set<PayColumn>>(new Set());
  const [branch, setBranch] = useState<string | null>(null);
  const [variance, setVariance] = useState(false);
  const [showVariance, setShowVariance] = useState(false);
  // Toolbar as drawn: 20 | Recent | Search | By Pension | By Tax | Filter.
  const list = usePayList(employeeRows(record?.draft?.employees), {
    search: r => r.name,
    filters: kind === "payroll" ? [amountSort<EmployeeRow>("By Pension", r => r.pension), amountSort<EmployeeRow>("By Tax", r => r.tax)] : [],
  });
  if (!record) {
    return (
      <Card label="Not found">
        <p className="text-sm" style={{ color: TEXT }}>This record is no longer in the list.</p>
        <Button type="button" size="sm" {...purpleBtn} className={`mt-3 ${purpleBtn.className}`} onClick={() => go({ page: kind === "payroll" ? "history" : kind === "thirteenth" ? "thirteenth" : "non-payroll" })}>Back to the list</Button>
      </Card>
    );
  }
  const title = viewTitle(record);
  const made = record.draft;
  const figures: ReadonlyArray<readonly [string, string]> = made
    ? (VIEW_FIGURES[kind].map(([label]) => [label, label === "Total Selections" ? String(made.employees.length) : label === "Payment Date" ? (made.paymentDate || "Not set") : "N/A"] as const))
    : VIEW_FIGURES[kind];
  const people = list.pageRows;
  const shown = PAY_COLUMNS.filter(c => !hidden.has(c));
  return (
    <div className="grid gap-4">
      <Card label={title}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold" style={{ color: TEXT }}>{title}</h2>
          {kind === "payroll" && <button type="button" className={`rounded text-[12px] font-medium underline-offset-2 hover:underline ${FOCUS}`} style={{ color: PINK }} onClick={() => openDialog({ kind: "attachment" })}>Payroll Attachment</button>}
        </div>
        {kind === "payroll" && (
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <ColumnToggle hidden={hidden} setHidden={setHidden} branch={branch} setBranch={setBranch} />
            <Toggle label="Payroll Variance View" checked={variance} onChange={on => { setVariance(on); if (on) openDialog({ kind: "variance", onLoad: () => setShowVariance(true) }); else setShowVariance(false); }} />
          </div>
        )}
        <div className="grid gap-3" style={figureCols(viewMode, 4)}>{figures.map(([label, value]) => <Figure key={label} label={label} value={value} />)}</div>
        <p className="mt-2 text-[10px]" style={{ color: TEXT }}>{made ? "Made in this session: the design does not say how the totals are worked out, so they show N/A." : "Sample figures from the design; every record shows the same figures."}</p>
      </Card>
      <Card label={`${title} employees`}>
        {!(kind === "payroll" && showVariance) && <ListToolbar list={list} viewMode={viewMode} label="Employee filters" />}
        {branchNote(branch)}
        {kind === "payroll" && showVariance ? <VarianceTable columns={shown} /> : kind === "payroll" ? (
          <DataTable caption="Employees" rows={people} rowLabel={r => r.name} empty="No employees found" minWidth={900}
            columns={[{ label: "Name", cell: r => r.name }, ...shown.map(c => ({ label: c, cell: (r: EmployeeRow) => naira(payValue(r, c)) }))]} />
        ) : kind === "thirteenth" ? (
          <DataTable caption="Employees" rows={people} rowLabel={r => r.name} empty="No employees found" minWidth={560}
            columns={[{ label: "Name", cell: r => r.name }, { label: "Remark", cell: () => naira(50000) }, { label: "Remark", cell: () => naira(50000) },
              { label: "", cell: r => <button type="button" className={`rounded text-[11px] font-medium hover:underline ${FOCUS}`} style={{ color: PURPLE }} onClick={() => openDialog({ kind: "breakdown", name: r.name })}>View Payment Breakdown</button> }]} />
        ) : (
          <DataTable caption="Employees" rows={people} rowLabel={r => r.name} empty="No employees found" minWidth={420} columns={[{ label: "Name", cell: r => r.name }, { label: "Amount", cell: () => naira(50000) }]} />
        )}
        {!(kind === "payroll" && showVariance) && <ListPager list={list} label="employees" />}
      </Card>
    </div>
  );
}
export const viewTitle = (r: PayrollRecord) => (r.kind === "payroll" ? `${r.month} Payroll` : r.kind === "thirteenth" ? `${r.draft?.year ?? "2023"} 13th Month Payroll` : `${r.month} ${r.draft?.year ?? "2023"} Non Payroll`);
