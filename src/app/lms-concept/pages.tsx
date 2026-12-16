// LMS Concept pages. Same functions, figures and records as the LMS test module, in Employee Module cards: KPI cards
// that open what is behind them, course cards with a status label and a plainly named action, and faceted filters
// (category, tag, rating, status) beside the course lists.
import { useState } from "react";
import { Bookmark, CircleCheck, Clock3, Info, Search, User } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { type ViewMode } from "../tokens";
import { StatusPill } from "../attendance/attendanceUi";
import { Card, EmptyNote, Kpi, KpiGrid, LEAD, Pager, SectionHeader, TEXT, Td, Th, grid, usePaged } from "../attendance-concept/ui/kit";
import { useFacets, type FacetDef } from "../volunteering-concept/facets";
import { ChartCard, ChartRow, OverviewSection } from "../concept-shared/OverviewKit";
import { CATEGORIES, MONTHS_SHORT, STUDY_COURSES, STUDY_FIGURES, WEEKS, lmsActions, ratingLabel, sortCourses, studyCategory, useLms, type Course, type StudyCourse } from "../lms/lmsData";
import type { LmsDialog } from "../lms/lmsDialogs";
import type { LmsPage } from "../lms/LmsModule";
import { CourseMeta, CourseThumb, FOCUS, LearningCurve, ScoreDonut, UploadBody, WeeklyStudyChart, uploadHeading, useUploadFlow } from "../lms/lmsUi";
import { RecommendationFilter } from "../lms/LmsModule";

export type PageProps = { viewMode: ViewMode; openDialog: (dialog: LmsDialog) => void; onNavigate: (page: LmsPage) => void };
const cols = (viewMode: ViewMode) => grid(viewMode, 4, 2, 1);
function Pick({ label, value, options, onChange, className = "w-28" }: { label: string; value: string; options: string[]; onChange: (v: string) => void; className?: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger size="sm" className={`${className} border-border bg-[var(--c-white)] text-xs`} aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent>
    </Select>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
const ICONS = { learning: User, progress: Clock3, completed: CircleCheck, later: Bookmark } as const;
export function Overview({ viewMode, openDialog, onNavigate }: PageProps) {
  const [month, setMonth] = useState("Jan");
  const [week, setWeek] = useState("Week 1");
  const [scoreMonth, setScoreMonth] = useState("Jan");
  const open = (key: (typeof STUDY_FIGURES)[number]["key"]) => (key === "later" ? openDialog({ kind: "study", view: "Study Later" }) : onNavigate("study-reports"));
  return (
    <>
      <Card>
        <SectionHeader title="Study Report" description="Employees' learning across all courses (sample figures from the design)." />
        <KpiGrid count={4}>{STUDY_FIGURES.map(f => <Kpi key={f.key} label={f.label} value={f.value} icon={ICONS[f.key]} onClick={() => open(f.key)} />)}</KpiGrid>
      </Card>
      <div className="grid gap-5" style={grid(viewMode, 2, 1, 1)}>
        <Card>
          <SectionHeader title="Weekly Study Report" description="Hours studied per day." action={<div className="flex gap-2"><Pick label="Month" value={month} options={MONTHS_SHORT} onChange={setMonth} className="w-20" /><Pick label="Week" value={week} options={WEEKS} onChange={setWeek} /></div>} />
          <WeeklyStudyChart month={month} week={week} concept />
        </Card>
        <Card>
          <SectionHeader title="Average Score in Assessments" description="Average assessment score for the month." action={<Pick label="Assessment month" value={scoreMonth} options={MONTHS_SHORT} onChange={setScoreMonth} className="w-20" />} />
          <ScoreDonut month={scoreMonth} concept />
        </Card>
      </div>
      <Card><SectionHeader title="Learning Curve" description="How well employees are learning, month by month." /><LearningCurve /></Card>
    </>
  );
}

/**
 * The LMS Dashboard design's Weekly Study Report, Average Score in Assessments and Learning Curve (Figma 161:21582),
 * in the Employee Overview's chart cards. The design gives sample figures only (no study-time or assessment records
 * exist), so the section says so in plain view, the global filters do not change it, and the month and week pickers only
 * switch between sample periods (a period without sample figures shows an empty state).
 */
const STUDY_SAMPLE_NOTE = "Illustrative design sample data, not live organisational records. There are no study-time or assessment records yet, so the page filters do not change these charts; the month and week pickers only switch between sample periods.";
export function StudyAnalyticsSection() {
  const [month, setMonth] = useState("Jan");
  const [week, setWeek] = useState("Week 1");
  const [scoreMonth, setScoreMonth] = useState("Jan");
  return (
    <OverviewSection title="Study Time and Assessments" description="Hours studied, assessment scores and the learning curve, as drawn in the LMS design." info={STUDY_SAMPLE_NOTE}>
      <p role="note" className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-[12px]" style={{ color: TEXT }}>
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <span><strong className="font-semibold">Illustrative sample data.</strong> These charts use sample figures from the LMS design, not live organisational records. The page filters do not change them; the month and week pickers only switch between sample periods.</span>
      </p>
      <ChartRow layout="two">
        <ChartCard title="Weekly Study Report" description="Hours studied per day (illustrative sample)."
          action={<div className="flex gap-2"><Pick label="Month" value={month} options={MONTHS_SHORT} onChange={setMonth} className="w-20" /><Pick label="Week" value={week} options={WEEKS} onChange={setWeek} /></div>}>
          <WeeklyStudyChart month={month} week={week} concept />
        </ChartCard>
        <ChartCard title="Average Score in Assessments" description="Average assessment score for the month (illustrative sample)."
          action={<Pick label="Assessment month" value={scoreMonth} options={MONTHS_SHORT} onChange={setScoreMonth} className="w-20" />}>
          <ScoreDonut month={scoreMonth} concept />
        </ChartCard>
      </ChartRow>
      <ChartCard title="Learning Curve" description="How well employees are learning, month by month (illustrative sample)."><LearningCurve /></ChartCard>
    </OverviewSection>
  );
}

// ─── Upload Course ────────────────────────────────────────────────────────────
export function UploadPage({ onNavigate }: PageProps) {
  const flow = useUploadFlow();
  const heading = uploadHeading(flow.stage);
  return (
    <Card>
      <SectionHeader title={heading ?? "Course details"} description={heading === "Preview" ? "Check the course before publishing it." : heading ? "The course has been published." : "Upload the necessary courses to kickstart the careers for your team."} />
      <UploadBody flow={flow} concept onDashboard={() => onNavigate("dashboard")} />
    </Card>
  );
}

// ─── Course lists ─────────────────────────────────────────────────────────────
function ConceptCourseCard({ course, onRecommend }: { course: Course; onRecommend?: (course: Course) => void }) {
  return (
    <Card padded={false} className="flex flex-col overflow-hidden">
      <div data-course={course.title} className="flex flex-1 flex-col">
        <CourseThumb image={course.image} title={course.title} />
        <div className="flex flex-1 flex-col gap-3 p-3">
          <div className="flex items-center justify-between gap-2"><StatusPill tone={course.published ? "success" : "neutral"}>{course.published ? "Published" : "Unpublished"}</StatusPill><span className="truncate text-[11px]" style={{ color: TEXT }}>{course.category}</span></div>
          <CourseMeta course={course} />
          <div className="mt-auto flex flex-wrap gap-2">
            {onRecommend && <Button type="button" size="sm" variant="soft" className="h-7 text-[11px]" aria-label={`Recommend ${course.title}`} onClick={() => onRecommend(course)}>Recommend</Button>}
            <Button type="button" size="sm" variant="outline" className="h-7 text-[11px]" aria-label={`${course.published ? "Unpublish" : "Publish"} ${course.title}`} onClick={() => lmsActions.setPublished(course.id, !course.published)}>{course.published ? "Unpublish" : "Publish"}</Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

const COURSE_FACETS: FacetDef[] = [
  { key: "category", label: "Category", values: [...CATEGORIES] },
  { key: "tag", label: "Tag" },
  { key: "rating", label: "Rating" },
  { key: "status", label: "Status", values: ["Published", "Unpublished"] },
];
const pickCourse = (c: Course, key: string) => (key === "category" ? c.category : key === "tag" ? c.tag : key === "rating" ? ratingLabel(c.rating) : c.published ? "Published" : "Unpublished");

/** Search, order and rows per page above the results; the facets are in the sidebar (or the drawer on phones). */
function useSearch() {
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<"Recent" | "Oldest">("Recent");
  const [size, setSize] = useState(20);
  const bar = (count: number, noun: string) => (
    <div className="flex flex-shrink-0 flex-wrap items-center gap-2 rounded-xl border border-border bg-white p-2">
      <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-border px-3 py-1.5" style={{ background: "var(--c-white)" }}>
        <Search size={13} style={{ color: TEXT, flexShrink: 0 }} aria-hidden="true" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${noun}`} aria-label="Search" className="min-w-0 flex-1 bg-transparent text-[11px] outline-none" style={{ color: TEXT, fontFamily: "Poppins" }} />
      </div>
      <Pick label="Order" value={order} options={["Recent", "Oldest"]} onChange={v => setOrder(v as "Recent" | "Oldest")} />
      <Pick label="Rows per page" value={String(size)} options={["10", "20", "50"]} onChange={v => setSize(Number(v))} className="w-20" />
      <span className="text-[12px]" style={{ color: TEXT }} aria-live="polite">{count} {noun}</span>
    </div>
  );
  const match = (text: string) => !search.trim() || text.toLowerCase().includes(search.trim().toLowerCase());
  return { search, order, size, bar, match };
}

function CourseGrid({ rows, size, viewMode, onRecommend, empty }: { rows: Course[]; size: number; viewMode: ViewMode; onRecommend?: (c: Course) => void; empty: string }) {
  const paged = usePaged(rows, size, rows);
  if (!rows.length) return <Card><EmptyNote>{empty}</EmptyNote></Card>;
  return (
    <div className="grid gap-3">
      <div className="grid gap-4" style={cols(viewMode)}>{paged.rows.map(c => <ConceptCourseCard key={c.id} course={c} onRecommend={onRecommend} />)}</div>
      {paged.pages > 1 && <Card padded={false}><Pager paged={paged as never} label="courses" /></Card>}
    </div>
  );
}

export function CoursesPage({ viewMode, openDialog, scope }: PageProps & { scope: "all" | "published" | "unpublished" }) {
  const { courses } = useLms();
  const s = useSearch();
  const scoped = scope === "all" ? courses : courses.filter(c => c.published === (scope === "published"));
  const defs = scope === "all" ? COURSE_FACETS : COURSE_FACETS.filter(d => d.key !== "status");
  const faceted = useFacets(scoped, defs, pickCourse);
  const rows = sortCourses(faceted.filter(c => s.match(`${c.title} ${c.facilitator} ${c.tag}`)), s.order);
  const recommend = scope === "all" ? (c: Course) => openDialog({ kind: "recommend", courseId: c.id }) : undefined;
  return (
    <>
      {s.bar(rows.length, "courses")}
      <CourseGrid rows={rows} size={s.size} viewMode={viewMode} onRecommend={recommend} empty={scope === "published" ? "No published courses match." : scope === "unpublished" ? "No unpublished courses match." : "No courses match the search and filters."} />
    </>
  );
}

// ─── Study Reports ────────────────────────────────────────────────────────────
function ConceptStudyCard({ course, openDialog }: { course: StudyCourse; openDialog: PageProps["openDialog"] }) {
  return (
    <Card padded={false} className="flex flex-col overflow-hidden">
      <div data-study={course.title}>
        <CourseThumb image={course.image} title={course.title} />
        <div className="grid gap-3 p-3">
          <CourseMeta course={course} />
          <div className="grid grid-cols-2 gap-2">
            {([["In-progress", course.inProgress, "In-Progress"], ["Completed", course.completed, "Completed"]] as const).map(([label, value, view]) => (
              <button key={label} type="button" className={`rounded-lg border border-border px-2 py-1.5 text-left transition-colors hover:border-primary/30 ${FOCUS}`} aria-label={`${course.title}: ${value} employees ${label.toLowerCase()}. View list`} onClick={() => openDialog({ kind: "study", courseId: course.id, view })}>
                <span className="block text-[11px]" style={{ color: TEXT }}>{label}</span>
                <strong className="text-[16px]" style={{ color: TEXT }}>{value}</strong>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
const STUDY_FACETS: FacetDef[] = [{ key: "category", label: "Category" }, { key: "tag", label: "Tag" }, { key: "rating", label: "Rating" }];
type StudyRow = StudyCourse & { category: string };
const pickStudy = (c: StudyRow, key: string) => (key === "category" ? c.category : key === "tag" ? c.tag : ratingLabel(c.rating));
export function StudyReports({ viewMode, openDialog }: PageProps) {
  const { courses } = useLms();
  const s = useSearch();
  const rows: StudyRow[] = STUDY_COURSES.map(c => ({ ...c, category: studyCategory(c.title, courses) ?? "Not on the course list" }));
  const faceted = useFacets(rows, STUDY_FACETS, pickStudy).filter(c => s.match(`${c.title} ${c.facilitator} ${c.tag}`));
  const ordered = s.order === "Recent" ? faceted : [...faceted].reverse();
  const paged = usePaged(ordered, s.size, ordered);
  return (
    <>
      {s.bar(ordered.length, "courses")}
      {ordered.length ? <div className="grid gap-4" style={cols(viewMode)}>{paged.rows.map(c => <ConceptStudyCard key={c.id} course={c} openDialog={openDialog} />)}</div> : <Card><EmptyNote>No courses match the search and filters.</EmptyNote></Card>}
      {paged.pages > 1 && <Card padded={false}><Pager paged={paged as never} label="courses" /></Card>}
    </>
  );
}

// ─── Recommendations ──────────────────────────────────────────────────────────
export function Recommendations({ openDialog }: PageProps) {
  const { recommendations } = useLms();
  const [selected, setSelected] = useState<string[]>([]);
  const paged = usePaged(recommendations, 20, recommendations.length);
  const all = recommendations.length > 0 && selected.length === recommendations.length;
  return (
    <Card padded={false}>
      <div className="p-4 pb-0"><SectionHeader title="Recommendation" description={`${recommendations.length} recommended courses and how far each employee has got.`} action={<div className="flex gap-2"><RecommendationFilter /><Button type="button" size="sm" onClick={() => openDialog({ kind: "recommend" })}>Recommend</Button></div>} /></div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse" style={{ minWidth: 820 }}>
          <thead className="border-y border-border bg-muted/40"><tr><Th><Checkbox aria-label="Select all" checked={all} onCheckedChange={v => setSelected(v === true ? recommendations.map(r => r.id) : [])} /></Th>{["Name", "Purpose", "Course", "Progress", "Grade", "Remarks"].map(h => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody className="divide-y divide-border">
            {paged.rows.map(r => (
              <tr key={r.id} className="hover:bg-muted/40">
                <Td><Checkbox aria-label={`Select ${r.name}`} checked={selected.includes(r.id)} onCheckedChange={v => setSelected(v === true ? [...selected, r.id] : selected.filter(id => id !== r.id))} /></Td>
                <Td><span className="font-semibold">{r.name}</span></Td><Td>{r.purpose}</Td><Td>{r.course}</Td>
                <Td><span className="flex items-center gap-2"><span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden="true"><span className="block h-full rounded-full" style={{ width: `${r.progress}%`, background: LEAD }} /></span><span className="tabular-nums">{r.progress}%</span></span></Td>
                <Td>{r.grade}%</Td>
                <Td>{r.remarks ? <StatusPill tone={r.remarks === "Poor" ? "warning" : r.remarks === "Good" ? "success" : "neutral"}>{r.remarks}</StatusPill> : <span aria-label="No remarks">–</span>}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager paged={paged as never} label="recommendations" />
    </Card>
  );
}
