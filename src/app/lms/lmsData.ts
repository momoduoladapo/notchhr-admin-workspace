// LMS sample data and session store. Content is taken from the Figma LMS section (164:69731): the sixteen courses on
// the Courses screens, the eight Study Report cards, the three Employees Study Report lists, the Recommendation table
// and the Dashboard figures. Changes (publish / unpublish, uploaded courses, recommendations) last for the browser
// session only (sessionStorage), like the other demo modules.
import { useSyncExternalStore } from "react";

const art = (n: number) => new URL(`./art/c${String(n).padStart(2, "0")}.jpg`, import.meta.url).href;

// ─── Courses ──────────────────────────────────────────────────────────────────
/** The four groups on "All Courses with category" ("Courses in Sales" …). Marketing is the category chosen in the
 *  filled upload form; the accordion's own option list is a library component that cannot be opened. */
export const CATEGORIES = ["Sales", "App Development", "Human Resources", "Strategic Management", "Marketing"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Course = {
  id: string; title: string; facilitator: string;
  /** The small label beside the folder icon on each card ("Marketing", "Product Design"), used by "By Tag". */
  tag: string; category: Category; duration: string;
  rating: number | null; image: string | null; published: boolean;
  /** Higher = added more recently ("Recent" order). */
  added: number;
  video?: string; transcript?: string; test?: string;
};

// Figma shows a Publish or Unpublish button on each card. On the Published Courses screen every card reads "Publish"
// and on the Unpublished Courses screen every card reads "Unpublish", so the word is read as the course's status.
type Seed = [title: string, tag: string, category: Category, duration: string, label: "Publish" | "Unpublish"];
const SEED: Seed[] = [
  ["Strategic Sales Management", "Marketing", "Sales", "4hrs 52mins", "Unpublish"],
  ["Food Storage in 2022", "Marketing", "Sales", "3hrs 52mins", "Publish"],
  ["Observing the solar system", "Marketing", "Sales", "4hrs 00mins", "Publish"],
  ["Wildlife Regeneration", "Marketing", "Sales", "5hrs 30mins", "Unpublish"],
  ["Full-Stack Web Development", "Product Design", "App Development", "4hrs 52mins", "Publish"],
  ["Design For Advanced Learners", "Product Design", "App Development", "4hrs 52mins", "Publish"],
  ["Ice Technology", "Product Design", "App Development", "4hrs 52mins", "Unpublish"],
  ["Networking and Big Data", "Product Design", "App Development", "4hrs 52mins", "Publish"],
  ["Supercars of The Future", "Product Design", "Human Resources", "4hrs 52mins", "Unpublish"],
  ["How To Use MacOS", "Product Design", "Human Resources", "4hrs 52mins", "Unpublish"],
  ["The Beauty of The Stars", "Product Design", "Human Resources", "4hrs 52mins", "Unpublish"],
  ["The Bueaty of Creativity", "Product Design", "Human Resources", "4hrs 52mins", "Publish"],
  ["Business Ideation", "Product Design", "Strategic Management", "4hrs 52mins", "Unpublish"],
  ["Beautiful Plants", "Product Design", "Strategic Management", "4hrs 52mins", "Publish"],
  ["Elegant Wine Collections", "Product Design", "Strategic Management", "4hrs 52mins", "Publish"],
  ["Soft Texture Designs", "Product Design", "Strategic Management", "4hrs 52mins", "Unpublish"],
];
export const SAMPLE_COURSES: Course[] = SEED.map(([title, tag, category, duration, label], i) => ({
  id: `lc${i + 1}`, title, facilitator: "Ola Fola", tag, category, duration, rating: 4, image: art(i + 1), published: label === "Publish", added: SEED.length - i,
}));

// ─── Study Report ─────────────────────────────────────────────────────────────
export type StudyCourse = { id: string; title: string; facilitator: string; tag: string; duration: string; rating: number; image: string; inProgress: number; completed: number };
const STUDY_SEED: Array<[string, string, number]> = [
  ["Business Ideation", "Ola Fola", 13], ["Beautiful Plants", "Ola Fola", 14], ["Elegant Wine Collections", "Ola Fola", 15], ["Soft Texture Designs", "Oshomo Gbomolo", 16],
  ["Technology for innovators", "Ola Fola", 17], ["Architectural designs", "Ola Fola", 18], ["Researchers", "Ola Fola", 19], ["Interior Decoration", "Ola Fola", 20],
];
export const STUDY_COURSES: StudyCourse[] = STUDY_SEED.map(([title, facilitator, image], i) => ({
  id: `ls${i + 1}`, title, facilitator, tag: "Product Design", duration: "4hrs 52mins", rating: 4, image: art(image), inProgress: 23, completed: 41,
}));

export const STUDY_VIEWS = ["In-Progress", "Study Later", "Completed"] as const;
export type StudyView = (typeof STUDY_VIEWS)[number];
export const IN_PROGRESS: Array<{ name: string; progress: number; department: string }> = [
  ["Janet Olawale", 21, "Marketing"], ["Ukeme James", 95, "Sales"], ["Olaide Miuzz", 63, "Design"], ["Chinedu Esther", 10, "Debt Recovery"], ["Oluwole Brigade", 76, "Marketing"],
  ["Frank Owolabi", 90, "Networking"], ["Mofe Most Handsome", 25, "Administrative"], ["Ronke Bosola", 65, "Development"], ["Nike Adeola", 50, "Sales"], ["Victoria Alariwo", 34, "Human Resources"],
  ["Ibukun Henry", 99, "Design"], ["Ahmad Idris", 60, "Development"], ["Rita Chidera", 47, "Finance"], ["Omowale Hassan", 3, "Networking"], ["Umar Bala", 80, "Debt Recovery"],
].map(([name, progress, department]) => ({ name: name as string, progress: progress as number, department: department as string }));
export const STUDY_LATER: Array<{ name: string; course: string; department: string }> = [
  ["Janet Olawale", "Design For Advance Learning", "Marketing"], ["Ukeme James", "Strategy Sales Managment", "Sales"], ["Olaide Miuzz", "Ice Technology", "Design"],
  ["Chinedu Esther", "Networking and Wiring", "Debt Recovery"], ["Oluwole Brigade", "Observing the Solar System", "Marketing"], ["Frank Owolabi", "Networking", "Networking"],
  ["Mofe Most Handsome", "Salt Texture Designs", "Administrative"], ["Ronke Bosola", "Use of MacOS", "Development"], ["Nike Adeola", "Food Storage", "Sales"],
  ["Victoria Alariwo", "Enterpreneurer", "Human Resources"], ["Ibukun Henry", "Innovation", "Design"], ["Ahmad Idris", "Business Idea", "Development"],
  ["Rita Chidera", "Full Stack Web Development", "Finance"], ["Omowale Hassan", "Beautiful Cars", "Networking"], ["Umar Bala", "Super Stars", "Debt Recovery"],
].map(([name, course, department]) => ({ name, course, department }));
export const COMPLETED: Array<{ name: string; grade: number; remarks: string }> = [
  ["Janet Olawale", 84, "Excellent"], ["Ukeme James", 90, "Excellent"], ["Olaide Miuzz", 79, "Excellent"], ["Chinedu Esther", 61, "Very good"], ["Oluwole Brigade", 59, "Good"],
  ["Frank Owolabi", 54, "Good"], ["Mofe Most Handsome", 86, "Excellent"], ["Ronke Bosola", 90, "Excellent"], ["Nike Adeola", 69, "Very good"], ["Victoria Alariwo", 52, "Good"],
  ["Ibukun Henry", 71, "Excellent"], ["Ahmad Idris", 91, "Excellent"], ["Rita Chidera", 71, "Excellent"], ["Omowale Hassan", 48, "Pass"], ["Umar Bala", 38, "Fail"],
].map(([name, grade, remarks]) => ({ name: name as string, grade: grade as number, remarks: remarks as string }));

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const STUDY_FIGURES = [
  { key: "learning", label: "Employees Learning", value: 40 },
  { key: "progress", label: "Courses In-Progress", value: 40 },
  { key: "completed", label: "Completed Courses", value: 30 },
  { key: "later", label: "Study Later", value: 60 },
] as const;
export const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Hours per day as drawn for January, Week 1 (read from the bar heights on a 0–5 hour scale). */
export const WEEKLY_HOURS: Record<string, number[]> = { "Jan|Week 1": [4, 3.2, 3.5, 2.1, 3.2, 0.8, 5] };
export const WEEKS = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Average Score in Assessments: only January is drawn (60%). */
export const AVERAGE_SCORE: Record<string, number> = { Jan: 60 };
export const CURVE_LEVELS = ["Poor", "Average", "Good", "Very good", "Excellent"];
/** Learning Curve, Jan–Dec, on the 0 (Poor) – 4 (Excellent) scale, read from the drawn line. */
export const LEARNING_CURVE = [1, 0.7, 0.6, 1.2, 3.7, 3.3, 2.2, 1.2, 0.5, 0.1, 0.5, 2.4];

// ─── Recommendations ──────────────────────────────────────────────────────────
export type Recommendation = { id: string; name: string; purpose: string; course: string; progress: number; grade: number; remarks: string; reason?: string };
const REC_SEED: Array<[string, string, number, number, string]> = [
  ["Janet Olawale", "Graphic Design", 100, 60, "Average"], ["Olaide Miuzz", "Product Design", 0, 0, ""], ["Chinedu Esther", "Sales", 100, 40, "Poor"],
  ["Frank Owolabi", "Software Development", 55, 0, ""], ["Mofe Most Handsome", "Web Development", 0, 0, ""], ["Nike Adeola", "Debugging", 33, 0, ""],
  ["Rita Chidera", "Web Design", 22, 0, ""], ["Victoria Alariwo", "IP Sales", 0, 0, ""], ["Ola Fola", "Software Testing", 100, 75, "Good"],
  ["Ahmad Idris", "App Development", 68, 0, ""], ["Jasmine Gold", "Motion Design", 93, 0, ""], ["Patience Gideon", "Marketing", 10, 0, ""],
  ["Lade Osomo", "Networking", 0, 0, ""], ["Rita Momodu", "Cybersecurity", 58, 0, ""], ["Frank James", "Customer Relations", 20, 0, ""],
];
const SAMPLE_RECS: Recommendation[] = REC_SEED.map(([name, course, progress, grade, remarks], i) => ({ id: `lr${i + 1}`, name, purpose: "How to design a Postcard", course, progress, grade, remarks }));

// ─── Store ────────────────────────────────────────────────────────────────────
type State = { courses: Course[]; recommendations: Recommendation[] };
const KEY = "notchhr-lms-v1";
const initial = (): State => ({ courses: SAMPLE_COURSES, recommendations: SAMPLE_RECS });
function load(): State {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return initial();
    const saved = JSON.parse(raw) as Partial<State> & { published?: Record<string, boolean>; uploaded?: Course[] };
    // Sample images are build URLs, so only changes are stored: publish state of sample courses and new records.
    const published = saved.published ?? {};
    return {
      courses: [...(saved.uploaded ?? []), ...SAMPLE_COURSES.map(c => (c.id in published ? { ...c, published: published[c.id] } : c))],
      recommendations: saved.recommendations ?? SAMPLE_RECS,
    };
  } catch { return initial(); }
}
let state: State = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
function set(next: State) {
  state = next;
  try {
    const sample = new Set(SAMPLE_COURSES.map(c => c.id));
    sessionStorage.setItem(KEY, JSON.stringify({
      published: Object.fromEntries(state.courses.filter(c => sample.has(c.id)).map(c => [c.id, c.published])),
      uploaded: state.courses.filter(c => !sample.has(c.id)),
      recommendations: state.recommendations,
    }));
  } catch { /* storage unavailable: keep in memory */ }
  listeners.forEach(listener => listener());
}
export const useLms = () => useSyncExternalStore(subscribe, () => state, () => state);

let counter = Date.now();
const newId = (prefix: string) => `${prefix}${(counter++).toString(36)}`;

export type CourseDraft = { title: string; category: string; facilitator: string; video: string; transcript: string; test: string };
export const EMPTY_DRAFT: CourseDraft = { title: "", category: "", facilitator: "", video: "", transcript: "", test: "" };
export const draftComplete = (d: CourseDraft) => Boolean(d.title.trim() && d.category && d.facilitator.trim() && d.video && d.transcript && d.test);

export const lmsActions = {
  setPublished(id: string, published: boolean) { set({ ...state, courses: state.courses.map(c => (c.id === id ? { ...c, published } : c)) }); },
  addCourse(draft: CourseDraft, published: boolean): Course {
    const top = Math.max(0, ...state.courses.map(c => c.added));
    const course: Course = {
      id: newId("lu"), title: draft.title.trim(), facilitator: draft.facilitator.trim(), tag: draft.category, category: draft.category as Category,
      duration: "", rating: null, image: null, published, added: top + 1, video: draft.video, transcript: draft.transcript, test: draft.test,
    };
    set({ ...state, courses: [course, ...state.courses] });
    return course;
  },
  recommend(input: { name: string; category: string; title: string; reason: string }) {
    const rec: Recommendation = { id: newId("lr"), name: input.name.trim(), purpose: input.title, course: input.category, progress: 0, grade: 0, remarks: "", reason: input.reason.trim() || undefined };
    set({ ...state, recommendations: [...state.recommendations, rec] });
    return rec;
  },
};

// ─── Course list filters (toolbar: rows, order, Search, By Category, By Rating, By Tag; Filter applies) ────────
export type CourseFilters = { search: string; category: string; rating: string; tag: string };
export const NO_COURSE_FILTERS: CourseFilters = { search: "", category: "", rating: "", tag: "" };
export const ratingLabel = (rating: number | null) => (rating === null ? "Not rated" : `${rating} Stars`);
type Filterable = { title: string; facilitator: string; tag: string; rating: number | null; category?: string };
export function filterCourses<T extends Filterable>(rows: T[], f: CourseFilters): T[] {
  const q = f.search.trim().toLowerCase();
  return rows.filter(r => (!q || `${r.title} ${r.facilitator} ${r.tag}`.toLowerCase().includes(q))
    && (!f.category || r.category === f.category) && (!f.rating || ratingLabel(r.rating) === f.rating) && (!f.tag || r.tag === f.tag));
}
export const sortCourses = (rows: Course[], order: "Recent" | "Oldest") => [...rows].sort((a, b) => (order === "Recent" ? b.added - a.added : a.added - b.added));
/** Category of a Study Report card, where the same course is on the Courses screens. */
export const studyCategory = (title: string, courses: Course[]) => courses.find(c => c.title === title)?.category;
