// LMS pieces shared by the test module and the Concept: course cards, the course toolbar, the Dashboard charts and the
// Upload Course flow (form → preview → Upload Completed). `concept` switches to the Employee Module look (white cards,
// brand purple and magenta only, no gradients); behaviour is identical.
import { useMemo, useRef, useState } from "react";
import { CircleCheckBig, Clock3, Folder, Paperclip, Play, Search, Star, User } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { C, type ViewMode } from "../tokens";
import {
  AVERAGE_SCORE, CATEGORIES, CURVE_LEVELS, EMPTY_DRAFT, LEARNING_CURVE, MONTHS_SHORT, NO_COURSE_FILTERS, WEEKLY_HOURS, WEEKS, WEEK_DAYS,
  draftComplete, lmsActions, ratingLabel, type Course, type CourseDraft, type CourseFilters,
} from "./lmsData";

export const TEXT = C.tertiary400;
export const PURPLE = C.purple;
export const MAGENTA = C.magenta;
export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const WHITE = "border-border bg-[var(--c-white)]";

// ─── Small pieces ─────────────────────────────────────────────────────────────
export function Stars({ rating }: { rating: number | null }) {
  if (rating === null) return <span className="text-[10px]" style={{ color: TEXT }}>Not rated</span>;
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-3" style={i < rating ? { color: "#f8b200", fill: "#f8b200" } : { color: "#f8b200" }} aria-hidden="true" />)}
    </span>
  );
}

/** Course picture with Figma's red play button. Uploaded courses have no picture: a plain tile is shown. */
export function CourseThumb({ image, className = "aspect-[265/165]" }: { image: string | null; title: string; className?: string }) {
  return (
    <div className={`relative w-full overflow-hidden bg-muted ${className}`}>
      {/* Uploaded courses have no cover image: a plain tile (the title is shown under it). */}
      {image && <img src={image} alt="" className="size-full object-cover" loading="lazy" />}
      <span className="absolute left-1/2 top-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full" style={{ background: "#e11d2a" }} aria-hidden="true"><Play className="ml-0.5 size-3.5 fill-white text-white" /></span>
    </div>
  );
}

export function CourseMeta({ course }: { course: Pick<Course, "title" | "facilitator" | "tag" | "duration" | "rating"> }) {
  return (
    <div className="grid gap-1.5 text-[10px]" style={{ color: TEXT }}>
      <h3 className="truncate text-[12px] font-medium" title={course.title} style={{ color: C.tertiary800 }}>{course.title}</h3>
      <div className="flex items-center justify-between gap-2"><span className="flex min-w-0 items-center gap-1"><User className="size-3 flex-shrink-0" aria-hidden="true" /><span className="truncate">{course.facilitator}</span></span><Stars rating={course.rating} /></div>
      <div className="flex items-center justify-between gap-2"><span className="flex min-w-0 items-center gap-1"><Folder className="size-3 flex-shrink-0" aria-hidden="true" /><span className="truncate">{course.tag}</span></span>{course.duration && <span className="flex items-center gap-1 whitespace-nowrap"><Clock3 className="size-3" aria-hidden="true" />{course.duration}</span>}</div>
    </div>
  );
}

/**
 * Publish / Unpublish on a card. The Figma word is the course's status (every card on Published Courses reads
 * "Publish"); selecting it switches the status. The Concept shows a status label and a plainly named action instead.
 */
export function StatusToggle({ course }: { course: Course }) {
  const next = course.published ? "Unpublish" : "Publish";
  return (
    <button type="button" className={`h-6 rounded px-2 text-[10px] font-medium ${FOCUS}`} aria-pressed={course.published}
      aria-label={`${course.title}: ${course.published ? "Published" : "Unpublished"}. Select to ${next.toLowerCase()}`}
      title={`${course.published ? "Published" : "Unpublished"}. Select to ${next.toLowerCase()}.`}
      style={course.published ? { background: PURPLE, color: "#fff" } : { border: `1px solid ${C.tertiary800}`, color: C.tertiary800, background: "var(--c-white)" }}
      onClick={() => lmsActions.setPublished(course.id, !course.published)}>{course.published ? "Publish" : "Unpublish"}</button>
  );
}

/** Figma course card: picture, title, facilitator, rating, tag, duration, Recommend and the publish status. */
export function CourseCard({ course, onRecommend }: { course: Course; onRecommend?: (course: Course) => void }) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-md border border-border shadow-sm" style={{ background: C.white }} data-course={course.title}>
      <CourseThumb image={course.image} title={course.title} />
      <div className="flex flex-1 flex-col gap-3 p-2">
        <CourseMeta course={course} />
        <div className={`mt-auto flex items-center gap-2 ${onRecommend ? "justify-between" : "justify-end"}`}>
          {onRecommend && <button type="button" className={`h-6 rounded px-2 text-[10px] font-medium text-white ${FOCUS}`} style={{ background: MAGENTA }} aria-label={`Recommend ${course.title}`} onClick={() => onRecommend(course)}>Recommend</button>}
          <StatusToggle course={course} />
        </div>
      </div>
    </article>
  );
}

export const cardColumns = (viewMode: ViewMode) => (viewMode === "desktop" ? 4 : viewMode === "tablet" ? 2 : 1);

// ─── Course toolbar ───────────────────────────────────────────────────────────
type Order = "Recent" | "Oldest";
export function useCourseList() {
  const [draft, setDraft] = useState<CourseFilters>(NO_COURSE_FILTERS);
  const [applied, setApplied] = useState<CourseFilters>(NO_COURSE_FILTERS);
  const [size, setSize] = useState(20);
  const [order, setOrder] = useState<Order>("Recent");
  return {
    draft, setDraft, applied, size, setSize, order, setOrder,
    apply: () => setApplied(draft),
    /** For the category accordion: applies a category at once. */
    setCategory: (category: string) => { setDraft(d => ({ ...d, category })); setApplied(a => ({ ...a, category })); },
    clear: () => { setDraft(NO_COURSE_FILTERS); setApplied(NO_COURSE_FILTERS); },
  };
}
export type CourseList = ReturnType<typeof useCourseList>;

function MiniSelect({ label, value, options, onChange, className = "w-32", placeholder }: { label: string; value: string; options: string[]; onChange: (value: string) => void; className?: string; placeholder?: string }) {
  const ALL = "__all__";
  return (
    <Select value={value || (placeholder ? ALL : "")} onValueChange={v => onChange(v === ALL ? "" : v)}>
      <SelectTrigger size="sm" className={`${className} text-xs ${WHITE}`} aria-label={label}><SelectValue placeholder={placeholder ?? label} /></SelectTrigger>
      <SelectContent>
        {placeholder && <SelectItem value={ALL} className="text-xs">{placeholder}</SelectItem>}
        {options.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

/** "20 · Recent · Search · By Category · By Rating · By Tag · Filter", as drawn on every course list. */
export function CourseToolbar({ list, viewMode, categories, ratings, tags, showCategory = true }: { list: CourseList; viewMode: ViewMode; categories: string[]; ratings: string[]; tags: string[]; showCategory?: boolean }) {
  const mobile = viewMode === "mobile";
  return (
    <form className="flex flex-wrap items-center gap-2" aria-label="Course filters" onSubmit={e => { e.preventDefault(); list.apply(); }}>
      <MiniSelect label="Rows per page" value={String(list.size)} options={["10", "20", "50"]} onChange={v => list.setSize(Number(v))} className="w-20" />
      <MiniSelect label="Order" value={list.order} options={["Recent", "Oldest"]} onChange={v => list.setOrder(v as Order)} className="w-28" />
      <div className={`relative ${mobile ? "w-full" : "min-w-40 flex-1"}`}><Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: TEXT }} /><Input value={list.draft.search} onChange={e => list.setDraft({ ...list.draft, search: e.target.value })} placeholder="Search" aria-label="Search" className={`h-8 pl-9 text-xs ${WHITE}`} /></div>
      {showCategory && <MiniSelect label="By Category" placeholder="By Category" value={list.draft.category} options={categories} onChange={category => list.setDraft({ ...list.draft, category })} className="w-36" />}
      <MiniSelect label="By Rating" placeholder="By Rating" value={list.draft.rating} options={ratings} onChange={rating => list.setDraft({ ...list.draft, rating })} />
      <MiniSelect label="By Tag" placeholder="By Tag" value={list.draft.tag} options={tags} onChange={tag => list.setDraft({ ...list.draft, tag })} />
      <Button type="submit" size="sm" variant="soft" className="h-8 text-xs">Filter</Button>
    </form>
  );
}
export const optionsOf = <T,>(rows: T[], pick: (row: T) => string | undefined) => [...new Set(rows.map(pick).filter((v): v is string => Boolean(v)))].sort();
export const ratingOptions = (rows: Array<{ rating: number | null }>) => optionsOf(rows, r => ratingLabel(r.rating));

// ─── Dashboard charts ─────────────────────────────────────────────────────────
export function WeeklyStudyChart({ month, week, concept }: { month: string; week: string; concept?: boolean }) {
  const hours = WEEKLY_HOURS[`${month}|${week}`];
  const max = 5;
  return (
    <div className="flex gap-2">
      <span className="hidden w-4 items-center justify-center sm:flex"><span className="-rotate-90 text-[10px]" style={{ color: TEXT }}>Hours</span></span>
      <div className="relative h-52 w-5 flex-shrink-0 text-right text-[10px]" style={{ color: TEXT }} aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map(v => <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (v / max) * 100}%` }}>{v}</span>)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-52 border-b border-border" role="img" aria-label={hours ? `Weekly Study Report, ${month} ${week}. ${WEEK_DAYS.map((d, i) => `${d}: ${hours[i]} hours`).join(", ")}` : `Weekly Study Report, ${month} ${week}. No data`}>
          {[1, 2, 3, 4, 5].map(v => <span key={v} className="absolute inset-x-0 border-t border-border" style={{ top: `${100 - (v / max) * 100}%` }} aria-hidden="true" />)}
          {hours ? (
            <div className="absolute inset-0 flex items-end justify-around">
              {hours.map((h, i) => (
                <span key={WEEK_DAYS[i]} className="group relative flex h-full w-[9%] max-w-4 items-end">
                  <span className={`w-full ${concept ? "rounded-t" : ""}`} style={{ height: `${(h / max) * 100}%`, background: PURPLE }} />
                  <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-[#1e192e] px-1.5 py-0.5 text-[10px] text-white opacity-0 group-hover:opacity-100">{WEEK_DAYS[i]}: {h} hrs</span>
                </span>
              ))}
            </div>
          ) : concept ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/80 px-4 text-center text-xs" style={{ color: TEXT }}>
              <p className="font-medium">No sample data for {month}, {week}</p>
              <p className="text-[11px]">The design sample covers {Object.keys(WEEKLY_HOURS).map(k => k.replace("|", ", ")).join("; ")} only.</p>
            </div>
          ) : <p className="absolute inset-0 flex items-center justify-center text-xs" style={{ color: TEXT }}>No data for {month}, {week}</p>}
        </div>
        <div className="mt-1 flex justify-around text-[10px]" style={{ color: TEXT }} aria-hidden="true">{WEEK_DAYS.map(d => <span key={d}>{d}</span>)}</div>
      </div>
    </div>
  );
}

export function ScoreDonut({ month, concept }: { month: string; concept?: boolean }) {
  const score = AVERAGE_SCORE[month];
  const r = 52, circumference = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <div className="relative size-40" role="img" aria-label={score === undefined ? `Average Score in Assessments, ${month}: no data` : `Average Score in Assessments, ${month}: ${score}%`}>
        <svg viewBox="0 0 128 128" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="64" cy="64" r={r} fill="none" stroke="var(--c-border-solid)" strokeWidth="12" />
          {score !== undefined && <circle cx="64" cy="64" r={r} fill="none" stroke={PURPLE} strokeWidth="12" strokeDasharray={`${(score / 100) * circumference} ${circumference}`} strokeLinecap={concept ? "round" : "butt"} />}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold" style={{ color: C.tertiary800 }}>{score === undefined ? "–" : `${score}%`}</span>
      </div>
      {/* Figma prints this line under the 60% ring; the Concept leaves it out because it contradicts the score. */}
      {!concept && <p className="text-[10px]" style={{ color: TEXT }}>No Assessment has been taken</p>}
      {score === undefined && (concept
        ? <p className="text-center text-[11px]" style={{ color: TEXT }}><span className="font-medium">No sample data for {month}.</span> The design sample covers {Object.keys(AVERAGE_SCORE).join(", ")} only.</p>
        : <p className="text-[11px]" style={{ color: TEXT }}>No data for {month}</p>)}
    </div>
  );
}

const CW = 1100, CH = 200;
function smooth(points: Array<[number, number]>) {
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
  const tangent = points.map((_, i) => (i === 0 ? slope[0] : i === points.length - 1 ? slope[i - 1] : slope[i - 1] * slope[i] <= 0 ? 0 : (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i])));
  return points.slice(1).reduce((path, p, i) => { const q = points[i], third = (p[0] - q[0]) / 3; return `${path}C${q[0] + third} ${q[1] + tangent[i] * third} ${p[0] - third} ${p[1] - tangent[i + 1] * third} ${p[0]} ${p[1]}`; }, `M${points[0][0]} ${points[0][1]}`);
}
export function LearningCurve() {
  const top = CURVE_LEVELS.length - 1;
  const y = (v: number) => CH - (v / top) * CH;
  const points = LEARNING_CURVE.map((v, i): [number, number] => [(i / 11) * CW, y(v)]);
  const level = (v: number) => CURVE_LEVELS[Math.round(v)];
  return (
    <div className="flex gap-2">
      <div className="relative h-52 w-16 flex-shrink-0 text-right text-[10px]" style={{ color: TEXT }} aria-hidden="true">{CURVE_LEVELS.map((l, i) => <span key={l} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${(y(i) / CH) * 100}%` }}>{l}</span>)}</div>
      <div className="min-w-0 flex-1">
        <div className="relative h-52" role="img" aria-label={`Learning Curve, January to December. ${LEARNING_CURVE.map((v, i) => `${MONTHS_SHORT[i]}: ${level(v)}`).join(", ")}`}>
          <svg viewBox={`0 0 ${CW} ${CH}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            {CURVE_LEVELS.map((l, i) => <line key={l} x1="0" x2={CW} y1={y(i)} y2={y(i)} stroke="var(--c-border-solid)" vectorEffect="non-scaling-stroke" />)}
            <path d={smooth(points)} fill="none" stroke={MAGENTA} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
          {points.map(([px, py], i) => {
            // Hover zones run from midpoint to midpoint so the first and last stay inside the chart.
            const pct = (x: number) => (x / CW) * 100;
            const from = i === 0 ? 0 : pct((points[i - 1][0] + px) / 2), to = i === points.length - 1 ? 100 : pct((px + points[i + 1][0]) / 2);
            const dot = ((pct(px) - from) / (to - from)) * 100;
            const tip = i === 0 ? "left-0" : i === points.length - 1 ? "right-0" : "-translate-x-1/2";
            return (
              <span key={i} className="group absolute inset-y-0" style={{ left: `${from}%`, width: `${to - from}%` }}>
                <span className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white opacity-0 group-hover:opacity-100" style={{ left: `${dot}%`, top: `${(py / CH) * 100}%`, background: MAGENTA }} />
                <span className={`pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded bg-[#1e192e] px-2 py-1 text-[10px] text-white opacity-0 group-hover:opacity-100 ${tip}`} style={i === 0 || i === points.length - 1 ? undefined : { left: `${dot}%` }}>{MONTHS_SHORT[i]}: {level(LEARNING_CURVE[i])}</span>
              </span>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[10px]" style={{ color: TEXT }} aria-hidden="true">{MONTHS_SHORT.map((m, i) => <span key={m} className={i % 2 ? "hidden sm:inline" : ""}>{m}</span>)}</div>
      </div>
    </div>
  );
}

// ─── Upload Course flow ───────────────────────────────────────────────────────
type FileKey = "video" | "transcript" | "test";
const FILES: Array<{ key: FileKey; label: string; accept: string }> = [
  { key: "video", label: "Upload Video", accept: "video/*,.mp4,.mov,.avi,.mkv,.webm" },
  { key: "transcript", label: "Upload Transcript", accept: ".pdf,.doc,.docx,.txt" },
  { key: "test", label: "Upload Test", accept: ".xls,.xlsx,.csv,.pdf,.doc,.docx" },
];

function FileRow({ label, accept, value, onChange, concept }: { label: string; accept: string; value: string; onChange: (name: string) => void; concept?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const pick = (file: File | undefined) => {
    if (!file) return;
    // The file stays in the browser; the bar shows the "uploading … 67%" state drawn in Figma before the name settles.
    setProgress(0);
    let p = 0;
    const timer = window.setInterval(() => { p += 34; if (p >= 100) { window.clearInterval(timer); setProgress(null); onChange(file.name); } else setProgress(p); }, 180);
  };
  return (
    <div className={`flex min-h-11 items-center justify-between gap-3 rounded-md border border-border px-3 py-1.5 ${concept ? "" : "shadow-sm"}`} style={{ background: C.white }}>
      <span className="flex min-w-0 items-center gap-3 text-[11px]" style={{ color: TEXT }}>
        <span className="truncate" data-file={label}>{value || label}</span>
        {progress !== null && <span className="whitespace-nowrap" style={{ color: MAGENTA }} aria-live="polite">| {progress}%</span>}
      </span>
      <input ref={input} type="file" accept={accept} className="sr-only" aria-label={label} tabIndex={-1} onChange={e => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      <Button type="button" size="sm" variant="secondary" className="h-8 flex-shrink-0 text-[10px] uppercase" aria-label={`${label}: choose file`} onClick={() => input.current?.click()}><Paperclip className="size-3.5" /> Upload File</Button>
    </div>
  );
}

function UploadForm({ draft, setDraft, concept, focus }: { draft: CourseDraft; setDraft: (d: CourseDraft) => void; concept?: boolean; focus?: keyof CourseDraft }) {
  const label = "text-[12px] font-medium";
  const field = `h-9 text-xs ${WHITE}`;
  return (
    <div className="grid max-w-xl gap-4">
      <div className="grid gap-1.5"><Label htmlFor="lms-title" className={label} style={{ color: C.tertiary800 }}>Course Title</Label><Input id="lms-title" autoFocus={focus === "title"} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder="Specify course title" className={field} /></div>
      <div className="grid gap-1.5">
        <Label htmlFor="lms-category" className={label} style={{ color: C.tertiary800 }}>Select Course Category</Label>
        <Select value={draft.category} onValueChange={category => setDraft({ ...draft, category })}>
          <SelectTrigger id="lms-category" className={`w-full ${field}`} aria-label="Select Course Category"><SelectValue placeholder="Select course category" /></SelectTrigger>
          <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="grid gap-1.5"><Label htmlFor="lms-facilitator" className={label} style={{ color: C.tertiary800 }}>Name of Course Facilitator</Label><Input id="lms-facilitator" autoFocus={focus === "facilitator"} value={draft.facilitator} onChange={e => setDraft({ ...draft, facilitator: e.target.value })} placeholder="Specify course facilitator" className={field} /></div>
      {FILES.map(f => <FileRow key={f.key} label={f.label} accept={f.accept} value={draft[f.key]} concept={concept} onChange={name => setDraft({ ...draft, [f.key]: name })} />)}
    </div>
  );
}

function Preview({ draft, onEdit, concept }: { draft: CourseDraft; onEdit: (field: keyof CourseDraft) => void; concept?: boolean }) {
  // "Salary Range" is Figma's label for the test file; the Concept calls it "Test".
  const rows: Array<[string, keyof CourseDraft, string]> = [["Course Title", "title", draft.title], ["Course Category", "category", draft.category], ["Course Facilitator", "facilitator", draft.facilitator], ["Video", "video", draft.video], ["Transcript", "transcript", draft.transcript], [concept ? "Test" : "Salary Range", "test", draft.test]];
  return (
    <dl className="grid max-w-xl gap-4">
      {rows.map(([label, key, value]) => (
        <div key={key} className="grid gap-1">
          <div className="flex items-center justify-between gap-3"><dt className="text-[12px] font-medium" style={{ color: C.tertiary800 }}>{label}</dt><button type="button" className={`rounded text-[10px] hover:underline ${FOCUS}`} style={{ color: MAGENTA }} aria-label={`Edit ${label}`} onClick={() => onEdit(key)}>edit</button></div>
          {key === "video" && <div className="w-56 overflow-hidden rounded"><CourseThumb image={null} title="Video" /></div>}
          <dd className="text-[11px]" style={{ color: TEXT }} data-preview={key}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function UploadDone({ onAnother, onDashboard }: { onAnother: () => void; onDashboard: () => void }) {
  return (
    <div className="grid gap-6">
      <CircleCheckBig className="mx-auto size-28" strokeWidth={1.2} style={{ color: "var(--s-success)" }} aria-hidden="true" />
      <div className="flex flex-wrap gap-3"><Button type="button" onClick={onAnother}>Upload Another Course</Button><Button type="button" variant="soft" onClick={onDashboard}>Return to Dashboard</Button></div>
    </div>
  );
}

export type UploadStage = "form" | "preview" | "done";
/**
 * The upload flow. `submit` (the Courses-screen dialog only) adds the course without publishing it; "Publish Course"
 * on the preview adds it as published. Save and Preview / Submit stay disabled until every field and file is set.
 */
export function useUploadFlow() {
  const [draft, setDraft] = useState<CourseDraft>(EMPTY_DRAFT);
  const [stage, setStage] = useState<UploadStage>("form");
  const [focus, setFocus] = useState<keyof CourseDraft | undefined>();
  const complete = draftComplete(draft);
  return useMemo(() => ({
    draft, setDraft, stage, setStage, focus, complete,
    edit: (field?: keyof CourseDraft) => { setFocus(field); setStage("form"); },
    publish: () => { lmsActions.addCourse(draft, true); setStage("done"); },
    submit: () => { lmsActions.addCourse(draft, false); setDraft(EMPTY_DRAFT); },
    reset: () => { setDraft(EMPTY_DRAFT); setFocus(undefined); setStage("form"); },
  }), [draft, stage, focus, complete]);
}
export type UploadFlow = ReturnType<typeof useUploadFlow>;

export function UploadBody({ flow, concept, onDashboard, onSubmit }: { flow: UploadFlow; concept?: boolean; onDashboard: () => void; onSubmit?: () => void }) {
  if (flow.stage === "done") return <UploadDone onAnother={flow.reset} onDashboard={onDashboard} />;
  if (flow.stage === "preview") return (
    <div className="grid gap-6">
      <Preview draft={flow.draft} onEdit={flow.edit} concept={concept} />
      <div className="flex flex-wrap gap-3"><Button type="button" className="text-white hover:opacity-90" style={{ background: MAGENTA }} onClick={() => flow.edit()}>Edit</Button><Button type="button" onClick={flow.publish}>Publish Course</Button></div>
    </div>
  );
  return (
    <div className="grid gap-5">
      <UploadForm draft={flow.draft} setDraft={flow.setDraft} concept={concept} focus={flow.focus} />
      <div className="flex flex-wrap gap-3">
        <Button type="button" disabled={!flow.complete} onClick={() => flow.setStage("preview")}>Save and Preview</Button>
        {onSubmit && <Button type="button" variant="soft" disabled={!flow.complete} onClick={onSubmit}>Submit</Button>}
      </div>
      {!flow.complete && <p className="text-[10px]" style={{ color: TEXT }}>Fill in every field and choose the video, transcript and test files to continue.</p>}
    </div>
  );
}
export const uploadHeading = (stage: UploadStage) => (stage === "preview" ? "Preview" : stage === "done" ? "Upload Completed" : null);
