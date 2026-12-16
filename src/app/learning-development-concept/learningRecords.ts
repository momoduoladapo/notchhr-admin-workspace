// ─── NotchHR learning records (L&D and LMS Concepts) ──────────────────────────
// Employee-linked learning records for the L&D and LMS Concepts and the employee profile. The trainings, courses,
// requests, statuses, costs and counts come from the Test Modules' data (ldData.ts, lmsData.ts) and workforce.ts
// COURSES; only *who* took part and *when* is demo seeding, done deterministically with `chance()` so every visit
// shows the same people. Pages label this with SimulatedNote (LEARNING_DEMO_NOTE).
//
// L&D: each sample training invites exactly its Test "Invitees" count of current employees. On a Completed training
// the first "attendance" invitees are "Trained" and the rest "Absent" (the Test's "Total Trained" / "Total Absent");
// on an Ongoing or On-hold training every invitee carries the training's own status. The cost share is the
// training's Test cost divided by its invitees. Each of the 15 sample training requests is linked to one employee;
// its status (Pending / Approved / Rejected) is read live from the L&D store, so decisions on the Requests page show.
// LMS: published sample courses (lmsData SAMPLE_COURSES) have employees enrolled with the Test's study states
// (In-Progress / Completed / Study Later) in the Dashboard's 40 : 30 : 60 proportion. The three workforce.ts courses
// keep their own rule: enrolled population as in workforce.ts, Completed when chance("course", title, id) < rate,
// otherwise In-Progress.
import { getLd, type RequestStatus, type Training, type TrainingRequest, type TrainingStatus, type TrainingType } from "../learning-development/ldData";
import { SAMPLE_COURSES, type Category } from "../lms/lmsData";
import { CADRE_NAMES, EMPLOYEES, TODAY, addDays, chance, type Employee } from "../workforce";

export const LEARNING_DEMO_NOTE = "Demo records linked to your employee directory: the trainings, courses, statuses and costs come from the L&D and LMS sample data; which employees took part, and when, is assigned for this demo. No learning system is connected.";

/** Latest of two ISO dates. */
const later = (a: string, b: string) => (a > b ? a : b);
/** A seeded date within the last `days` days (never after yesterday). */
const seededDate = (days: number, ...key: Array<string | number>) => addDays(TODAY, -1 - Math.floor(chance(...key) * days));

// ─── L&D: training participation ──────────────────────────────────────────────
export type ParticipationStatus = "Trained" | "Absent" | Exclude<TrainingStatus, "Completed">;
export const PARTICIPATION_STATUSES: ParticipationStatus[] = ["Trained", "Absent", "Ongoing", "On-hold"];
export type TrainingRecord = {
  id: string; kind: "Training"; employeeId: number; trainingId: string; title: string; course: string; facilitator: string;
  type: TrainingType | null; trainingStatus: TrainingStatus; status: ParticipationStatus; date: string; costShare: number | null;
};
export type RequestRecord = { id: string; kind: "Request"; employeeId: number; requestId: string; title: string; status: RequestStatus; date: string };
export type LdRecord = TrainingRecord | RequestRecord;

const SEEDED_TRAINING = /^t\d+$/;
const SEEDED_REQUEST = /^r\d+$/;
let trainingCache: { source: Training[]; records: TrainingRecord[] } | null = null;
let requestCache: { source: TrainingRequest[]; records: RequestRecord[] } | null = null;

function buildTrainingRecords(trainings: Training[]): TrainingRecord[] {
  return trainings.filter(t => SEEDED_TRAINING.test(t.id) && t.status && t.invitedCount).flatMap(t => {
    // One session date per training within the last eleven months; invitees were employed by then.
    const date = seededDate(330, "ld-session", t.id);
    const pool = EMPLOYEES.filter(e => e.joinDate <= date);
    const invited = [...pool].sort((a, b) => chance("ld-invite", t.id, a.id) - chance("ld-invite", t.id, b.id)).slice(0, t.invitedCount ?? 0);
    const share = t.cost !== null && invited.length ? Math.round(t.cost / invited.length) : null;
    return invited.map((e, index): TrainingRecord => ({
      id: `ldr-${t.id}-${e.id}`, kind: "Training", employeeId: e.id, trainingId: t.id, title: t.name, course: t.course, facilitator: t.facilitator,
      type: t.type, trainingStatus: t.status!, date, costShare: share,
      status: t.status === "Completed" ? (index < (t.attendance ?? 0) ? "Trained" : "Absent") : (t.status as ParticipationStatus),
    }));
  });
}

/** Training participation records (seeded sample trainings only). */
export function trainingRecords(): TrainingRecord[] {
  const source = getLd().trainings;
  if (trainingCache?.source !== source) trainingCache = { source, records: buildTrainingRecords(source) };
  return trainingCache.records;
}

/** The employee a sample training request is linked to (demo seeding). */
const requester = (requestId: string, eligible: Employee[]) => eligible[Math.floor(chance("ld-request", requestId) * eligible.length)];
/** Training requests linked to employees; status is live from the L&D store. */
export function requestRecords(): RequestRecord[] {
  const source = getLd().requests;
  if (requestCache?.source !== source) {
    requestCache = {
      source,
      records: source.filter(r => SEEDED_REQUEST.test(r.id)).map(r => {
        const date = seededDate(300, "ld-request-date", r.id);
        const e = requester(r.id, EMPLOYEES.filter(x => x.joinDate <= date));
        return { id: `ldq-${r.id}`, kind: "Request", employeeId: e.id, requestId: r.id, title: r.course, status: r.status, date };
      }),
    };
  }
  return requestCache.records;
}
export const ldRecords = (): LdRecord[] => [...trainingRecords(), ...requestRecords()];

// ─── LMS: course enrolment and progress ───────────────────────────────────────
export type StudyState = "In-Progress" | "Completed" | "Study Later";
export const STUDY_STATES: StudyState[] = ["In-Progress", "Completed", "Study Later"];
export type CourseRecord = { id: string; employeeId: number; courseId: string; title: string; category: Category | "Directory course"; status: StudyState; date: string };

/** The Test Dashboard's Study Report figures: 40 in progress, 30 completed, 60 study later. */
const STATE_WEIGHTS: Array<[StudyState, number]> = [["In-Progress", 40], ["Completed", 30], ["Study Later", 60]];
const WEIGHT_TOTAL = STATE_WEIGHTS.reduce((sum, [, w]) => sum + w, 0);
const stateFor = (value: number): StudyState => { let acc = 0; for (const [s, w] of STATE_WEIGHTS) { acc += w / WEIGHT_TOTAL; if (value < acc) return s; } return "Study Later"; };
/** Share of employees enrolled on each published sample course (demo seeding). */
const ENROL_RATE = 0.1;

/** workforce.ts COURSES: title, completion rate and enrolled population, as defined there. */
const DIRECTORY_COURSES: Array<{ title: string; rate: number; enrolled: (e: Employee) => boolean }> = [
  { title: "Data Protection Awareness", rate: 1, enrolled: () => true },
  { title: "Workplace Safety", rate: 0.84, enrolled: e => e.workArrangement !== "Remote" },
  { title: "Leadership Essentials", rate: 0.62, enrolled: e => CADRE_NAMES.indexOf(e.cadre) <= 3 },
];

let lmsCache: CourseRecord[] | null = null;
export function courseRecords(): CourseRecord[] {
  if (lmsCache) return lmsCache;
  const sample = SAMPLE_COURSES.filter(c => c.published).flatMap(c => EMPLOYEES.filter(e => chance("lms-enrol", c.id, e.id) < ENROL_RATE).map((e): CourseRecord => ({
    id: `lmr-${c.id}-${e.id}`, employeeId: e.id, courseId: c.id, title: c.title, category: c.category,
    status: stateFor(chance("lms-state", c.id, e.id)), date: later(seededDate(360, "lms-date", c.id, e.id), e.joinDate),
  })));
  const directory = DIRECTORY_COURSES.flatMap((c, index) => EMPLOYEES.filter(c.enrolled).map((e): CourseRecord => ({
    id: `lmd-${index}-${e.id}`, employeeId: e.id, courseId: `wf${index + 1}`, title: c.title, category: "Directory course",
    status: chance("course", c.title, e.id) < c.rate ? "Completed" : "In-Progress", date: later(seededDate(360, "lms-date", c.title, e.id), e.joinDate),
  })));
  lmsCache = [...sample, ...directory];
  return lmsCache;
}

// ─── Selectors for the employee profile ───────────────────────────────────────
export type LearningItem = { id: string; title: string; status: string; date: string; path: string };
export const participantsPath = (employeeId?: number) => `/learning-development/concept/participants${employeeId ? `?employee=${employeeId}` : ""}`;
export const learnersPath = (employeeId?: number) => `/lms/concept/learners${employeeId ? `?employee=${employeeId}` : ""}`;
const newestFirst = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date);

/** An employee's L&D trainings and training requests, newest first. */
export function trainingsFor(employeeId: number): LearningItem[] {
  const path = participantsPath(employeeId);
  return ldRecords().filter(r => r.employeeId === employeeId).sort(newestFirst)
    .map(r => ({ id: r.id, title: r.kind === "Request" ? `${r.title} (training request)` : r.title, status: r.status, date: r.date, path }));
}

/** An employee's LMS course enrolments, newest first. */
export function coursesFor(employeeId: number): LearningItem[] {
  const path = learnersPath(employeeId);
  return courseRecords().filter(r => r.employeeId === employeeId).sort(newestFirst).map(r => ({ id: r.id, title: r.title, status: r.status, date: r.date, path }));
}
