// L&D Concept Overview and Participants pages, built on the employee-linked learning records (learningRecords.ts).
// Employee Module is the master template: the Overview uses the Employee Overview sections (concept-shared/OverviewKit)
// and is scoped by the global filter band; Participants uses the All Employees toolbar, filter grid and table card.
import { useContext, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { AlertCircle, ArrowRight, CalendarCheck, ClipboardList, Hourglass, Percent, UserCheck, Users, Wallet } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, EmptyNote, Pager, SortHeader, TEXT, Td, Th, ViewModeContext, usePaged, type SortState } from "../attendance-concept/ui/kit";
import { SimulatedNote } from "../concept-shared/ConceptFrame";
import { RecentActivities, type LdPageProps } from "../learning-development/ldPages";
import { Bars, ChartCard, ChartRow, Composition, LEAD, OverviewSection, SectionHeader, SummarySection, TrendChart } from "../concept-shared/OverviewKit";
import { periodText, type OverviewFilterState } from "../concept-shared/OverviewFilters";
import { DEPARTMENTS, PersonCell, employeeFromSearch, useDirectory } from "../concept-shared/people";
import { naira, useLd } from "../learning-development/ldData";
import { formatDate, fullName } from "../workforce";
import { LEARNING_DEMO_NOTE, PARTICIPATION_STATUSES, ldRecords, participantsPath, requestRecords, trainingRecords, type LdRecord } from "./learningRecords";
import { ALL, EmployeeScopeChip, FilterSelect, ListToolbar, RecordStatus, countBy, monthlyPoints, percent } from "./learningUi";

// ─── Overview ─────────────────────────────────────────────────────────────────
/**
 * The L&D Overview design's "Recent Activities" table (Figma 161:32695): Trainings, Courses and Requests tabs with
 * their own search and filters, the same lists as the Trainings, Courses and Requests pages. Kept on the Concept
 * Overview so this part of the design is not lost; the global filters above apply to the analytics, not to it.
 */
export function RecentActivitiesSection(props: LdPageProps) {
  return (
    <Card>
      <SectionHeader title="Recent Activities" description="All trainings, courses and requests, with their own search and filters (the filters above do not apply here)."
        action={<Button type="button" size="sm" onClick={() => props.openDialog({ kind: "create-training" })}>Create Training</Button>} />
      <RecentActivities {...props} concept />
    </Card>
  );
}

export function LdOverviewPage({ filters, activities }: { filters: OverviewFilterState; activities?: React.ReactNode }) {
  const viewMode = useContext(ViewModeContext);
  const navigate = useNavigate();
  const directory = useDirectory();
  const ld = useLd(); // request decisions change the records
  const { trainings, requests } = useMemo(() => {
    const inScope = <T extends { employeeId: number; date: string }>(r: T) => filters.matches(directory.get(r.employeeId)) && filters.inRange(r.date);
    return { trainings: trainingRecords().filter(inScope), requests: requestRecords().filter(inScope) };
  }, [filters, directory, ld]); // eslint-disable-line react-hooks/exhaustive-deps
  const invited = new Set(trainings.map(r => r.employeeId));
  const trained = new Set(trainings.filter(r => r.status === "Trained").map(r => r.employeeId));
  const trainedCount = trainings.filter(r => r.status === "Trained").length;
  const absentCount = trainings.filter(r => r.status === "Absent").length;
  const sessions = new Set(trainings.map(r => r.trainingId));
  const spend = trainings.reduce((sum, r) => sum + (r.costShare ?? 0), 0);
  const pending = requests.filter(r => r.status === "Pending").length;
  const period = periodText(filters.range);
  const open = (query = "") => navigate(`${participantsPath()}${query}`);
  const dept = (id: number) => directory.get(id)?.department ?? "Not on record";
  const branch = (id: number) => directory.get(id)?.branch ?? "Not on record";
  const recent = useMemo(() => [...trainings].sort((a, b) => b.date.localeCompare(a.date) || a.employeeId - b.employeeId).slice(0, 8), [trainings]);
  const emptyText = `No training records for the selected people in ${period}.`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <SimulatedNote>{LEARNING_DEMO_NOTE}</SimulatedNote>
      {/* Figma puts a Year selector on Key Training Metrics. Decision (15 Dec 2026): no separate Year control; the
          global Reporting period above scopes every figure in this Overview (KPIs, charts, recent records), so a Year
          selector would duplicate it. Recent Activities keeps its own search and filters and says so. */}
      <SummarySection title="Key Training Metrics" description={`Training invitations, attendance, requests and spend, ${period}.`} kpis={[
        { label: "Employees Invited", value: invited.size, compare: `${trainings.length.toLocaleString()} invitations`, icon: Users, onClick: () => open("?record=Training"), info: "People invited to at least one training session in the period." },
        { label: "Employees Trained", value: trained.size, compare: "Attended a completed training", icon: UserCheck, onClick: () => open("?status=Trained"), info: "People who attended at least one completed training in the period." },
        { label: "Trained to Invited", value: percent(trainedCount, trainedCount + absentCount), compare: "On completed trainings", icon: Percent, onClick: () => open("?status=Trained"), info: "Of the invitations to completed trainings, the share that were attended." },
        { label: "Total Absent", value: absentCount, compare: "Invited, did not attend", icon: AlertCircle, onClick: () => open("?status=Absent"), info: "Invitations to completed trainings that were not attended." },
        { label: "Training Sessions", value: sessions.size, compare: "With invitees in scope", icon: CalendarCheck, onClick: () => open("?record=Training"), info: "Trainings held in the period with at least one invitee from the selected people." },
        { label: "Training Requests", value: requests.length, compare: "Made by the selected people", icon: ClipboardList, onClick: () => open("?record=Request"), info: "Training requests made by the selected people in the period." },
        { label: "Pending Requests", value: pending, compare: "Waiting for a decision", icon: Hourglass, onClick: () => open("?record=Request&status=Pending"), info: "Requests not yet approved or rejected. Decide them on the Requests page." },
        { label: "Expenditure", value: naira(spend), compare: "Cost share of invitees", icon: Wallet, onClick: () => open("?record=Training"), info: "Each training's cost divided equally between its invitees, added up for the selected people." },
      ]} />

      <OverviewSection title="Training Analytics" description="Invitations, attendance and requests for the selected people and period. Select a bar to see the participants.">
        <ChartRow layout="trend">
          <ChartCard title="Training Activity" description={`Invitations per month, ${period}.`} info="How many invitations went to the selected people each month. Each training is held on one date, so its invitees fall in one month.">
            <TrendChart points={monthlyPoints(filters.range, trainings.map(r => r.date))} valueLabel="invitations" />
          </ChartCard>
          <ChartCard title="By Department" description="Invitations per department.">
            <Bars data={countBy(trainings, r => dept(r.employeeId))} unit={["invitation", "invitations"]} onSelect={d => open(`?department=${encodeURIComponent(d)}`)} emptyText={emptyText} />
          </ChartCard>
          <ChartCard title="By Training Type" description="Invitations by Online, Offline or LMS training.">
            <Bars data={countBy(trainings, r => r.type ?? "Not set")} unit={["invitation", "invitations"]} emptyText={emptyText} />
          </ChartCard>
        </ChartRow>
        <ChartRow layout="four">
          <ChartCard title="Participation" description="Invitations by attendance or training status.">
            <Composition data={PARTICIPATION_STATUSES.map(s => ({ name: s, value: trainings.filter(r => r.status === s).length }))} unit={["invitation", "invitations"]} onSelect={s => open(`?status=${encodeURIComponent(s)}`)} />
          </ChartCard>
          <ChartCard title="Request Status" description="Training requests by decision.">
            <Composition data={["Pending", "Approved", "Rejected"].map(s => ({ name: s, value: requests.filter(r => r.status === s).length }))} unit={["request", "requests"]} onSelect={s => open(`?record=Request&status=${encodeURIComponent(s)}`)} />
          </ChartCard>
          <ChartCard title="By Programme" description="Trainings with the most invitees in scope.">
            <Bars data={countBy(trainings, r => r.title)} unit={["invitation", "invitations"]} emptyText={emptyText} />
          </ChartCard>
          <ChartCard title="By Branch" description="Invitations per branch.">
            <Bars data={countBy(trainings, r => branch(r.employeeId))} unit={["invitation", "invitations"]} emptyText={emptyText} />
          </ChartCard>
        </ChartRow>
      </OverviewSection>

      <Card padded={false}>
        <div className="p-4 pb-0">
          <SectionHeader title="Recent Participation" description="The latest training invitations for the selected people."
            action={<Button type="button" variant="ghost" size="sm" className="h-8 text-[12px]" style={{ color: LEAD }} onClick={() => open()}>View all participants <ArrowRight /></Button>} />
        </div>
        {recent.length === 0 ? <div className="px-4"><EmptyNote>{emptyText} Change the filters or the reporting period, or Reset all.</EmptyNote></div> : viewMode === "mobile" ? (
          <ul className="grid gap-2 border-t border-border p-3">
            {recent.map(r => (
              <li key={r.id} className="rounded-lg border border-border bg-white p-3">
                <PersonCell employee={directory.get(r.employeeId)} />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px]" style={{ color: TEXT }}><span className="min-w-0 truncate font-semibold">{r.title}</span><RecordStatus status={r.status} /></div>
                <p className="mt-1 text-[11px]" style={{ color: TEXT }}>{formatDate(r.date)}{r.type ? ` · ${r.type}` : ""}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead className="border-y border-border bg-muted/40"><tr><Th>Employee</Th><Th>Training</Th><Th>Type</Th><Th>Date</Th><Th>Status</Th></tr></thead>
              <tbody className="divide-y divide-border">
                {recent.map(r => (
                  <tr key={r.id} className="hover:bg-muted/40">
                    <Td><PersonCell employee={directory.get(r.employeeId)} /></Td>
                    <Td><span className="font-semibold">{r.title}</span><span className="block text-[11px]">{r.course}</span></Td>
                    <Td>{r.type ?? "N/A"}</Td><Td>{formatDate(r.date)}</Td><Td><RecordStatus status={r.status} /></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {activities}
    </div>
  );
}

// ─── Participants ─────────────────────────────────────────────────────────────
type SortKey = "name" | "department" | "title" | "date" | "status";
const RECORD_KINDS = ["Training", "Request"];
const REQUEST_STATUSES = ["Pending", "Approved", "Rejected"];

export function ParticipantsPage() {
  const viewMode = useContext(ViewModeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const directory = useDirectory();
  useLd(); // request decisions change the records
  const params = new URLSearchParams(location.search);
  const employeeId = employeeFromSearch(location.search);
  const status = params.get("status") ?? ALL;
  const department = params.get("department") ?? ALL;
  const record = params.get("record") ?? ALL;
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "date", direction: "desc" });
  const setParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(location.search);
    Object.entries(changes).forEach(([key, value]) => { if (value === null || value === ALL) next.delete(key); else next.set(key, value); });
    navigate({ pathname: location.pathname, search: next.toString() ? `?${next}` : "" }, { replace: true });
  };
  const person = employeeId ? directory.get(employeeId) : undefined;
  const all = ldRecords();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter(r => {
      const e = directory.get(r.employeeId);
      if (employeeId && r.employeeId !== employeeId) return false;
      if (record !== ALL && r.kind !== record) return false;
      if (status !== ALL && r.status !== status) return false;
      if (department !== ALL && e?.department !== department) return false;
      if (q && !`${e ? `${fullName(e)} ${e.staffId} ${e.jobRole}` : ""} ${r.title}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const dir = sort.direction === "asc" ? 1 : -1;
    const value = (r: LdRecord) => {
      const e = directory.get(r.employeeId);
      return sort.key === "name" ? (e ? fullName(e) : "") : sort.key === "department" ? e?.department ?? "" : sort.key === "title" ? r.title : sort.key === "status" ? r.status : r.date;
    };
    return [...list].sort((a, b) => value(a).localeCompare(value(b)) * dir || a.id.localeCompare(b.id));
  }, [all, query, status, department, record, sort, employeeId, directory]);
  const paged = usePaged(rows, 20, `${query}|${status}|${department}|${record}|${sort.key}|${sort.direction}|${employeeId}`);
  const isMobile = viewMode === "mobile";
  const statuses = record === "Request" ? REQUEST_STATUSES : record === "Training" ? PARTICIPATION_STATUSES : [...PARTICIPATION_STATUSES, ...REQUEST_STATUSES];
  const activeFilters = [status, department, record].filter(v => v !== ALL).length;

  return (
    <>
      <SimulatedNote>{LEARNING_DEMO_NOTE}</SimulatedNote>
      {employeeId && <EmployeeScopeChip name={person ? fullName(person) : `employee #${employeeId}`} onClear={() => setParams({ employee: null })} />}
      <ListToolbar search={query} onSearch={setQuery} placeholder="Search by name, staff ID, role or training…" searchLabel="Search participants"
        activeFilters={activeFilters} onClearFilters={() => setParams({ status: null, department: null, record: null })}
        summary={`${rows.length.toLocaleString()} records`}
        filters={<>
          <FilterSelect label="Record" value={record} options={RECORD_KINDS} allLabel="Trainings and requests" onChange={v => setParams({ record: v, status: null })} />
          <FilterSelect label="Status" value={status} options={statuses} allLabel="All statuses" onChange={v => setParams({ status: v })} />
          {!employeeId && <FilterSelect label="Department" value={department} options={DEPARTMENTS} allLabel="All departments" onChange={v => setParams({ department: v })} />}
        </>} />
      <Card padded={false}>
        {rows.length === 0 ? <div className="px-4"><EmptyNote>{employeeId ? "This person has no training records with these filters." : "No training records match. Clear the search or change the filters."}</EmptyNote></div>
          : isMobile ? (
            <ul className="grid gap-2 p-3">
              {paged.rows.map(r => (
                <li key={r.id} className="min-w-0 rounded-lg border border-border bg-white p-3">
                  <PersonCell employee={directory.get(r.employeeId)} />
                  <p className="mt-2 break-words text-[12px] font-semibold" style={{ color: TEXT }}>{r.title}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: TEXT }}>
                    <span>{r.kind === "Request" ? "Training request" : r.type ?? "Training"} · {formatDate(r.date)}</span><RecordStatus status={r.status} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse">
                <thead className="border-b border-border bg-muted/40">
                  <tr>
                    <SortHeader label="Employee" sortKey="name" sort={sort} onSort={setSort} />
                    <SortHeader label="Department" sortKey="department" sort={sort} onSort={setSort} />
                    <SortHeader label="Training" sortKey="title" sort={sort} onSort={setSort} />
                    <Th>Record</Th>
                    <SortHeader label="Date" sortKey="date" sort={sort} onSort={setSort} />
                    <SortHeader label="Status" sortKey="status" sort={sort} onSort={setSort} />
                    <Th align="right">Cost share</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paged.rows.map(r => (
                    <tr key={r.id} className="hover:bg-muted/40">
                      <Td><PersonCell employee={directory.get(r.employeeId)} /></Td>
                      <Td>{directory.get(r.employeeId)?.department ?? "Not on record"}</Td>
                      <Td><span className="font-semibold">{r.title}</span>{r.kind === "Training" && <span className="block text-[11px]">{r.course} · {r.facilitator}</span>}</Td>
                      <Td>{r.kind === "Request" ? "Request" : r.type ?? "Training"}</Td>
                      <Td>{formatDate(r.date)}</Td>
                      <Td><RecordStatus status={r.status} /></Td>
                      <Td align="right">{r.kind === "Training" ? naira(r.costShare) : "–"}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {rows.length > 0 && <Pager paged={paged as never} label="records" />}
      </Card>
    </>
  );
}
