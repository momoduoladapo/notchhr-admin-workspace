// Grievance Concept Overview, built as the Employee Overview (concept-shared/OverviewKit): Summary (Employee KPI
// cards with the 1 × 8 / 2 × 4 toggle), Grievance Analytics (trend row, then a row of four), then Recent Records.
// Every figure, chart and table is computed from the employee-linked records, scoped by the global filter panel: a
// record counts when the employee it concerns (the offender, or the queried employee) matches the department /
// branch / employment type filters, and its date is in the reporting period. KPI and chart clicks open the list.
import { useContext, useMemo, useState } from "react";
import { AlertCircle, ClipboardCheck, FolderOpen, Hourglass, MessageSquareWarning, Scale, ShieldAlert, UserX } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, Segmented, TEXT, ViewModeContext } from "../attendance-concept/ui/kit";
import { Bars, ChartCard, ChartRow, Composition, OVERVIEW_SCOPE, OverviewSection, SectionHeader, SummarySection, TrendChart, type SummaryKpi } from "../concept-shared/OverviewKit";
import { PersonCell, useDirectory } from "../concept-shared/people";
import { monthKey, monthLabel, periodText, rangeMonths, type OverviewFilterState } from "../concept-shared/OverviewFilters";
import { awaitingResponse, recordSubPath, subjectsOf, useGrievance, type GCase, type GIncident, type GQuery, type RecordKind } from "./records";
import { StatusChip, fmtDate } from "./ui";
import { TableShell, TH } from "./lists";

type Series = "all" | "incidents" | "queries" | "cases";
type Item = { kind: RecordKind; id: string; ref: string; title: string; date: string; status: string; subject: number; raw: GIncident | GQuery | GCase };
const LIST: Record<RecordKind, string> = { incident: "incidents", query: "queries", case: "cases" };

export function Overview({ filters, onOpen }: { filters: OverviewFilterState; onOpen: (subPath: string) => void }) {
  const viewMode = useContext(ViewModeContext);
  const s = useGrievance();
  const dir = useDirectory();
  const [series, setSeries] = useState<Series>("all");

  const scoped = useMemo(() => {
    const ok = (kind: RecordKind, r: GIncident | GQuery | GCase, date: string) => filters.inRange(date) && subjectsOf(kind, r).some(id => filters.matches(dir.get(id)));
    return {
      incidents: s.incidents.filter(r => ok("incident", r, r.date)),
      queries: s.queries.filter(q => ok("query", q, q.date)),
      cases: s.cases.filter(c => ok("case", c, c.date)),
    };
  }, [s, dir, filters]);
  const items = useMemo<Item[]>(() => [
    ...scoped.incidents.map(r => ({ kind: "incident" as const, id: r.id, ref: r.id, title: `Incident: ${r.grievanceType}`, date: r.date, status: r.status, subject: r.offenderId, raw: r })),
    ...scoped.queries.map(q => ({ kind: "query" as const, id: q.id, ref: q.id, title: q.title, date: q.date, status: q.status, subject: q.employeeId, raw: q })),
    ...scoped.cases.map(c => ({ kind: "case" as const, id: c.id, ref: c.number, title: `Case: ${c.grievanceType}`, date: c.date, status: c.status, subject: c.offenderIds[0], raw: c })),
  ].sort((a, b) => b.date.localeCompare(a.date) || a.ref.localeCompare(b.ref)), [scoped]);
  const shown = series === "all" ? items : items.filter(i => LIST[i.kind] === series);
  const listFor = series === "all" ? "cases" : series;
  const seriesName = series === "all" ? "records" : series;

  // A department chosen in the panel travels with a click, so the list starts on the same department.
  const dept = filters.values.department?.length === 1 ? `department=${encodeURIComponent(filters.values.department[0])}` : "";
  const to = (list: string, query = "") => { const qs = [query, dept].filter(Boolean).join("&"); onOpen(`${list}${qs ? `?${qs}` : ""}`); };
  const period = periodText(filters.range);

  const k = {
    incidents: scoped.incidents.length, pendingIncidents: scoped.incidents.filter(r => r.status === "Pending").length, escalated: scoped.incidents.filter(r => r.status === "Escalated").length,
    queries: scoped.queries.length, awaiting: scoped.queries.filter(awaitingResponse).length,
    cases: scoped.cases.length, unassigned: scoped.cases.filter(c => c.status === "Unassigned").length, active: scoped.cases.filter(c => c.active).length, pushed: scoped.cases.filter(c => c.pushed).length,
  };
  const kpis: SummaryKpi[] = [
    { label: "Incidents Reported", value: k.incidents, compare: period, icon: ShieldAlert, info: "Incident reports dated in the reporting period, about employees in the filters.", onClick: () => to("incidents") },
    { label: "Pending Acknowledgement", value: k.pendingIncidents, compare: `${k.escalated} escalated`, icon: Hourglass, info: "Incident reports HR has not acknowledged yet.", onClick: () => to("incidents", "status=Pending") },
    { label: "Queries Issued", value: k.queries, compare: period, icon: MessageSquareWarning, info: "Queries issued to employees in the reporting period.", onClick: () => to("queries") },
    { label: "Awaiting Response", value: k.awaiting, compare: "Pending or acknowledged", icon: AlertCircle, info: "Queries with no response yet: Pending and Acknowledged queries.", onClick: () => to("queries", "status=Pending&status=Acknowledged") },
    { label: "Cases Opened", value: k.cases, compare: period, icon: FolderOpen, info: "Cases opened in the reporting period.", onClick: () => to("cases") },
    { label: "Unassigned Cases", value: k.unassigned, compare: "No investigator yet", icon: UserX, info: "Cases waiting for an investigator.", onClick: () => to("cases", "status=Unassigned") },
    { label: "Active Investigations", value: k.active, compare: `${k.cases - k.active} inactive`, icon: Scale, info: "Cases whose investigation is marked Active.", onClick: () => to("cases", "investigation=Active") },
    { label: "Pushed To Record", value: k.pushed, compare: "On employee records", icon: ClipboardCheck, info: "Cases pushed to the offender's employee record (listed in Compliance & Records).", onClick: () => to("cases", "pushed=1") },
  ];

  const trend = rangeMonths(filters.range).map(p => ({ label: monthLabel(p), value: shown.filter(i => i.date.startsWith(monthKey(p))).length }));
  const tally = (keys: string[]) => { const m = new Map<string, number>(); keys.forEach(x => m.set(x, (m.get(x) ?? 0) + 1)); return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, value]) => ({ name, value })); };
  const byDept = tally(shown.flatMap(i => subjectsOf(i.kind, i.raw).map(id => dir.get(id)?.department ?? "")).filter(Boolean));
  const byBranch = tally(items.flatMap(i => subjectsOf(i.kind, i.raw).map(id => dir.get(id)?.branch ?? "")).filter(Boolean));
  const byType = tally(shown.flatMap(i => (i.kind === "query" ? (i.raw as GQuery).grievanceTypes : [(i.raw as GIncident | GCase).grievanceType]))).slice(0, 8);
  const statusOf = (rows: Array<{ status: string }>, statuses: string[]) => statuses.map(name => ({ name, value: rows.filter(r => r.status === name).length }));

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] gap-6 ${OVERVIEW_SCOPE}`}>
      <SummarySection title="Grievance Summary" description={`Incident reports, queries and cases, ${period}.`} kpis={kpis} />

      {items.length === 0 ? (
        <Card>
          <SectionHeader title="No grievance records in this selection" />
          <p className="mb-3 text-[12px]" style={{ color: TEXT }}>No incident reports, queries or cases concern employees in these filters during {period}. Widen the reporting period or remove a filter. The demo records are dated Oct–Nov 2026.</p>
          <Button type="button" variant="soft" size="sm" onClick={filters.reset}>Reset filters</Button>
        </Card>
      ) : <>
        <OverviewSection title="Grievance Analytics" description="Records by month, department, grievance type and status. Click a bar or slice to open the matching list."
          info="Records count against the employee they concern: the offender for incidents and cases, the queried employee for queries. A Multi Party case counts once for each offender."
          action={<Segmented label="Records shown in the trend, department and grievance type charts" value={series} onChange={setSeries}
            options={[{ value: "all", label: "All" }, { value: "incidents", label: "Incidents" }, { value: "queries", label: "Queries" }, { value: "cases", label: "Cases" }]} />}>
          <ChartRow layout="trend">
            <ChartCard title="Monthly Trend" description={`${shown.length} ${seriesName} by month, ${period}.`} info="How many records were dated in each month of the reporting period."
              action={<Button type="button" variant="ghost" size="sm" className="h-7 text-[11px]" onClick={() => to(listFor)}>Open list</Button>}>
              <TrendChart points={trend} valueLabel={seriesName} />
            </ChartCard>
            <ChartCard title="By Department" description="Department of the employee concerned." info="Click a department to open the list on it.">
              <Bars data={byDept} unit={["record", "records"]} onSelect={name => onOpen(`${listFor}?department=${encodeURIComponent(name)}`)} />
            </ChartCard>
            <ChartCard title="By Grievance Type" description="The most frequent grievance types." info="A query with several grievance types counts once for each type.">
              <Bars data={byType} unit={["record", "records"]} onSelect={name => to(listFor, `type=${encodeURIComponent(name)}`)} />
            </ChartCard>
          </ChartRow>
          <ChartRow layout="four">
            <ChartCard title="Incident Status" description={`${scoped.incidents.length} incident reports`} info="Where each incident report stands.">
              <Composition data={statusOf(scoped.incidents, ["Pending", "Acknowledged", "Escalated", "Dismissed"])} unit={["report", "reports"]} onSelect={name => to("incidents", `status=${encodeURIComponent(name)}`)} />
            </ChartCard>
            <ChartCard title="Query Status" description={`${scoped.queries.length} queries`} info="Where each query stands.">
              <Composition data={statusOf(scoped.queries, ["Pending", "Acknowledged", "Responded", "Escalated", "Resolved", "Dismissed"])} unit={["query", "queries"]} onSelect={name => to("queries", `status=${encodeURIComponent(name)}`)} />
            </ChartCard>
            <ChartCard title="Case Assignment" description={`${scoped.cases.length} cases`} info="Cases with and without an investigator.">
              <Composition data={statusOf(scoped.cases, ["Assigned", "Unassigned"])} unit={["case", "cases"]} onSelect={name => to("cases", `status=${encodeURIComponent(name)}`)} />
            </ChartCard>
            <ChartCard title="By Branch" description="Branch of the employee concerned." info="All records in the selection, by the branch of the employee they concern.">
              <Bars data={byBranch} unit={["record", "records"]} />
            </ChartCard>
          </ChartRow>
        </OverviewSection>

        <section aria-label="Recent records">
          <SectionHeader title="Recent Records" description="The latest incident reports, queries and cases in this selection." />
          {viewMode === "mobile" ? (
            <ul className="grid gap-2">
              {items.slice(0, 8).map(i => (
                <li key={`${i.kind}-${i.id}`} className="grid gap-2 rounded-xl border border-border bg-white p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2"><button type="button" className="text-[12px] font-semibold hover:underline" style={{ color: "var(--ov-lead, var(--c-purple))" }} onClick={() => onOpen(recordSubPath(i.kind, i.id))}>{i.ref}</button><StatusChip status={i.status} /></div>
                  <span className="text-[11px]" style={{ color: TEXT }}>{i.title} · {fmtDate(i.date)}</span>
                  <PersonCell employee={dir.get(i.subject)} />
                </li>
              ))}
            </ul>
          ) : (
            <TableShell minWidth={760} label="Recent records">
              <thead><tr className="border-b border-border" style={{ background: "var(--c-bg)" }}>{["Record", "Kind", "Title", "Employee Concerned", "Date", "Status"].map(h => <TH key={h}>{h}</TH>)}</tr></thead>
              <tbody>
                {items.slice(0, 8).map(i => (
                  <tr key={`${i.kind}-${i.id}`} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                    <td className="px-3 py-2"><button type="button" className="whitespace-nowrap rounded text-[11px] font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: "var(--ov-lead, var(--c-purple))" }} onClick={() => onOpen(recordSubPath(i.kind, i.id))}>{i.ref}</button></td>
                    <td className="px-3 py-2 text-[11px]" style={{ color: TEXT }}>{i.kind === "incident" ? "Incident report" : i.kind === "query" ? "Query" : "Case"}</td>
                    <td className="px-3 py-2 text-[11px]" style={{ color: TEXT }}>{i.title}</td>
                    <td className="px-3 py-2"><PersonCell employee={dir.get(i.subject)} /></td>
                    <td className="whitespace-nowrap px-3 py-2 text-[11px]" style={{ color: TEXT }}>{fmtDate(i.date)}</td>
                    <td className="px-3 py-2"><StatusChip status={i.status} /></td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          )}
        </section>
      </>}
    </div>
  );
}
