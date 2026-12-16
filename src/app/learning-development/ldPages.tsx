// The six Learning & Development pages from Figma: Overview, Trainings, Requests, Feedback, Courses and Budget (the
// menu calls Budget "Expenditure", as drawn). The test module and the Concept render these pages; `concept` switches
// to Employee Module cards and adds facet filters (from the Concept's sidebar) to the long lists.
import { useState } from "react";
import { Button } from "../components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { C, type ViewMode } from "../tokens";
import { StatusPill } from "../attendance/attendanceUi";
import { useFacets, type FacetDef } from "../volunteering-concept/facets";
import {
  BUDGET_METRICS, COURSE_METRICS, DAY_18_TRAININGS, CALENDAR_DAYS, FEEDBACK_METRICS, FILTER_DEPARTMENTS, OVERVIEW_METRICS, PROGRAMS, RECENT_EXPENDITURE, REQUEST_METRICS, TOP_LISTS, TRAINING_METRICS,
  ldDate, naira, useLd, type Budget, type Course, type GroupBy, type Training, type TrainingRequest,
} from "./ldData";
import type { LdDialog } from "./ldDialogs";
import { ActivityChart, DataTable, DEFAULT_METRIC_FILTER, ExpenditureChart, GroupBars, Invitees, ListPager, ListToolbar, MetricsCard, SimpleSelect, Stars, TEXT, TrainingCalendar, UnderlineTabs, useLdList, type Column, type ListConfig, type MetricFilter } from "./ldUi";
import type { LdPage } from "./LdModule";

export type LdPageProps = { viewMode: ViewMode; openDialog: (dialog: LdDialog) => void; onNavigate: (page: LdPage) => void; concept?: boolean };

function Card({ title, action, children, concept, label }: { title?: string; action?: React.ReactNode; children: React.ReactNode; concept?: boolean; label?: string }) {
  return (
    <section className={`min-w-0 ${concept ? "rounded-xl border border-border bg-white p-4" : "rounded-2xl border border-border p-4"}`} style={concept ? undefined : { background: C.white }} aria-label={label ?? title}>
      {(title || action) && <div className="mb-3 flex flex-wrap items-center justify-between gap-2">{title && <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}
const useMetricFilter = () => useState<MetricFilter>(DEFAULT_METRIC_FILTER);
const statusTone = (s: string | null) => (s === "Completed" || s === "Approved" ? "success" : s === "Ongoing" ? "neutral" : s === "Rejected" ? "error" : "warning") as "success" | "neutral" | "error" | "warning";
const twoCol = (viewMode: ViewMode, desktop: string) => (viewMode === "desktop" ? desktop : "minmax(0,1fr)");

// ─── Column sets and list configs ─────────────────────────────────────────────
const trainingConfig: ListConfig<Training> = { search: t => `${t.name} ${t.course} ${t.facilitator}`, type: t => t.type, date: t => (t.details?.startDate ? [t.details.startDate, t.details.endDate || t.details.startDate] : null), cost: t => t.cost };
const courseConfig: ListConfig<Course> = { search: c => `${c.title} ${c.skills.map(s => s.skill).join(" ")}`, department: () => null, date: () => null };
const requestConfig: ListConfig<TrainingRequest> = { search: r => `${r.employee} ${r.course}`, department: () => null, date: r => (r.requestDate ? [r.requestDate] : null) };
const budgetConfig: ListConfig<Budget> = { search: b => `${b.name} ${b.department}`, department: b => b.department, date: b => [b.startDate, b.endDate] };
const feedbackCourseConfig: ListConfig<Course> = { search: c => `${c.title} ${c.facilitator}`, type: c => c.category, date: () => null, cost: c => c.cost };

const trainingColumns = (openDialog: LdPageProps["openDialog"], withStatus: boolean, concept?: boolean): Array<Column<Training>> => [
  { label: "Training Name", cell: t => t.name || "N/A" },
  { label: "Course Title", cell: t => t.course || "N/A" },
  { label: "Facilitator", cell: t => t.facilitator || "N/A" },
  { label: "Training Type", cell: t => t.type ?? "N/A" },
  withStatus ? { label: "Status", cell: t => (t.status ? (concept ? <StatusPill tone={statusTone(t.status)}>{t.status}</StatusPill> : t.status) : "N/A") }
    : { label: "Rating", cell: t => <span onClick={e => e.stopPropagation()}><Stars value={t.rating} label={t.name} onSeeAll={() => openDialog({ kind: "view-feedback", trainingId: t.id })} /></span> },
  { label: "Cost", cell: t => naira(t.cost) },
  { label: "Invitees", cell: t => <Invitees names={t.details?.invitees} count={t.invitedCount} /> },
];
const courseColumns: Array<Column<Course>> = [
  { label: "Course Title", cell: c => c.title },
  { label: "Course Category", cell: c => c.category },
  { label: "Skills", cell: c => { const s = c.skills.map(k => k.skill).join(", "); return s.length > 28 ? `${s.slice(0, 26)}...` : s || "N/A"; } },
];
const requestColumns = (concept?: boolean): Array<Column<TrainingRequest>> => [
  { label: "Employee Name", cell: r => r.employee },
  { label: "Course Title", cell: r => r.course },
  { label: "Request Date", cell: r => ldDate(r.requestDate) },
  { label: "Start Date", cell: r => ldDate(r.startDate) },
  ...(concept ? [{ label: "Status", cell: (r: TrainingRequest) => <StatusPill tone={statusTone(r.status)}>{r.status}</StatusPill> }] : []),
];

// Concept facet filters for the long lists (sidebar on desktop, drawer on phones).
const TRAINING_FACETS: FacetDef[] = [{ key: "type", label: "Training Type", values: ["Online", "Offline", "LMS"] }, { key: "status", label: "Status", values: ["Completed", "Ongoing", "On-hold", "Not set"] }];
const pickTraining = (t: Training, key: string) => (key === "type" ? t.type ?? "Not set" : t.status ?? "Not set");
const COURSE_FACETS: FacetDef[] = [{ key: "category", label: "Course Category", values: ["Online", "Offline", "LMS"] }];
const pickCourse = (c: Course) => c.category;
const BUDGET_FACETS: FacetDef[] = [{ key: "department", label: "Department" }];
const pickBudget = (b: Budget) => b.department;
const REQUEST_FACETS: FacetDef[] = [{ key: "status", label: "Status", values: ["Pending", "Approved", "Rejected"] }];
const pickRequest = (r: TrainingRequest) => r.status;

// ─── Overview ─────────────────────────────────────────────────────────────────
export function RecentActivities({ viewMode, openDialog }: LdPageProps) {
  const { trainings, courses, requests } = useLd();
  const [tab, setTab] = useState<"trainings" | "courses" | "requests">("trainings");
  const tList = useLdList(trainings, trainingConfig);
  const cList = useLdList(courses, courseConfig);
  const rList = useLdList(requests, requestConfig);
  return (
    <>
      <UnderlineTabs label="Recent Activities" value={tab} onChange={setTab} tabs={[{ id: "trainings", label: "Trainings" }, { id: "courses", label: "Courses" }, { id: "requests", label: "Requests" }]} />
      {tab === "trainings" && <><ListToolbar list={tList} viewMode={viewMode} /><DataTable rows={tList.pageRows} offset={tList.offset} columns={trainingColumns(openDialog, false)} onOpen={t => openDialog({ kind: "training-details", id: t.id })} openLabel={t => `View ${t.name}`} empty="No trainings found" /><ListPager list={tList} label="trainings" /></>}
      {tab === "courses" && <><ListToolbar list={cList} departments={FILTER_DEPARTMENTS.slice(1)} viewMode={viewMode} /><DataTable rows={cList.pageRows} offset={cList.offset} columns={courseColumns} onOpen={c => openDialog({ kind: "view-course", id: c.id })} openLabel={c => `View ${c.title}`} empty={cList.applied.department || cList.applied.date ? "Department and date are not recorded for the sample courses." : "No courses found"} minWidth={560} /><ListPager list={cList} label="courses" /></>}
      {tab === "requests" && <><ListToolbar list={rList} departments={FILTER_DEPARTMENTS.slice(1)} viewMode={viewMode} /><DataTable rows={rList.pageRows} offset={rList.offset} columns={requestColumns()} onOpen={r => openDialog({ kind: "request-details", id: r.id })} openLabel={r => `View request from ${r.employee}`} empty={rList.applied.department ? "Department is not recorded for the sample requests." : "No requests found"} minWidth={560} /><ListPager list={rList} label="requests" /></>}
    </>
  );
}

export function Overview(props: LdPageProps) {
  const { viewMode, openDialog, onNavigate, concept } = props;
  const [filter, setFilter] = useMetricFilter();
  const [groupBy, setGroupBy] = useState<GroupBy>("Department");
  const create = <Button type="button" size="sm" className="h-8 text-xs" onClick={() => openDialog({ kind: "create-training" })}>Create Training</Button>;
  return (
    <div className="grid gap-4">
      <MetricsCard title="Key Training Metrics" metrics={OVERVIEW_METRICS} filter={filter} setFilter={setFilter} concept={concept} viewMode={viewMode} />
      <Card title="Recent Activities" label="Recent Activities chart" concept={concept} action={<Button type="button" size="sm" className="h-8 text-xs" onClick={() => onNavigate("feedback")}>View Feedback</Button>}>
        <p className="mb-1 text-[10px]" style={{ color: TEXT }}>Total Trainings & Courses, 2023 (values read from the design).</p>
        <ActivityChart concept={concept} />
      </Card>
      <Card concept={concept} label="Filter Training by" action={<div className="flex w-full flex-wrap items-center justify-between gap-2"><span className="flex items-center gap-2 text-[12px]" style={{ color: TEXT }}>Filter Training by <SimpleSelect label="Filter Training by" value={groupBy} options={["Department", "Cadre", "Branch"]} onChange={v => setGroupBy(v as GroupBy)} className="w-36" /></span>{create}</div>}>
        <div className="grid gap-4" style={{ gridTemplateColumns: twoCol(viewMode, "minmax(0,1fr) minmax(0,2fr)") }}>
          <GroupBars groupBy={groupBy} concept={concept} />
          <div className="overflow-x-auto rounded-md border border-border">
            <Table style={{ minWidth: 560 }}>
              <TableHeader><TableRow>{["Program Name", "Invited", "Trained", "Uniquely Trained", "Cost"].map(h => <TableHead key={h} className="text-[11px]">{h}</TableHead>)}</TableRow></TableHeader>
              <TableBody>{PROGRAMS.map(p => <TableRow key={p.name}><TableCell className="text-[11px]" style={{ color: TEXT }}>{p.name}</TableCell><TableCell className="text-[11px]">{p.invited}</TableCell><TableCell className="text-[11px]">{p.trained}</TableCell><TableCell className="text-[11px]">{p.unique}</TableCell><TableCell className="text-[11px]">{naira(p.cost)}</TableCell></TableRow>)}</TableBody>
            </Table>
            <p className="border-t border-border px-3 py-2 text-center text-[11px]" style={{ color: TEXT }}>1 of 1</p>
          </div>
        </div>
      </Card>
      <Card title="Recent Activities" label="Recent Activities table" concept={concept} action={create}><RecentActivities {...props} /></Card>
    </div>
  );
}

// ─── Trainings ────────────────────────────────────────────────────────────────
export function Trainings({ viewMode, openDialog, concept }: LdPageProps) {
  const { trainings } = useLd();
  const [filter, setFilter] = useMetricFilter();
  const [day, setDay] = useState(18);
  const faceted = useFacets(trainings, TRAINING_FACETS, pickTraining);
  const list = useLdList(faceted, trainingConfig);
  const create = <Button type="button" size="sm" className="h-8 text-xs" onClick={() => openDialog({ kind: "create-training" })}>Create Training</Button>;
  const info = CALENDAR_DAYS[day];
  return (
    <div className="grid gap-4">
      <MetricsCard title="Key Training Metrics" metrics={TRAINING_METRICS} lists={TOP_LISTS.trainings} filter={filter} setFilter={setFilter} departmentFilter concept={concept} viewMode={viewMode} />
      <div className="grid gap-4" style={{ gridTemplateColumns: twoCol(viewMode, "minmax(0,2fr) minmax(0,3fr)") }}>
        <Card concept={concept} label="Training calendar"><TrainingCalendar selected={day} onSelect={setDay} /></Card>
        <Card title="Selected Day Information" concept={concept} action={create}>
          <p className="mb-2 text-[11px]" style={{ color: TEXT }}>{String(day).padStart(2, "0")}/02/2023{info ? ` · ${info.trainings} trainings · ${info.invited} invited` : ""}</p>
          {day === 18 ? (
            <div className="overflow-x-auto rounded-md border border-border">
              <Table style={{ minWidth: 520 }}>
                <TableHeader><TableRow>{["#", "Training Name", "Course Title", "Total Invited", "Time", "Cost"].map(h => <TableHead key={h} className="text-[11px]">{h}</TableHead>)}</TableRow></TableHeader>
                <TableBody>{DAY_18_TRAININGS.map((t, i) => <TableRow key={t.name}><TableCell className="text-[11px]">{i + 1}</TableCell><TableCell className="text-[11px]" style={{ color: TEXT }}>{t.name}</TableCell><TableCell className="text-[11px]" style={{ color: TEXT }}>{t.course}</TableCell><TableCell className="text-[11px]">{t.invited}</TableCell><TableCell className="text-[11px]">{t.time}</TableCell><TableCell className="text-[11px]">{naira(t.cost)}</TableCell></TableRow>)}</TableBody>
              </Table>
            </div>
          ) : <p className="rounded-md border border-dashed border-border p-6 text-center text-[12px]" style={{ color: TEXT }} role="status">{info ? "The design lists the trainings for 18 February only. The figures above are from the day's hover card." : "No trainings on this day."}</p>}
        </Card>
      </div>
      <Card title="All Trainings" concept={concept} action={create}>
        <ListToolbar list={list} viewMode={viewMode} />
        <DataTable rows={list.pageRows} offset={list.offset} columns={trainingColumns(openDialog, true, concept)} onOpen={t => openDialog({ kind: "training-details", id: t.id })} openLabel={t => `View ${t.name}`} empty={list.applied.date ? "Dates are recorded only for the first training and trainings you create." : "No trainings found"} />
        <ListPager list={list} label="trainings" />
      </Card>
    </div>
  );
}

// ─── Requests ─────────────────────────────────────────────────────────────────
export function Requests({ viewMode, openDialog, concept }: LdPageProps) {
  const { requests } = useLd();
  const [filter, setFilter] = useMetricFilter();
  const faceted = useFacets(requests, REQUEST_FACETS, pickRequest);
  const list = useLdList(faceted, requestConfig);
  return (
    <div className="grid gap-4">
      <MetricsCard title="Key Requests Metrics" metrics={REQUEST_METRICS} lists={TOP_LISTS.requests} filter={filter} setFilter={setFilter} concept={concept} viewMode={viewMode} />
      <Card title="All Requests" concept={concept}>
        <ListToolbar list={list} departments={FILTER_DEPARTMENTS.slice(1)} viewMode={viewMode} />
        <DataTable rows={list.pageRows} offset={list.offset} columns={requestColumns(concept)} onOpen={r => openDialog({ kind: "request-details", id: r.id })} openLabel={r => `View request from ${r.employee}`} empty={list.applied.department ? "Department is not recorded for the sample requests." : "No requests found"} minWidth={600} />
        <ListPager list={list} label="requests" />
      </Card>
    </div>
  );
}

// ─── Feedback ─────────────────────────────────────────────────────────────────
export function Feedback({ viewMode, openDialog, concept }: LdPageProps) {
  const { trainings, courses } = useLd();
  const [filter, setFilter] = useMetricFilter();
  const [tab, setTab] = useState<"trainings" | "courses">("trainings");
  const tList = useLdList(trainings, trainingConfig);
  const cList = useLdList(courses, feedbackCourseConfig);
  const tColumns: Array<Column<Training>> = [
    { label: "Training Name", cell: t => t.name }, { label: "Course Title", cell: t => t.course || "N/A" }, { label: "Cost", cell: t => naira(t.cost) },
    { label: "Rating", cell: t => <span onClick={e => e.stopPropagation()}><Stars value={t.rating} label={t.name} onSeeAll={() => openDialog({ kind: "view-feedback", trainingId: t.id })} /></span> },
    { label: "Total Invited", cell: t => t.invitedCount ?? "N/A" }, { label: "Attendance", cell: t => t.attendance ?? "N/A" },
  ];
  const cColumns: Array<Column<Course>> = [
    { label: "Course Title", cell: c => c.title }, { label: "Cost", cell: c => naira(c.cost) }, { label: "Course Type", cell: c => c.category },
    { label: "Rating", cell: c => <Stars value={c.rating} label={c.title} /> }, { label: "Facilitator", cell: c => c.facilitator || "N/A" }, { label: "Learning Path", cell: c => c.learningPath || "N/A" },
  ];
  return (
    <div className="grid gap-4">
      <MetricsCard title="Key Feedback Metrics" metrics={FEEDBACK_METRICS} lists={TOP_LISTS.feedback} filter={filter} setFilter={setFilter} departmentFilter concept={concept} viewMode={viewMode} />
      <Card title="All Feedback" concept={concept} action={<Button type="button" size="sm" className="h-8 text-xs" onClick={() => openDialog({ kind: "create-training" })}>Create Training</Button>}>
        <UnderlineTabs label="All Feedback" value={tab} onChange={setTab} tabs={[{ id: "trainings", label: "Trainings" }, { id: "courses", label: "Courses" }]} />
        {tab === "trainings"
          ? <><ListToolbar list={tList} viewMode={viewMode} /><DataTable rows={tList.pageRows} offset={tList.offset} columns={tColumns} onOpen={t => openDialog({ kind: "training-details", id: t.id })} openLabel={t => `View ${t.name}`} empty="No trainings found" /><ListPager list={tList} label="trainings" /></>
          : <><ListToolbar list={cList} viewMode={viewMode} /><DataTable rows={cList.pageRows} offset={cList.offset} columns={cColumns} onOpen={c => openDialog({ kind: "view-course", id: c.id })} openLabel={c => `View ${c.title}`} empty={cList.applied.date ? "Dates are not recorded for the sample courses." : "No courses found"} /><ListPager list={cList} label="courses" /></>}
      </Card>
    </div>
  );
}

// ─── Courses ──────────────────────────────────────────────────────────────────
export function Courses({ viewMode, openDialog, concept }: LdPageProps) {
  const { courses } = useLd();
  const [filter, setFilter] = useMetricFilter();
  const faceted = useFacets(courses, COURSE_FACETS, pickCourse);
  const list = useLdList(faceted, courseConfig);
  return (
    <div className="grid gap-4">
      <MetricsCard title="Key Courses Metrics" metrics={COURSE_METRICS} lists={TOP_LISTS.courses} filter={filter} setFilter={setFilter} concept={concept} viewMode={viewMode} />
      <Card title="All Courses" concept={concept} action={<Button type="button" size="sm" className="h-8 text-xs" onClick={() => openDialog({ kind: "create-course" })}>Create Course</Button>}>
        <ListToolbar list={list} departments={FILTER_DEPARTMENTS.slice(1)} viewMode={viewMode} />
        <DataTable rows={list.pageRows} offset={list.offset} columns={courseColumns} onOpen={c => openDialog({ kind: "view-course", id: c.id })} openLabel={c => `View ${c.title}`} empty={list.applied.department || list.applied.date ? "Department and date are not recorded for the sample courses." : "No courses found"} minWidth={560} />
        <ListPager list={list} label="courses" />
      </Card>
    </div>
  );
}

// ─── Budget (menu: Expenditure) ───────────────────────────────────────────────
export function BudgetPage({ viewMode, openDialog, concept }: LdPageProps) {
  const { budgets } = useLd();
  const [filter, setFilter] = useMetricFilter();
  const faceted = useFacets(budgets, BUDGET_FACETS, pickBudget);
  const list = useLdList(faceted, budgetConfig);
  const departments = [...new Set(budgets.map(b => b.department))].sort();
  const create = <Button type="button" size="sm" className="h-8 text-xs" onClick={() => openDialog({ kind: "create-budget" })}>Create Budget</Button>;
  const columns: Array<Column<Budget>> = [
    { label: "Budget Name", cell: b => b.name }, { label: "Department", cell: b => b.department }, { label: "Allocation", cell: b => naira(b.allocation) },
    { label: "Expenditure", cell: b => (b.expenditure === null ? "₦0" : naira(b.expenditure)) }, { label: "Start Date", cell: b => ldDate(b.startDate) }, { label: "End Date", cell: b => ldDate(b.endDate) },
  ];
  return (
    <div className="grid gap-4">
      <MetricsCard title="Key Expenditure Metrics" metrics={BUDGET_METRICS} lists={TOP_LISTS.budget} filter={filter} setFilter={setFilter} departmentFilter concept={concept} viewMode={viewMode} />
      <div className="grid gap-4" style={{ gridTemplateColumns: twoCol(viewMode, "minmax(0,2fr) minmax(0,3fr)") }}>
        <Card title="Expenditure Graph Report" concept={concept}><div className="pb-6 pl-1 pr-3"><ExpenditureChart concept={concept} /></div></Card>
        <Card title="Recent Training Expenditure" concept={concept} action={create}>
          <div className="overflow-x-auto rounded-md border border-border">
            <Table style={{ minWidth: 520 }}>
              <TableHeader><TableRow>{["#", "Training Name", "Course Title", "Total Trained", "Total Cost"].map(h => <TableHead key={h} className="text-[11px]">{h}</TableHead>)}</TableRow></TableHeader>
              <TableBody>{RECENT_EXPENDITURE.map((r, i) => <TableRow key={r.name}><TableCell className="text-[11px]">{i + 1}</TableCell><TableCell className="text-[11px]" style={{ color: TEXT }}>{r.name}</TableCell><TableCell className="text-[11px]" style={{ color: TEXT }}>{r.course}</TableCell><TableCell className="text-[11px]">{r.trained}</TableCell><TableCell className="text-[11px]">{naira(r.cost)}</TableCell></TableRow>)}</TableBody>
            </Table>
          </div>
        </Card>
      </div>
      <Card title="All Budgets" concept={concept} action={create}>
        <ListToolbar list={list} departments={departments} viewMode={viewMode} />
        <DataTable rows={list.pageRows} offset={list.offset} columns={columns} onOpen={b => openDialog({ kind: "view-budget", id: b.id })} openLabel={b => `View ${b.name} budget`} empty="No budgets found" />
        <ListPager list={list} label="budgets" />
      </Card>
    </div>
  );
}
