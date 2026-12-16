// ─── Payroll Concept: Overview and Employee Pay ───────────────────────────────
// Both pages read the employee-linked pay records (payrollRecords.ts). The Overview is scoped by the global filters
// (department, branch, employment type, reporting period): every card, chart and table recomputes from the records.
// Employee Pay lists one month's pay records, or one person's pay history when opened with ?employee=<id>.
import { useContext, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ChevronDown, Filter, AlertTriangle, Banknote, CalendarClock, History, ReceiptText, Search, TrendingUp, UserRoundCheck, Users, Wallet, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { fullName } from "../workforce";
import { C } from "../tokens";
import { Card, EmptyNote, FlagChip, Pager, SectionHeader, SortHeader, Td, Th, ViewModeContext, usePaged, type SortState } from "../attendance-concept/ui/kit";
import { Bars, ChartCard, ChartRow, Composition, OverviewSection, SummarySection, TrendChart, type SummaryKpi } from "../concept-shared/OverviewKit";
import { PersonCell, employeeFromSearch, useDirectory, DEPARTMENTS } from "../concept-shared/people";
import { MONTHS, monthLabel, periodText, rangeMonths, type OverviewFilterState } from "../concept-shared/OverviewFilters";
import { SimulatedNote } from "../concept-shared/ConceptFrame";
import { PAY_MONTHS, compactNaira, formatNaira, monthKeyOf, payRecordsFor, payRecordsForMonth, totalGross, type PayRecord } from "./payrollRecords";

const TEXT = C.tertiary400;
const percentOf = (value: number, total: number) => (total ? Math.round((value / total) * 100) : 0);
const monthName = (key: string) => { const [y, m] = key.split("-").map(Number); return `${MONTHS[m - 1]} ${y}`; };
export const PAY_NOTE = "Demo pay records from your employee directory: monthly gross = annual pay ÷ 12 × the year's pay index. Which payments failed is sample data. No net pay, deductions or bank payments are calculated or sent.";

function StatusFlag({ status }: { status: PayRecord["status"] }) {
  return <FlagChip label={status} tone={status === "Failed" ? "error" : "info"} />;
}

// ─── Overview (Employee Overview structure: Summary, Analytics, activity) ─────
export function PayrollOverview({ filters, openPay }: { filters: OverviewFilterState; openPay: (query?: string) => void }) {
  const directory = useDirectory();
  const { range } = filters;
  const months = useMemo(() => rangeMonths(range), [range]);
  const scoped = useMemo(() => months.map(p => ({
    period: p,
    records: payRecordsForMonth(p.year, p.month).filter(r => filters.matches(directory.get(r.employeeId))),
  })), [months, filters, directory]);
  const records = useMemo(() => scoped.flatMap(m => m.records), [scoped]);
  const withRecords = scoped.filter(m => m.records.length);
  const latest = withRecords[withRecords.length - 1];
  const first = withRecords[0];
  const latestKey = latest ? monthKeyOf(latest.period.year, latest.period.month) : null;
  const gross = totalGross(records);
  const failed = records.filter(r => r.status === "Failed");
  const people = new Set(records.map(r => r.employeeId));
  const personMonths = records.length;
  const latestPaid = latest ? latest.records.filter(r => r.status === "Paid").length : 0;
  const latestGross = latest ? totalGross(latest.records) : 0;
  const firstGross = first ? totalGross(first.records) : 0;
  const groupBy = (field: (e: NonNullable<ReturnType<typeof directory.get>>) => string, value: "gross" | "people" = "gross") => {
    const totals = new Map<string, { gross: number; people: Set<number> }>();
    for (const r of value === "people" && latest ? latest.records : records) {
      const e = directory.get(r.employeeId); const key = e ? field(e) : "Not on record";
      const entry = totals.get(key) ?? { gross: 0, people: new Set<number>() };
      entry.gross += r.gross; entry.people.add(r.employeeId); totals.set(key, entry);
    }
    return [...totals.entries()].map(([name, v]) => ({ name, value: value === "gross" ? Math.round(v.gross) : v.people.size })).sort((x, y) => y.value - x.value);
  };
  const failedRows = [...failed].sort((x, y) => y.key.localeCompare(x.key));
  const paged = usePaged(failedRows, 8, `${periodText(range)}|${JSON.stringify(filters.values)}`);
  const monthQuery = latestKey ? `month=${latestKey}` : "";

  if (!records.length) {
    return (
      <>
        <SimulatedNote>{PAY_NOTE}</SimulatedNote>
        <Card><EmptyNote>No pay records match these filters in {periodText(range)}. Pay records start in January 2024 and cover Fulltime employees (Outsourced staff are paid by their vendor). Change the period or the filters, or use Reset all.</EmptyNote></Card>
      </>
    );
  }
  const kpis: SummaryKpi[] = [
    { label: "Gross Payroll", value: compactNaira(gross), compare: `${withRecords.length} pay months`, icon: Banknote, info: `${formatNaira(gross)}: every monthly pay record in ${periodText(range)} for the people in your filters.`, onClick: () => openPay() },
    { label: "Latest Month Gross", value: compactNaira(latestGross), compare: latest ? monthLabel(latest.period) : "", icon: CalendarClock, info: "Gross pay for the last month in the period.", onClick: () => openPay(monthQuery) },
    { label: "Employees Paid", value: latestPaid, compare: latest ? `in ${monthLabel(latest.period)}` : "", icon: Users, info: "People whose pay record for the last month in the period is Paid.", onClick: () => openPay(`${monthQuery}&status=Paid`) },
    { label: "Failed Payments", value: failed.length, compare: `${percentOf(failed.length, personMonths)}% of pay records`, icon: AlertTriangle, info: "Pay records marked Failed in the period.", onClick: () => openPay(`${monthQuery}&status=Failed`) },
    { label: "People on Payroll", value: people.size, compare: "at any time in the period", icon: UserRoundCheck, info: "Different people with at least one pay record in the period.", onClick: () => openPay() },
    { label: "Average Monthly Gross", value: compactNaira(personMonths ? gross / personMonths : 0), compare: "per employee", icon: Wallet, info: "Gross payroll divided by the number of monthly pay records." },
    { label: "Pay Records", value: personMonths, compare: "employee-months", icon: ReceiptText, info: "One record per person per month they were on payroll.", onClick: () => openPay() },
    { label: "Payroll Change", value: first && latest && first !== latest ? `${latestGross >= firstGross ? "+" : "−"}${Math.abs(percentOf(latestGross - firstGross, firstGross))}%` : "—", compare: first && latest ? `${monthLabel(first.period)} to ${monthLabel(latest.period)}` : "", icon: TrendingUp, info: "Change in monthly gross from the first to the last month in the period." },
  ];
  return (
    <>
      <SimulatedNote>{PAY_NOTE}</SimulatedNote>
      <SummarySection title="Payroll Summary" description="Gross pay, people paid and failed payments for the selected scope and period." kpis={kpis} />
      <OverviewSection title="Payroll Analytics" description="Cost and distribution across the selected organisational scope.">
        <ChartRow layout="trend">
          <ChartCard title="Monthly Gross Payroll" description="Gross pay in each month of the period." info="Total of the monthly pay records in each month.">
            <TrendChart points={scoped.map(m => ({ label: monthLabel(m.period), value: totalGross(m.records) }))} valueLabel="naira gross" />
          </ChartCard>
          <ChartCard title="By Department" info="Gross pay in the period. Click a department to open its pay records.">
            <Bars data={groupBy(e => e.department)} unit={["naira", "naira"]} formatValue={compactNaira} onSelect={d => openPay(`${monthQuery}&department=${encodeURIComponent(d)}`)} />
          </ChartCard>
          <ChartCard title="By Branch / Location" info="Gross pay in the period by office.">
            <Bars data={groupBy(e => e.branch)} unit={["naira", "naira"]} formatValue={compactNaira} />
          </ChartCard>
        </ChartRow>
        <ChartRow layout="four">
          <ChartCard title="Payment Status" info="Paid and failed pay records in the period.">
            <Composition data={[{ name: "Paid", value: personMonths - failed.length }, { name: "Failed", value: failed.length }]} unit={["pay record", "pay records"]} onSelect={st => openPay(`${monthQuery}&status=${st}`)} />
          </ChartCard>
          <ChartCard title="By Division" info="Gross pay in the period by division.">
            <Bars data={groupBy(e => e.division)} unit={["naira", "naira"]} formatValue={compactNaira} />
          </ChartCard>
          <ChartCard title="Cadre / Grade" info="People paid in the last month, by job level.">
            <Bars data={groupBy(e => e.cadre, "people")} unit={["employee", "employees"]} />
          </ChartCard>
          <ChartCard title="Work Arrangement" info="People paid in the last month, by where they work.">
            <Bars data={groupBy(e => e.workArrangement, "people")} unit={["employee", "employees"]} />
          </ChartCard>
        </ChartRow>
      </OverviewSection>
      <Card padded={false}>
        <div className="p-4 pb-0"><SectionHeader title="Failed Payments" description="Pay records marked Failed in this selection. Select a person to open their profile." /></div>
        {failedRows.length === 0 ? <div className="px-4"><EmptyNote>No failed payments in this selection.</EmptyNote></div> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse">
                <thead className="border-y border-border bg-muted/40"><tr><Th>Employee</Th><Th>Pay month</Th><Th align="right">Gross</Th><Th>Status</Th><Th>History</Th></tr></thead>
                <tbody>
                  {paged.rows.map(r => (
                    <tr key={r.id} className="border-b border-border hover:bg-muted/40">
                      <Td><PersonCell employee={directory.get(r.employeeId)} /></Td>
                      <Td>{monthName(r.key)}</Td>
                      <Td align="right">{formatNaira(r.gross)}</Td>
                      <Td><StatusFlag status={r.status} /></Td>
                      <Td><Button type="button" variant="soft" size="sm" className="h-7 text-[11px]" onClick={() => openPay(`employee=${r.employeeId}`)}><History /> Pay history</Button></Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager paged={paged} label="failed payments" />
          </>
        )}
      </Card>
    </>
  );
}

// ─── Employee Pay ─────────────────────────────────────────────────────────────
type PayKey = "name" | "department" | "gross" | "status";
const ALL = "__all__";

export function EmployeePayPage() {
  const viewMode = useContext(ViewModeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const directory = useDirectory();
  const params = new URLSearchParams(location.search);
  const employeeId = employeeFromSearch(location.search);
  const latestKey = PAY_MONTHS[PAY_MONTHS.length - 1].key;
  const monthParam = params.get("month");
  const month = PAY_MONTHS.some(m => m.key === monthParam) ? monthParam! : latestKey;
  const department = params.get("department") ?? ALL;
  const status = params.get("status") ?? ALL;
  const [query, setQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState<SortState<PayKey>>({ key: "name", direction: "asc" });
  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(location.search);
    if (value === null || value === ALL) next.delete(key); else next.set(key, value);
    navigate({ pathname: location.pathname, search: next.toString() ? `?${next}` : "" }, { replace: true });
  };
  const clearParams = (keys: string[]) => {
    const next = new URLSearchParams(location.search); keys.forEach(k => next.delete(k));
    navigate({ pathname: location.pathname, search: next.toString() ? `?${next}` : "" }, { replace: true });
  };
  const person = employeeId ? directory.get(employeeId) : undefined;

  const rows = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    const q = query.trim().toLowerCase();
    const base = employeeId ? payRecordsFor(employeeId) : payRecordsForMonth(y, m - 1);
    const list = base.filter(r => {
      const e = directory.get(r.employeeId);
      if (!employeeId && department !== ALL && e?.department !== department) return false;
      if (status !== ALL && r.status !== status) return false;
      if (!employeeId && q && !(e && `${fullName(e)} ${e.staffId} ${e.jobRole}`.toLowerCase().includes(q))) return false;
      return true;
    });
    if (employeeId) return list;
    const dir = sort.direction === "asc" ? 1 : -1;
    const value = (r: PayRecord) => {
      const e = directory.get(r.employeeId);
      return sort.key === "name" ? (e ? fullName(e) : "") : sort.key === "department" ? e?.department ?? "" : sort.key === "status" ? r.status : r.gross;
    };
    return [...list].sort((a, b) => { const va = value(a), vb = value(b); return (typeof va === "number" ? va - (vb as number) : String(va).localeCompare(String(vb))) * dir; });
  }, [month, query, department, status, sort, employeeId, directory]);
  const paged = usePaged(rows, 20, `${month}|${query}|${department}|${status}|${sort.key}|${sort.direction}|${employeeId}`);
  const gross = totalGross(rows);
  const isMobile = viewMode === "mobile";
  const activeFilters = (department !== ALL ? 1 : 0) + (status !== ALL ? 1 : 0);

  return (
    <>
      <SimulatedNote>{PAY_NOTE}</SimulatedNote>
      {employeeId && (
        <div className="flex flex-wrap items-center gap-2" role="status">
          <Button type="button" variant="soft" size="sm" className="h-7 text-[11px]" onClick={() => setParam("employee", null)} aria-label="Show everyone's pay records">
            Showing pay history for {person ? fullName(person) : `employee #${employeeId}`} <X className="size-3" />
          </Button>
        </div>
      )}
      {/* All Employees toolbar: search, pay month, Filter; the filter panel opens below it. */}
      <div className="flex flex-shrink-0 flex-wrap items-center gap-2 rounded-xl border border-border p-2" style={{ background: C.white }}>
        {!employeeId && (
          <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-border px-3 py-1.5" style={{ background: "var(--c-white)" }}>
            <Search size={13} style={{ color: TEXT, flexShrink: 0 }} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, staff ID or role…" aria-label="Search pay records"
              className="min-w-0 flex-1 bg-transparent text-[11px] outline-none" style={{ color: C.tertiary, fontFamily: "Poppins" }} />
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={11} style={{ color: TEXT }} /></button>}
          </div>
        )}
        {!employeeId && (
          <Select value={month} onValueChange={v => setParam("month", v)}>
            <SelectTrigger size="sm" className="w-40 text-[11px]" aria-label="Pay month"><SelectValue /></SelectTrigger>
            <SelectContent className="font-['Poppins']">{[...PAY_MONTHS].reverse().map(m => <SelectItem key={m.key} value={m.key}>{monthName(m.key)}</SelectItem>)}</SelectContent>
          </Select>
        )}
        <Button type="button" variant="soft" size="sm" onClick={() => setFilterOpen(o => !o)} aria-expanded={filterOpen}>
          <Filter /> Filter{activeFilters ? ` (${activeFilters})` : ""} <ChevronDown className={filterOpen ? "rotate-180" : ""} />
        </Button>
        <div className="flex-1" />
        <span className="rounded-lg px-2.5 py-1 text-[11px] font-semibold" style={{ background: C.tertiary100, color: TEXT }} aria-live="polite">
          {rows.length.toLocaleString()} records · {formatNaira(gross)} gross
        </span>
      </div>
      {filterOpen && (
        <div className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-2 lg:grid-cols-4" style={{ background: C.white }}>
          {!employeeId && (
            <Select value={department} onValueChange={v => setParam("department", v)}>
              <SelectTrigger size="sm" className="w-full text-[10px]" aria-label="Filter pay records by Department"><SelectValue /></SelectTrigger>
              <SelectContent className="font-['Poppins']"><SelectItem value={ALL}>All Department</SelectItem>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
          )}
          <Select value={status} onValueChange={v => setParam("status", v)}>
            <SelectTrigger size="sm" className="w-full text-[10px]" aria-label="Filter pay records by Status"><SelectValue /></SelectTrigger>
            <SelectContent className="font-['Poppins']"><SelectItem value={ALL}>All Status</SelectItem><SelectItem value="Paid">Paid</SelectItem><SelectItem value="Failed">Failed</SelectItem></SelectContent>
          </Select>
          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-4">
            <span className="text-[10px]" style={{ color: TEXT }}>{activeFilters ? `${activeFilters} filters applied` : "Select one or more filters to refine the table."}</span>
            <Button type="button" variant="ghost" size="sm" className="ml-auto" disabled={!activeFilters} onClick={() => clearParams(["department", "status"])}><X /> Clear filters ({activeFilters})</Button>
          </div>
        </div>
      )}
      <Card padded={false}>
        {rows.length === 0 ? <div className="px-4"><EmptyNote>{employeeId ? "This person has no pay records with this status. Outsourced staff are paid by their vendor and have no pay records here." : "No pay records match. Clear the search or change the filters."}</EmptyNote></div>
          : isMobile ? (
            <ul className="grid gap-2 border-t border-border p-3">
              {paged.rows.map(r => (
                <li key={r.id} className="rounded-lg border border-border bg-white p-3">
                  <PersonCell employee={directory.get(r.employeeId)} />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px]" style={{ color: TEXT }}>
                    <span>{monthName(r.key)}</span><strong>{formatNaira(r.gross)}</strong><StatusFlag status={r.status} />
                  </div>
                  {!employeeId && <Button type="button" variant="ghost" size="sm" className="mt-1 h-7 px-1 text-[11px]" onClick={() => setParam("employee", String(r.employeeId))}><History /> Pay history</Button>}
                </li>
              ))}
            </ul>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse">
                <thead className="border-y border-border bg-muted/40">
                  <tr>
                    {employeeId ? <><Th>Pay month</Th><Th>Department</Th><Th align="right">Gross</Th><Th>Status</Th></> : <>
                      <SortHeader label="Employee" sortKey="name" sort={sort} onSort={setSort} />
                      <SortHeader label="Department" sortKey="department" sort={sort} onSort={setSort} />
                      <Th>Job role</Th>
                      <SortHeader label="Gross" sortKey="gross" sort={sort} onSort={setSort} align="right" />
                      <SortHeader label="Status" sortKey="status" sort={sort} onSort={setSort} />
                      <Th>History</Th>
                    </>}
                  </tr>
                </thead>
                <tbody>
                  {paged.rows.map(r => {
                    const e = directory.get(r.employeeId);
                    return employeeId ? (
                      <tr key={r.id} className="border-b border-border"><Td>{monthName(r.key)}</Td><Td>{e?.department ?? "—"}</Td><Td align="right">{formatNaira(r.gross)}</Td><Td><StatusFlag status={r.status} /></Td></tr>
                    ) : (
                      <tr key={r.id} className="border-b border-border">
                        <Td><PersonCell employee={e} /></Td><Td>{e?.department ?? "—"}</Td><Td>{e?.jobRole ?? "—"}</Td>
                        <Td align="right">{formatNaira(r.gross)}</Td><Td><StatusFlag status={r.status} /></Td>
                        <Td><Button type="button" variant="ghost" size="sm" onClick={() => setParam("employee", String(r.employeeId))} aria-label={`Pay history for ${e ? fullName(e) : r.employeeId}`}><History /> Pay history</Button></Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        {rows.length > 0 && <Pager paged={paged} label="pay records" />}
      </Card>
    </>
  );
}
