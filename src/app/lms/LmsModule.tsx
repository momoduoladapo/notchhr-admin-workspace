// NotchHR LMS test module at /lms: the Figma LMS design (file section 164:69731) for the Admin Workspace. Seven pages,
// as in the source menu: Dashboard, Upload Course, Courses, Study Reports, Recommendations, Published Courses and
// Unpublished Courses. It uses the Employee navigation shell and the shared module components, like eNPS.
// The Figma prototype only steps from screen to screen; the behaviour here follows each control's label and the
// screens drawn for it (see the limitations noted in lmsData.ts and the report).
import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { BookOpen, Bookmark, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Clock3, EyeOff, FileBarChart, LayoutDashboard, Send, ThumbsUp, Upload, User } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { C, type ViewMode } from "../tokens";
import { EmptyState, Surface, TablePagination, usePagination } from "../attendance/attendanceUi";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { EventsFrame } from "../events/eventsUi";
import { CATEGORIES, MONTHS_SHORT, STUDY_COURSES, STUDY_FIGURES, WEEKS, filterCourses, sortCourses, studyCategory, useLms, type Course, type StudyCourse } from "./lmsData";
import { LmsDialogs, type LmsDialog } from "./lmsDialogs";
import {
  CourseCard, CourseMeta, CourseThumb, CourseToolbar, FOCUS, LearningCurve, MAGENTA, PURPLE, ScoreDonut, TEXT, UploadBody, WeeklyStudyChart,
  cardColumns, optionsOf, ratingOptions, uploadHeading, useCourseList, useUploadFlow, type CourseList,
} from "./lmsUi";

export type LmsPage = "dashboard" | "upload-course" | "courses" | "study-reports" | "recommendations" | "published-courses" | "unpublished-courses";
export const LMS_NAV: Array<NavigationItem & { id: LmsPage }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "upload-course", label: "Upload Course", icon: Upload },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "study-reports", label: "Study Reports", icon: FileBarChart },
  { id: "recommendations", label: "Recommendations", icon: ThumbsUp },
  { id: "published-courses", label: "Published Courses", icon: Send },
  { id: "unpublished-courses", label: "Unpublished Courses", icon: EyeOff },
];
const IDS = LMS_NAV.map(item => item.id);
export const lmsPageFromPath = (path: string, depth = 1): LmsPage => { const part = path.split("/").filter(Boolean)[depth] as LmsPage; return IDS.includes(part) ? part : "dashboard"; };

const TITLES: Record<LmsPage, string> = { dashboard: "Dashboard", "upload-course": "Upload Course", courses: "Courses", "study-reports": "Study Report", recommendations: "Recommendation", "published-courses": "Published Courses", "unpublished-courses": "Unpublished Courses" };
type PageProps = { viewMode: ViewMode; openDialog: (dialog: LmsDialog) => void; onNavigate: (page: LmsPage) => void };
const Title = ({ children }: { children: string }) => <h2 className="text-[13px] font-medium" style={{ color: C.tertiary800 }}>{children}</h2>;

function MonthPick({ value, onChange, options, label }: { value: string; onChange: (value: string) => void; options: string[]; label: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger size="sm" className="w-auto min-w-20 border-border bg-[var(--c-white)] text-xs" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent>
    </Select>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
const FIGURE_ICONS = { learning: [User, "#ea5455"], progress: [Clock3, "#3b4bd8"], completed: [CircleCheck, "#28c76f"], later: [Bookmark, "#2b2f7a"] } as const;
function Dashboard({ viewMode }: PageProps) {
  const [month, setMonth] = useState("Jan");
  const [week, setWeek] = useState("Week 1");
  const [scoreMonth, setScoreMonth] = useState("Jan");
  const desktop = viewMode === "desktop";
  return (
    <>
      <Surface>
        <Title>Study Report</Title>
        <dl className="mt-4 grid gap-4" style={{ gridTemplateColumns: `repeat(${desktop ? 4 : 2}, minmax(0,1fr))` }}>
          {STUDY_FIGURES.map(f => {
            const [Icon, colour] = FIGURE_ICONS[f.key];
            return (
              <div key={f.key} className="flex items-center gap-3" style={{ color: TEXT }}>
                <span className="flex size-10 flex-shrink-0 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${colour} 12%, transparent)` }} aria-hidden="true"><Icon className={`size-5 ${f.key === "later" ? "dark:brightness-[2.2]" : ""}`} style={{ color: colour }} /></span>
                <div className="flex flex-col-reverse"><dt className="text-[10px]">{f.label}</dt><dd className="text-lg font-medium" style={{ color: C.tertiary800 }}>{f.value}</dd></div>
              </div>
            );
          })}
        </dl>
      </Surface>
      <div className="grid gap-4" style={{ gridTemplateColumns: desktop ? "minmax(0,1fr) minmax(0,1fr)" : "minmax(0,1fr)" }}>
        <Surface>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><Title>Weekly Study Report</Title><div className="flex gap-2"><MonthPick label="Month" value={month} onChange={setMonth} options={MONTHS_SHORT} /><MonthPick label="Week" value={week} onChange={setWeek} options={WEEKS} /></div></div>
          <WeeklyStudyChart month={month} week={week} />
        </Surface>
        <Surface>
          <div className="flex flex-wrap items-center justify-between gap-2"><Title>Average Score in Assessments</Title><MonthPick label="Assessment month" value={scoreMonth} onChange={setScoreMonth} options={MONTHS_SHORT} /></div>
          <ScoreDonut month={scoreMonth} />
        </Surface>
      </div>
      <Surface><div className="mb-4"><Title>Learning Curve</Title></div><LearningCurve /></Surface>
    </>
  );
}

// ─── Upload Course ────────────────────────────────────────────────────────────
function UploadPage({ onNavigate }: PageProps) {
  const flow = useUploadFlow();
  const heading = uploadHeading(flow.stage);
  return (
    <Surface>
      {heading ? <div className="mb-5"><Title>{heading}</Title></div> : <p className="mb-5 text-[11px]" style={{ color: MAGENTA }}>Upload the necessary courses to kickstart the careers for your team.</p>}
      <UploadBody flow={flow} onDashboard={() => onNavigate("dashboard")} />
    </Surface>
  );
}

// ─── Course lists ─────────────────────────────────────────────────────────────
function Paged<T>({ rows, size, viewMode, render, empty }: { rows: T[]; size: number; viewMode: ViewMode; render: (row: T) => React.ReactNode; empty: string }) {
  const pagination = usePagination(rows, size);
  if (!rows.length) return <Surface><EmptyState message={empty} /></Surface>;
  return (
    <div>
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cardColumns(viewMode)}, minmax(0,1fr))` }}>{pagination.pageRows.map(render)}</div>
      {pagination.totalPages > 1 && <div className="px-4 pb-4"><TablePagination pagination={pagination as never} viewMode={viewMode} /></div>}
    </div>
  );
}

/** "All Categories" accordion: opens to the category list; choosing one shows that category only. */
function CategoryAccordion({ value, onChange, categories }: { value: string; onChange: (category: string) => void; categories: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-md border border-border" style={{ background: C.white }}>
      <button type="button" className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-[12px] ${FOCUS}`} style={{ color: C.tertiary800 }} aria-expanded={open} aria-controls="lms-categories" onClick={() => setOpen(!open)}>
        <span>{value || "All Categories"}</span><ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <ul id="lms-categories" className="grid border-t border-border py-1" aria-label="Course categories">
          {["", ...categories].map(c => (
            <li key={c || "all"}><button type="button" className={`w-full px-3 py-1.5 text-left text-[12px] hover:bg-muted ${FOCUS}`} style={{ color: (value === c) ? PURPLE : TEXT, fontWeight: value === c ? 600 : 400 }} aria-current={value === c ? "true" : undefined} onClick={() => { onChange(c); setOpen(false); }}>{c || "All Categories"}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "Courses in …" row with View all and the arrows that scroll the row. */
function CategoryRow({ category, courses, onViewAll, openDialog }: { category: string; courses: Course[]; onViewAll: () => void; openDialog: PageProps["openDialog"] }) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth, behavior: "smooth" });
  return (
    <section aria-label={`Courses in ${category}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-medium" style={{ color: C.tertiary800 }}>Courses in {category}</h2>
        <div className="flex items-center gap-2">
          <button type="button" className={`rounded px-1 text-[10px] hover:underline ${FOCUS}`} style={{ color: PURPLE }} onClick={onViewAll} aria-label={`View all courses in ${category}`}>View all</button>
          <button type="button" className={`rounded p-1 ${FOCUS}`} aria-label={`Previous ${category} courses`} onClick={() => scroll(-1)}><ChevronLeft className="size-4" style={{ color: TEXT }} /></button>
          <button type="button" className={`rounded p-1 ${FOCUS}`} aria-label={`Next ${category} courses`} onClick={() => scroll(1)}><ChevronRight className="size-4" style={{ color: TEXT }} /></button>
        </div>
      </div>
      <div ref={track} className="flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {courses.map(c => <div key={c.id} className="w-[calc((100%-3rem)/4)] min-w-[220px] flex-shrink-0 snap-start max-sm:w-[85%]"><CourseCard course={c} onRecommend={course => openDialog({ kind: "recommend", courseId: course.id })} /></div>)}
      </div>
    </section>
  );
}

function useFiltered(list: CourseList, rows: Course[]) {
  return sortCourses(filterCourses(rows, list.applied), list.order);
}

function CoursesPage({ viewMode, openDialog }: PageProps) {
  const { courses } = useLms();
  const list = useCourseList();
  const rows = useFiltered(list, courses);
  const categories = CATEGORIES.filter(c => courses.some(course => course.category === c));
  const grouped = !list.applied.category;
  const recommend = (course: Course) => openDialog({ kind: "recommend", courseId: course.id });
  return (
    <>
      <CourseToolbar list={list} viewMode={viewMode} categories={categories} ratings={ratingOptions(courses)} tags={optionsOf(courses, c => c.tag)} />
      <CategoryAccordion value={list.applied.category} onChange={list.setCategory} categories={categories} />
      {grouped
        ? (rows.length ? categories.map(cat => { const inCat = rows.filter(c => c.category === cat); return inCat.length ? <CategoryRow key={cat} category={cat} courses={inCat} onViewAll={() => list.setCategory(cat)} openDialog={openDialog} /> : null; }) : <Surface><EmptyState message="No courses found" /></Surface>)
        : <Paged rows={rows} size={list.size} viewMode={viewMode} empty="No courses found" render={c => <CourseCard key={c.id} course={c} onRecommend={recommend} />} />}
    </>
  );
}

function StatusList({ viewMode, published }: PageProps & { published: boolean }) {
  const { courses } = useLms();
  const list = useCourseList();
  const scoped = courses.filter(c => c.published === published);
  const rows = useFiltered(list, scoped);
  return (
    <>
      <CourseToolbar list={list} viewMode={viewMode} categories={optionsOf(scoped, c => c.category)} ratings={ratingOptions(scoped)} tags={optionsOf(scoped, c => c.tag)} />
      <Paged rows={rows} size={list.size} viewMode={viewMode} empty={published ? "No published courses" : "No unpublished courses"} render={c => <CourseCard key={c.id} course={c} />} />
    </>
  );
}

// ─── Study Reports ────────────────────────────────────────────────────────────
export function StudyCard({ course, openDialog }: { course: StudyCourse; openDialog: PageProps["openDialog"] }) {
  const tile = (label: string, value: number, bg: string, fg: string, view: "In-Progress" | "Completed", Icon: React.ElementType) => (
    <button type="button" className={`flex min-w-0 flex-col gap-1 rounded px-2 py-1.5 text-left ${FOCUS}`} style={{ background: bg, color: fg }} aria-label={`${course.title}: ${value} employees ${label.toLowerCase()}. View list`} onClick={() => openDialog({ kind: "study", courseId: course.id, view })}>
      <span className="flex items-center gap-1 text-[10px]"><Icon className="size-3" aria-hidden="true" />{label}</span>
      <span className="flex items-center justify-between text-[11px] font-medium">{value}<ChevronRight className="size-3" aria-hidden="true" /></span>
    </button>
  );
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-md border border-border shadow-sm" style={{ background: C.white }} data-study={course.title}>
      <CourseThumb image={course.image} title={course.title} />
      <div className="grid gap-3 p-2">
        <CourseMeta course={course} />
        <div className="grid gap-1.5">
          <span className="text-[10px]" style={{ color: C.tertiary800 }}>Employees Study Report</span>
          <div className="grid grid-cols-2 gap-2">
            {tile("In-progress", course.inProgress, "var(--c-purple100)", PURPLE, "In-Progress", Clock3)}
            {tile("Completed", course.completed, "var(--c-magenta100)", MAGENTA, "Completed", CircleCheck)}
          </div>
        </div>
      </div>
    </article>
  );
}

function StudyReports({ viewMode, openDialog }: PageProps) {
  const { courses } = useLms();
  const list = useCourseList();
  const withCategory = STUDY_COURSES.map(c => ({ ...c, category: studyCategory(c.title, courses) }));
  const rows = filterCourses(withCategory, list.applied);
  const ordered = list.order === "Recent" ? rows : [...rows].reverse();
  return (
    <>
      <CourseToolbar list={list} viewMode={viewMode} categories={optionsOf(withCategory, c => c.category)} ratings={ratingOptions(withCategory)} tags={optionsOf(withCategory, c => c.tag)} />
      <Paged rows={ordered} size={list.size} viewMode={viewMode} empty="No courses found" render={c => <StudyCard key={c.id} course={c} openDialog={openDialog} />} />
    </>
  );
}

// ─── Recommendations ──────────────────────────────────────────────────────────
export function RecommendationFilter() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button type="button" size="sm" variant="outline" className="h-8 text-xs">Filter <ChevronDown /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-w-60"><DropdownMenuItem disabled className="text-xs">The filter options are not defined in the design.</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
  );
}
function Recommendations({ openDialog }: PageProps) {
  const { recommendations } = useLms();
  const [selected, setSelected] = useState<string[]>([]);
  const all = recommendations.length > 0 && selected.length === recommendations.length;
  return (
    <Surface>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><Title>Recommendation</Title><div className="flex gap-2"><RecommendationFilter /><Button type="button" size="sm" className="h-8 text-xs" onClick={() => openDialog({ kind: "recommend" })}>Recommend</Button></div></div>
      <div className="overflow-x-auto rounded border border-border">
        <table className="w-full border-collapse text-[11px]" style={{ color: TEXT, minWidth: 820 }}>
          <thead><tr className="border-b border-border">
            <th className="w-10 border-r border-border px-3 py-2.5"><Checkbox aria-label="Select all" checked={all} onCheckedChange={v => setSelected(v === true ? recommendations.map(r => r.id) : [])} /></th>
            {["Name", "Purpose", "Course", "Progress", "Grade", "Remarks"].map(h => <th key={h} scope="col" className="border-r border-border px-3 py-2.5 text-left font-medium last:border-r-0">{h}</th>)}
          </tr></thead>
          <tbody>
            {recommendations.map(r => (
              <tr key={r.id} className="border-b border-border last:border-b-0">
                <td className="border-r border-border px-3 py-2"><Checkbox aria-label={`Select ${r.name}`} checked={selected.includes(r.id)} onCheckedChange={v => setSelected(v === true ? [...selected, r.id] : selected.filter(id => id !== r.id))} /></td>
                <td className="border-r border-border px-3 py-2">{r.name}</td>
                <td className="border-r border-border px-3 py-2">{r.purpose}</td>
                <td className="border-r border-border px-3 py-2">{r.course}</td>
                <td className="border-r border-border px-3 py-2"><span className="flex items-center gap-2"><span className="h-1.5 w-20 overflow-hidden rounded-full bg-muted" aria-hidden="true"><span className="block h-full rounded-full" style={{ width: `${r.progress}%`, background: "#28c76f" }} /></span><span className="text-[10px]">{r.progress}%</span></span></td>
                <td className="border-r border-border px-3 py-2">{r.grade}%</td>
                <td className="px-3 py-2">{r.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Surface>
  );
}

// ─── Module ───────────────────────────────────────────────────────────────────
export function LmsModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: LmsPage; onPageChange: (page: LmsPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const routerNavigate = useNavigate();
  const [dialog, setDialog] = useState<LmsDialog>(null);
  const navigate = (id: string) => onPageChange(id as LmsPage);
  const props: PageProps = { viewMode, openDialog: setDialog, onNavigate: onPageChange };
  const crumbs = [{ label: "Dashboard", onClick: () => routerNavigate("/dashboard") }, ...(page === "dashboard" ? [{ label: "LMS" }] : [{ label: "LMS", onClick: () => onPageChange("dashboard") }, { label: LMS_NAV.find(n => n.id === page)!.label }])];
  const actions = page === "courses" ? <Button type="button" size="sm" className="h-8 text-xs" onClick={() => setDialog({ kind: "upload" })}>Upload Course</Button> : undefined;
  return (
    <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={LMS_NAV} menuLabel="LMS">
      <EventsFrame crumbs={crumbs} title={TITLES[page]} actions={actions} viewMode={viewMode} navigationControl={navigationControl}
        description="Sample data from the LMS design. It is separate from your employee records."
        horizontalNavigation={navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={LMS_NAV} /> : null}>
        {page === "dashboard" && <Dashboard {...props} />}
        {page === "upload-course" && <UploadPage key="upload" {...props} />}
        {page === "courses" && <CoursesPage {...props} />}
        {page === "study-reports" && <StudyReports {...props} />}
        {page === "recommendations" && <Recommendations {...props} />}
        {page === "published-courses" && <StatusList key="pub" {...props} published />}
        {page === "unpublished-courses" && <StatusList key="unpub" {...props} published={false} />}
      </EventsFrame>
      <LmsDialogs dialog={dialog} setDialog={setDialog} onNavigate={onPageChange} />
    </EmployeeNavigationShell>
  );
}
