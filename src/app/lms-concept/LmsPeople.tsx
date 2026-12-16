// LMS Concept Dashboard and Learners pages, built on the employee-linked course records (learningRecords.ts).
// Employee Module is the master template: the Dashboard uses the Employee Overview sections (concept-shared/OverviewKit)
// and is scoped by the global filter band (by enrolment date); Learners uses the All Employees toolbar and table card.
import { useContext, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ArrowRight, Bookmark, CircleCheck, Clock3, User } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, EmptyNote, Pager, SortHeader, TEXT, Td, Th, ViewModeContext, usePaged, type SortState } from "../attendance-concept/ui/kit";
import { SimulatedNote } from "../concept-shared/ConceptFrame";
import { StudyAnalyticsSection } from "./pages";
import { Bars, ChartCard, ChartRow, Composition, LEAD, OverviewSection, SectionHeader, SummarySection, TrendChart } from "../concept-shared/OverviewKit";
import { periodText, type OverviewFilterState } from "../concept-shared/OverviewFilters";
import { DEPARTMENTS, PersonCell, employeeFromSearch, useDirectory } from "../concept-shared/people";
import { formatDate, fullName } from "../workforce";
import { LEARNING_DEMO_NOTE, STUDY_STATES, courseRecords, learnersPath, type CourseRecord } from "../learning-development-concept/learningRecords";
import { ALL, EmployeeScopeChip, FilterSelect, ListToolbar, RecordStatus, countBy, monthlyPoints, percent } from "../learning-development-concept/learningUi";

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function LmsOverviewPage({ filters }: { filters: OverviewFilterState }) {
  const viewMode = useContext(ViewModeContext);
  const navigate = useNavigate();
  const directory = useDirectory();
  const records = useMemo(() => courseRecords().filter(r => filters.matches(directory.get(r.employeeId)) && filters.inRange(r.date)), [filters, directory]);
  const count = (status: string) => records.filter(r => r.status === status).length;
  const learners = new Set(records.map(r => r.employeeId));
  const inProgress = count("In-Progress"), completed = count("Completed"), later = count("Study Later");
  const period = periodText(filters.range);
  const open = (query = "") => navigate(`${learnersPath()}${query}`);
  const emp = (id: number) => directory.get(id);
  const recent = useMemo(() => [...records].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id)).slice(0, 8), [records]);
  const emptyText = `No course enrolments for the selected people in ${period}.`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <SimulatedNote>{LEARNING_DEMO_NOTE}</SimulatedNote>
      <SummarySection title="Study Report" description={`Course enrolments and progress, enrolled ${period}.`} kpis={[
        { label: "Employees Learning", value: learners.size, compare: `${records.length.toLocaleString()} enrolments · ${percent(completed, records.length)} completed`, icon: User, onClick: () => open(), info: "People enrolled on at least one course in the period. The completion rate is completed enrolments out of all enrolments." },
        { label: "Courses In-Progress", value: inProgress, compare: "Enrolments being studied", icon: Clock3, onClick: () => open("?status=In-Progress"), info: "Enrolments that have started and are not finished." },
        { label: "Completed Courses", value: completed, compare: `${percent(completed, records.length)} of enrolments`, icon: CircleCheck, onClick: () => open("?status=Completed"), info: "Enrolments the employee has finished." },
        { label: "Study Later", value: later, compare: "Saved, not started", icon: Bookmark, onClick: () => open("?status=Study Later"), info: "Courses employees saved to study later." },
      ]} />

      <OverviewSection title="Learning Analytics" description="Enrolments and progress for the selected people and period. Select a bar to see the learners.">
        <ChartRow layout="trend">
          <ChartCard title="Enrolments by Month" description={`New course enrolments per month, ${period}.`} info="How many enrolments the selected people started each month.">
            <TrendChart points={monthlyPoints(filters.range, records.map(r => r.date))} valueLabel="enrolments" />
          </ChartCard>
          <ChartCard title="By Department" description="Enrolments per department.">
            <Bars data={countBy(records, r => emp(r.employeeId)?.department ?? "Not on record")} unit={["enrolment", "enrolments"]} onSelect={d => open(`?department=${encodeURIComponent(d)}`)} emptyText={emptyText} />
          </ChartCard>
          <ChartCard title="By Course" description="Enrolments per course.">
            <Bars data={countBy(records, r => r.title)} unit={["enrolment", "enrolments"]} onSelect={c => open(`?course=${encodeURIComponent(c)}`)} emptyText={emptyText} />
          </ChartCard>
        </ChartRow>
        <ChartRow layout="four">
          <ChartCard title="Progress" description="Enrolments by study state.">
            <Composition data={STUDY_STATES.map(s => ({ name: s, value: count(s) }))} unit={["enrolment", "enrolments"]} onSelect={s => open(`?status=${encodeURIComponent(s)}`)} />
          </ChartCard>
          <ChartCard title="Completed by Department" description="Completed enrolments per department.">
            <Bars data={countBy(records.filter(r => r.status === "Completed"), r => emp(r.employeeId)?.department ?? "Not on record")} unit={["completion", "completions"]} onSelect={d => open(`?status=Completed&department=${encodeURIComponent(d)}`)} emptyText={emptyText} />
          </ChartCard>
          <ChartCard title="By Category" description="Enrolments by course category.">
            <Bars data={countBy(records, r => r.category)} unit={["enrolment", "enrolments"]} emptyText={emptyText} />
          </ChartCard>
          <ChartCard title="By Branch" description="Enrolments per branch.">
            <Bars data={countBy(records, r => emp(r.employeeId)?.branch ?? "Not on record")} unit={["enrolment", "enrolments"]} emptyText={emptyText} />
          </ChartCard>
        </ChartRow>
      </OverviewSection>
      <StudyAnalyticsSection />

      <Card padded={false}>
        <div className="p-4 pb-0">
          <SectionHeader title="Recent Activity" description="The latest course enrolments for the selected people."
            action={<Button type="button" variant="ghost" size="sm" className="h-8 text-[12px]" style={{ color: LEAD }} onClick={() => open()}>View all learners <ArrowRight /></Button>} />
        </div>
        {recent.length === 0 ? <div className="px-4"><EmptyNote>{emptyText} Change the filters or the reporting period, or Reset all.</EmptyNote></div> : viewMode === "mobile" ? (
          <ul className="grid gap-2 border-t border-border p-3">
            {recent.map(r => (
              <li key={r.id} className="rounded-lg border border-border bg-white p-3">
                <PersonCell employee={emp(r.employeeId)} />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px]" style={{ color: TEXT }}><span className="min-w-0 truncate font-semibold">{r.title}</span><RecordStatus status={r.status} /></div>
                <p className="mt-1 text-[11px]" style={{ color: TEXT }}>Enrolled {formatDate(r.date)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead className="border-y border-border bg-muted/40"><tr><Th>Employee</Th><Th>Course</Th><Th>Category</Th><Th>Enrolled</Th><Th>Progress</Th></tr></thead>
              <tbody className="divide-y divide-border">
                {recent.map(r => (
                  <tr key={r.id} className="hover:bg-muted/40">
                    <Td><PersonCell employee={emp(r.employeeId)} /></Td>
                    <Td><span className="font-semibold">{r.title}</span></Td><Td>{r.category}</Td><Td>{formatDate(r.date)}</Td><Td><RecordStatus status={r.status} /></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── Learners ─────────────────────────────────────────────────────────────────
type SortKey = "name" | "department" | "title" | "date" | "status";

export function LearnersPage() {
  const viewMode = useContext(ViewModeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const directory = useDirectory();
  const params = new URLSearchParams(location.search);
  const employeeId = employeeFromSearch(location.search);
  const status = params.get("status") ?? ALL;
  const department = params.get("department") ?? ALL;
  const course = params.get("course") ?? ALL;
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "date", direction: "desc" });
  const setParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(location.search);
    Object.entries(changes).forEach(([key, value]) => { if (value === null || value === ALL) next.delete(key); else next.set(key, value); });
    navigate({ pathname: location.pathname, search: next.toString() ? `?${next}` : "" }, { replace: true });
  };
  const person = employeeId ? directory.get(employeeId) : undefined;
  const all = courseRecords();
  const courses = useMemo(() => [...new Set(all.map(r => r.title))].sort((a, b) => a.localeCompare(b)), [all]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter(r => {
      const e = directory.get(r.employeeId);
      if (employeeId && r.employeeId !== employeeId) return false;
      if (status !== ALL && r.status !== status) return false;
      if (course !== ALL && r.title !== course) return false;
      if (department !== ALL && e?.department !== department) return false;
      if (q && !`${e ? `${fullName(e)} ${e.staffId} ${e.jobRole}` : ""} ${r.title}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const dir = sort.direction === "asc" ? 1 : -1;
    const value = (r: CourseRecord) => {
      const e = directory.get(r.employeeId);
      return sort.key === "name" ? (e ? fullName(e) : "") : sort.key === "department" ? e?.department ?? "" : sort.key === "title" ? r.title : sort.key === "status" ? r.status : r.date;
    };
    return [...list].sort((a, b) => value(a).localeCompare(value(b)) * dir || a.id.localeCompare(b.id));
  }, [all, query, status, course, department, sort, employeeId, directory]);
  const paged = usePaged(rows, 20, `${query}|${status}|${course}|${department}|${sort.key}|${sort.direction}|${employeeId}`);
  const isMobile = viewMode === "mobile";
  const activeFilters = [status, course, department].filter(v => v !== ALL).length;

  return (
    <>
      <SimulatedNote>{LEARNING_DEMO_NOTE}</SimulatedNote>
      {employeeId && <EmployeeScopeChip name={person ? fullName(person) : `employee #${employeeId}`} onClear={() => setParams({ employee: null })} />}
      <ListToolbar search={query} onSearch={setQuery} placeholder="Search by name, staff ID, role or course…" searchLabel="Search learners"
        activeFilters={activeFilters} onClearFilters={() => setParams({ status: null, course: null, department: null })}
        summary={`${rows.length.toLocaleString()} enrolments`}
        filters={<>
          <FilterSelect label="Progress" value={status} options={STUDY_STATES} allLabel="All progress" onChange={v => setParams({ status: v })} />
          <FilterSelect label="Course" value={course} options={courses} allLabel="All courses" onChange={v => setParams({ course: v })} />
          {!employeeId && <FilterSelect label="Department" value={department} options={DEPARTMENTS} allLabel="All departments" onChange={v => setParams({ department: v })} />}
        </>} />
      <Card padded={false}>
        {rows.length === 0 ? <div className="px-4"><EmptyNote>{employeeId ? "This person has no course enrolments with these filters." : "No enrolments match. Clear the search or change the filters."}</EmptyNote></div>
          : isMobile ? (
            <ul className="grid gap-2 p-3">
              {paged.rows.map(r => (
                <li key={r.id} className="min-w-0 rounded-lg border border-border bg-white p-3">
                  <PersonCell employee={directory.get(r.employeeId)} />
                  <p className="mt-2 break-words text-[12px] font-semibold" style={{ color: TEXT }}>{r.title}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: TEXT }}>
                    <span>{r.category} · Enrolled {formatDate(r.date)}</span><RecordStatus status={r.status} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] border-collapse">
                <thead className="border-b border-border bg-muted/40">
                  <tr>
                    <SortHeader label="Employee" sortKey="name" sort={sort} onSort={setSort} />
                    <SortHeader label="Department" sortKey="department" sort={sort} onSort={setSort} />
                    <SortHeader label="Course" sortKey="title" sort={sort} onSort={setSort} />
                    <Th>Category</Th>
                    <SortHeader label="Enrolled" sortKey="date" sort={sort} onSort={setSort} />
                    <SortHeader label="Progress" sortKey="status" sort={sort} onSort={setSort} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paged.rows.map(r => (
                    <tr key={r.id} className="hover:bg-muted/40">
                      <Td><PersonCell employee={directory.get(r.employeeId)} /></Td>
                      <Td>{directory.get(r.employeeId)?.department ?? "Not on record"}</Td>
                      <Td><span className="font-semibold">{r.title}</span></Td>
                      <Td>{r.category}</Td>
                      <Td>{formatDate(r.date)}</Td>
                      <Td><RecordStatus status={r.status} /></Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {rows.length > 0 && <Pager paged={paged as never} label="enrolments" />}
      </Card>
    </>
  );
}
