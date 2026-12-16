// Payroll Dashboard from Figma "New Payments Dashboard" (file 8TFODZCi8a1Eg06d4t0VSZ, node 193:66742).
// Replaces the earlier eight-card dashboard (node 181:82465). The app keeps its own header, sidebar and module
// navigation; this file draws the frame's content: the Branch / Department / Month / Year selectors, Key Payment
// Metrics with Create Payroll, the quick-link menu, the Salary Expenditure Report chart, the Allowances and
// Remittances summaries and the Recent Payment Activities table.
//
// Links: the drawn prototype only wires hover states on the quick-link menu, a row menu on the table, the four
// selectors, the chart point tooltips and an empty Create Payroll link. Destinations come from the existing Payroll
// routes. Allowances and Remittances are separate modules that are not built, so their tiles do not link anywhere.
// "ESB GL Account Manager" has no screen in the design or the project, so it is shown but inactive.
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Dot, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "../components/ui/button";
import { Tooltip as HoverTip, TooltipContent, TooltipTrigger } from "../components/ui/tooltip";
import { findRecordByMonth, naira, usePayroll, type PayrollRecord } from "./payrollData";
import type { PayrollPageProps } from "./payrollPages";
import { recordActions } from "./payrollPages";
import { Card, DataTable, FOCUS, ListPager, PINK, PURPLE, Pill, SimpleSelect, TEXT, purpleBtn, usePayList, type Column } from "./payrollUi";

const icon = (name: string) => new URL(`./art/dash/${name}.svg`, import.meta.url).href;

// ─── Drawn content ────────────────────────────────────────────────────────────
const BRANCH_OPTIONS = ["Ikeja", "New York", "Spain", "Kaduna", "Ikoyi", "Kenya"];
const DEPARTMENT_OPTIONS = ["Sales", "Marketing", "Administrative", "Finance", "Network", "Design"];
const MONTH_OPTIONS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December", "This Month"];
const YEAR_OPTIONS = ["2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"];

const METRICS = [
  { label: "Salary Expenditure YTD", value: "₦241,630,090", colour: "#D62196" },
  { label: "Total Salary", value: "₦38,850,842.70", colour: "#FF3B30" },
  { label: "Average Salary", value: "₦850,000.00", colour: PURPLE },
  { label: "Total Bonus", value: "₦57,735,923.00", colour: "#34C759" },
];

/** Chart points, read from the drawn point positions against the 0–500 axis (the design gives no data table). */
const EXPENDITURE = [
  { month: "January", value: 205 }, { month: "February", value: 150 }, { month: "March", value: 210 }, { month: "April", value: 400 },
  { month: "May", value: 240 }, { month: "June", value: 375 }, { month: "July", value: 345 }, { month: "August", value: 540 },
  { month: "September", value: 405 }, { month: "October", value: 400 }, { month: "November", value: 290 }, { month: "December", value: 400 },
];
/** Every drawn point tooltip shows these same five lines. */
const POINT_DETAILS = ["Total Salary: ₦5,450,950.00", "Total Taxes: ₦490,433.00", "Total Bonus: ₦80,886.00", "Total Pension: ₦904,950.00", "Average Salary: ₦450,000.00"];

const ALLOWANCES = [
  { group: "Leave", label: "Total Leave Allowance", value: "₦7,500,750.00", bg: "#E5BEFF" },
  { group: "Medical", label: "Total Medical Allowance", value: "₦15,302,876.90", bg: "#FFBEBA" },
  { group: "Other Allowances", label: "Total Other Allowances", value: "₦5,778,000.00", bg: "#BEDDFE" },
];
const REMITTANCES = [
  { group: "Tax", label: "Total Tax Remittance", value: "₦8,560,536.00", bg: "#C6FFD4" },
  { group: "Pension", label: "Total Pension Remittance", value: "₦5,870,009.90", bg: "#FFF3C5" },
];

/** Recent Payment Activities rows exactly as drawn (order and statuses differ from the Payroll History screen). */
const ACTIVITY: Array<[string, PayrollRecord["status"], PayrollRecord["paymentStatus"]]> = [
  ["April (2023)", "Approved", "Paid"], ["January (2023)", "Approved", "Paid"], ["October (2022)", "Active", "Paid"], ["July (2022)", "Approved", "Paid"],
  ["March (2023)", "Rejected", "Not Paid"], ["December (2022)", "Active", "Not Paid"], ["September (2022)", "Active", "Not Paid"], ["June (2022)", "Active", "Not Paid"],
  ["February (2023)", "Active", "Not Paid"], ["November (2022)", "Active", "Not Paid"], ["August (2022)", "Active", "Not Paid"], ["May (2022)", "Rejected", "Not Paid"],
];

// ─── Pieces ───────────────────────────────────────────────────────────────────
const shadow = "shadow-[0px_4px_12px_rgba(0,0,0,0.06)]";
const Panel = ({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) =>
  <section aria-label={label} className={`min-w-0 rounded-md bg-[var(--c-white)] ${shadow} ${className}`}>{children}</section>;

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: { month: string } }> }) {
  if (!active || !payload?.length) return null;
  return (
    <div role="status" aria-label={`${payload[0].payload.month} payment details`} className="rounded-md border border-border bg-[var(--c-white)] px-3 py-2 text-[11px] leading-5 shadow-md" style={{ color: TEXT }}>
      {POINT_DETAILS.map(line => <p key={line}>{line}</p>)}
    </div>
  );
}

function SummaryTile({ group, label, value, bg, module }: { group: string; label: string; value: string; bg: string; module: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="text-[12px] font-medium" style={{ color: TEXT }}>{group}</p>
      <div className="flex min-h-[90px] flex-col justify-between gap-1 rounded-[5px] px-3.5 py-1.5" style={{ background: bg, color: "#404040" }} data-summary-tile>
        <div>
          <p className="text-[12px] font-medium leading-6">{label}</p>
          <p className="text-[16px] font-bold leading-6">{value}</p>
        </div>
        {/* The drawn chevron would open the {module} module, which is not built yet. */}
        <span className="self-end opacity-40" title={`The ${module} module is not available yet`}>
          <ChevronRight className="size-5" aria-hidden />
          <span className="sr-only">The {module} module is not available yet</span>
        </span>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function PayrollDashboard({ viewMode, go, openDialog }: PayrollPageProps) {
  const s = usePayroll();
  const [branch, setBranch] = useState("");
  const [department, setDepartment] = useState("");
  const [month, setMonth] = useState("December");
  const [year, setYear] = useState("2026");
  const filtered = branch !== "" || department !== "" || month !== "December" || year !== "2026";
  const isMobile = viewMode === "mobile";
  const isDesktop = viewMode === "desktop";

  const quickLinks: Array<{ label: string; icon: string; note: string; open?: () => void }> = [
    { label: "Payroll History", icon: "history", note: "Comprehensive record of an employee's earnings and deductions throughout their employment period.", open: () => go({ page: "history" }) },
    { label: "13th Month", icon: "thirteenth", note: "This feature in the payroll software automates year-end bonus calculation and processing for eligible employees.", open: () => go({ page: "thirteenth" }) },
    { label: "Non Payroll", icon: "non-payroll", note: "Module handling financial data beyond employee salaries, such as vendor payments and expense tracking.", open: () => go({ page: "non-payroll" }) },
    { label: "Audits", icon: "audits", note: "Feature ensuring payroll compliance by tracking and reviewing payroll data for accuracy and legality.", open: () => openDialog({ kind: "audit" }) },
    { label: "Salary Scheme", icon: "scheme", note: "Customizable system defining pay structures, benefits, and allowances for different employee groups.", open: () => go({ page: "salary-scheme" }) },
    { label: "Payroll Budget", icon: "budget", note: "Enables setting and managing financial plans for employee salaries and related expenses.", open: () => go({ page: "budget" }) },
    { label: "Transactions", icon: "transactions", note: "Tracks all payroll-related financial actions, including salary payments and deductions.", open: () => go({ page: "transactions" }) },
    { label: "Payment Log", icon: "payment-log", note: "Detailed log documenting all salary disbursements and related financial transactions.", open: () => go({ page: "payment-log" }) },
    { label: "ESB GL Account Manager", icon: "esb", note: "Manage all GL Accounts for ESB financial posting." },
  ];

  // Rows follow the drawing; each is tied to the session payroll record of the same month so its row menu works.
  // A row disappears if that payroll is deleted.
  const rows = ACTIVITY.flatMap(([m, status, paymentStatus]) => {
    const record = findRecordByMonth(s, m);
    return record ? [{ ...record, status, paymentStatus }] : [];
  });
  const list = usePayList(rows, { search: r => r.month });
  const columns: Array<Column<PayrollRecord>> = [
    { label: "Payroll Month", cell: r => <button type="button" className={`rounded text-left hover:underline ${FOCUS}`} onClick={() => go({ page: "view", kind: "payroll", id: r.id })}>{r.month}</button> },
    { label: "Gross Salary", cell: r => naira(r.gross) },
    { label: "Net Salary", cell: r => naira(r.net) },
    { label: "Status", cell: r => <Pill value={r.status} /> },
    { label: "Payment Status", cell: r => <Pill value={r.paymentStatus} /> },
    { label: "Date Created", cell: r => r.created },
  ];

  return (
    <div className="grid gap-5 text-[12px]" style={{ color: TEXT }} data-payroll-dashboard>
      {/* Selectors (the breadcrumb "Payment | Dashboard > Payroll" is the page header above). */}
      <div className="grid gap-2">
        <div className={isMobile ? "grid grid-cols-2 gap-2" : "flex flex-wrap justify-end gap-3"}>
          <SimpleSelect label="Branch" value={branch} onChange={setBranch} options={BRANCH_OPTIONS} className={isMobile ? "w-full" : "w-44"} />
          <SimpleSelect label="Department" value={department} onChange={setDepartment} options={DEPARTMENT_OPTIONS} className={isMobile ? "w-full" : "w-44"} />
          <SimpleSelect label="Month" value={month} onChange={setMonth} options={MONTH_OPTIONS} className={isMobile ? "w-full" : "w-44"} />
          <SimpleSelect label="Year" value={year} onChange={setYear} options={YEAR_OPTIONS} className={isMobile ? "w-full" : "w-24"} />
        </div>
        <p aria-live="polite" className={`text-[11px] ${isMobile ? "" : "text-right"}`} data-filter-note>{filtered ? "These are sample figures; they stay the same for every branch, department, month and year." : ""}</p>
      </div>

      {/* Key Payment Metrics */}
      <Panel label="Key Payment Metrics" className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-[0.5px] pb-4" style={{ borderColor: TEXT }}>
          <h2 className="text-[16px] font-medium">Key Payment Metrics</h2>
          <Button type="button" size="sm" {...purpleBtn} onClick={() => go({ page: "create", kind: "payroll" })}>Create Payroll</Button>
        </div>
        <div className={`grid gap-4 pt-4 ${isDesktop ? "grid-cols-4" : isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
          {METRICS.map(m => (
            <div key={m.label} className="flex min-w-0 items-center gap-2" data-metric>
              <span className="grid size-12 shrink-0 place-items-center rounded-full" style={{ background: m.colour }}><img src={icon("file-money")} alt="" width={25} height={25} /></span>
              <div className="min-w-0">
                <p className="truncate text-[16px] font-medium">{m.value}</p>
                <p className="text-[12px] leading-[18px]" style={{ color: "#6E6B7B" }}>{m.label}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {/* Quick links and the Salary Expenditure Report */}
      <div className={`grid gap-3 ${isMobile ? "grid-cols-1" : "[grid-template-columns:250px_minmax(0,1fr)]"}`}>
        <Panel label="Payroll menu" className="self-start overflow-hidden">
          <ul>
            {quickLinks.map((link, i) => {
              const body = (
                <span className="flex w-full items-center justify-between gap-2 px-2 py-[8.5px]">
                  <span className="flex min-w-0 items-center gap-2"><span className="grid size-6 shrink-0 place-items-center"><img src={icon(link.icon)} alt="" /></span><span className="truncate text-[14px] font-medium">{link.label}</span></span>
                  <ChevronRight className="size-4 shrink-0" aria-hidden />
                </span>
              );
              return (
                <li key={link.label} className={i < quickLinks.length - 1 ? "border-b" : ""} style={{ borderColor: PINK }}>
                  <HoverTip>
                    <TooltipTrigger asChild>
                      {link.open
                        ? <button type="button" className={`w-full text-left hover:bg-[#d621960d] ${FOCUS}`} onClick={link.open} aria-label={link.label}>{body}</button>
                        : <button type="button" aria-disabled="true" className={`w-full cursor-not-allowed text-left opacity-60 ${FOCUS}`} aria-label={`${link.label} (not available in this prototype)`}>{body}</button>}
                    </TooltipTrigger>
                    <TooltipContent side={isMobile ? "bottom" : "right"} className="max-w-60 font-['Poppins'] text-[11px]">{link.note}{link.open ? "" : " Not available in this prototype."}</TooltipContent>
                  </HoverTip>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel label="Salary Expenditure Report" className="p-5">
          <h2 className="mb-4 text-[16px] font-medium">Salary Expenditure Report</h2>
          <div className="h-[300px] w-full" data-chart role="img" aria-label={`Total salary expenditure by month: ${EXPENDITURE.map(p => `${p.month} ${p.value}`).join(", ")}`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={EXPENDITURE} margin={{ top: 10, right: 30, bottom: 4, left: 4 }}>
                <defs>
                  <linearGradient id="payroll-expenditure" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={PINK} stopOpacity={0.85} />
                    <stop offset="100%" stopColor={PINK} stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#ebe9f1" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} interval={isDesktop ? 0 : "preserveStartEnd"} tick={{ fontSize: 12, fill: TEXT }} tickMargin={10} />
                <YAxis domain={[0, 550]} ticks={[0, 100, 200, 300, 400, 500]} tickLine={false} axisLine={false} width={52} tick={{ fontSize: 12, fill: TEXT }}
                  label={isMobile ? undefined : { value: "Total Salary Expenditure", angle: -90, position: "insideLeft", offset: 4, style: { fontSize: 12, fill: TEXT, textAnchor: "middle" } }} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#d6219633" }} />
                <Area type="linear" dataKey="value" stroke="none" fill="url(#payroll-expenditure)" isAnimationActive={false}
                  dot={props => <Dot key={props.index} cx={props.cx} cy={props.cy} r={6.5} fill={PINK} stroke="none" />}
                  activeDot={{ r: 8, fill: PINK, stroke: "#fff", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Allowances and Remittances (separate modules; summaries only) */}
      <div className={`grid gap-5 ${isDesktop ? "[grid-template-columns:3fr_2fr]" : "grid-cols-1"}`}>
        <Panel label="Allowances" className="px-3 py-5">
          <h2 className="mb-4 text-[18px] font-medium">Allowances</h2>
          <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>{ALLOWANCES.map(t => <SummaryTile key={t.label} {...t} module="Allowances" />)}</div>
        </Panel>
        <Panel label="Remittances" className="px-3 py-5">
          <h2 className="mb-4 text-[18px] font-medium">Remittances</h2>
          <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>{REMITTANCES.map(t => <SummaryTile key={t.label} {...t} module="Remittances" />)}</div>
        </Panel>
      </div>

      {/* Recent Payment Activities */}
      <Card label="Recent Payment Activities" className={shadow}>
        <h2 className="mb-3 text-[16px] font-medium">Recent Payment Activities</h2>
        <DataTable caption="Recent Payment Activities" rows={list.pageRows} columns={columns} actions={recordActions("payroll", go, openDialog)} rowLabel={r => r.month} empty="No recent payment activities" />
        <ListPager list={list} label="activities" />
      </Card>
    </div>
  );
}
