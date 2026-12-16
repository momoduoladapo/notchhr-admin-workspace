// Disciplinary & Grievances sample data, taken from the Figma design (file 8TFODZCi8a1Eg06d4t0VSZ, section 193:67593
// "disciplinary and grievances", branded MyXalary). Everything here is session-only demo data: it is not the
// employee records of the Admin Workspace and nothing is sent to anyone. Where the design contradicts itself the
// drawing is kept and the difference is listed in the module report.
import { useSyncExternalStore } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
export type PolicyCategory = "Disciplinary" | "Grievance";
export type Policy = { id: string; name: string; category: PolicyCategory; accepted: number; rejected: number; penalty?: string; values?: string; mission?: string };
export type GrievanceType = { id: string; name: string; policy: string; description?: string };
export type DisciplinaryType = { id: string; name: string; policy: string; description?: string };
export type Penalty = { id: string; name: string; description: string };
export type Category = { id: string; name: string; grievanceTypes: string[]; description?: string };
export type IncidentStatus = "Pending" | "Acknowledged" | "Escalated" | "Dismissed";
export type IncidentReport = { id: string; employee: string; offender: string; grievanceType: string; date: string; status: IncidentStatus; responseRequested?: boolean; responded?: boolean };
export type CaseStatus = "Assigned" | "Unassigned";
export type FollowUp = { id: string; title: string; by: string; question: string; description?: string; employee?: string; drawn?: boolean };
export type Interview = { id: string; title: string; type: "Online" | "Offline"; location: string; startDate: string; endDate: string; startTime: string; endTime: string; description?: string; drawn?: boolean };
export type Decision = { guilty: "Yes" | "No"; penalty?: string; otherOffence?: "Yes" | "No"; otherGrievance?: string; otherPenalty?: string; recommendation?: "Training" | "Counselling"; title?: string };
export type Case = {
  id: string; number: string; employee: string; offender: string; grievanceType: string; date: string; status: CaseStatus; investigator: string; active: boolean;
  /** Seeded assigned cases show the drawn investigation content (evidences, interviews, recommendations, follow-ups, compliance). */
  sample: boolean;
  caseType?: string; offenders?: string[]; created?: boolean; pushed?: boolean; fromQuery?: string;
  followUps: FollowUp[]; interviews: Interview[]; evidenceRequests: Array<{ id: string; recipient: string; message: string }>; decision?: Decision; findings: string[];
};
export type RecordRow = { id: string; employee: string; grievanceType: string; action: string; compliance: string; caseNumber: string; date: string };
export type QueryStatus = "Responded" | "Acknowledged" | "Escalated" | "Resolved" | "Pending" | "Dismissed";
export type Query = { id: string; offender: string; title: string; grievanceType: string; date: string; status: QueryStatus; caseNumber?: string; description?: string; grievanceTypes?: string[]; deadline?: string; time?: string };

// ─── Options drawn in the Figma dropdowns ─────────────────────────────────────
export const YEARS = ["2023"];
export const POLICY_CATEGORIES = ["Disciplinary Policy", "Grievance Policy"] as const;
export const GRIEVANCE_OPTIONS = ["Bullying", "Harassment", "Disturbance", "Absenteeism", "Late Coming", "Fighting"];
export const DISCIPLINARY_OPTIONS = ["Suspension", "Query", "Complusory Leave", "Performance Improvement Program", "Suspension W/O Pay", "Termination"];
export const INVESTIGATORS = ["Peter Adesida", "Olamide Jubril", "Lanre Oluwamidara", "Dare Olaeda"];
export const REPORTERS = ["Ronke Bosola", "Olamide Jubril", "Lanre Oluwamidara", "Dare Olaeda"];
export const OFFENDERS = ["Barry White", "John Loucs", "Demilade Olumide", "Garesco Labomsehti"];
export const MULTI_OFFENDERS = ["Dare Jones", "Dotun Yarejo", "Dolapo Pedro", "Ibironke Labake", "Deji Olutunde", "Fred Yami", "Barry White", "Jared Allen"];
export const CASE_TYPES = ["Single Party", "Multi Party"];
export const QUERY_EMPLOYEES = ["Ronke Bosola", "Olamide Jubril", "Lanre Oluwamidara", "Dare Olaeda"];
export const RECIPIENTS = ["Ronke Bosola", "Barry White"];
export const INTERVIEW_TYPES = ["Online", "Offline"] as const;
export const SAMPLE = {
  values: "Our values are against bullying in the workplace are to ensure that proper measure are. Our values are against bullying in the workplace are to ensure that proper measure are.",
  mission: "Our mission is to be the major frontier company where bullying in the workplace will be advocated. Our mission is to be the major frontier company where bullying in the workplace will be advocated.",
  accusation: "You have been accused of bullying a colleague during the daily online meeting. You are hereby required to provide us with a response on this matter.",
  penalty: "Our values are against bullying in the workplace are to ensure that proper measure are taken against it and for that reason you will be suspended for a five working day.",
  penaltyRow: "This Penalty is meant to address the root issues caused by...",
  etiquette: "The customary code of polite behaviour in society or among members of a particular profession or group",
  bullying: "Bullying includes abuse, physical or verbal violence, humiliation and undermining someone.",
  lorem: "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s.",
  typesetting: "Typesetting, remaining essentially unchanged. It was popularized in the 1960s with the release of Letterset sheets containing Lorem Ipsum passages.",
  findings: "They don’t get along with each other",
  online: "https://meet.google.com/xdy-tou4",
  offline: "Lagos Business School, Lekki Ajah, Lagos State",
};

// ─── Metrics as drawn ─────────────────────────────────────────────────────────
export const DASHBOARD_METRICS: Array<[string, string]> = [["Total Cases", "770"], ["Total Policies", "758"], ["Total Records", "3100"], ["Total Queries", "758"], ["Total Reports", "700"], ["Total Actions", "3295"]];
/** "Recent Activities" line chart, values read from the drawing (y axis 0–500). Every month's tooltip draws the same five figures. */
export const ACTIVITY = [["January", 200], ["February", 150], ["March", 210], ["April", 405], ["May", 240], ["June", 380], ["July", 345], ["August", 545], ["September", 410], ["October", 410], ["November", 290], ["December", 405]] as const;
export const ACTIVITY_TOOLTIP: Array<[string, number]> = [["Total Cases", 30], ["Total Records", 52], ["Total Queries", 15], ["Total Follow Ups", 65], ["Total Actions", 17]];
export const POLICY_METRICS = { figures: [["Total Policies", "640"], ["Policies In Use", "120"], ["Policies Acknowledged", "35"], ["Policies Condemned", "95"]] as Array<[string, string]>, lists: [["3 Most Accepted Policies", ["Harassments", "Working Conditions", "Benefits Denial"]], ["3 Most Rejected Policies", ["Lateness Deductions", "Sickness Evidence", "Weekend Meetings"]]] as Array<[string, string[]]> };
export const INCIDENT_METRICS = { figures: [["Total Incidents Reported", "640"], ["Incidents Acknowledged", "120"], ["Incidents Pending", "35"]] as Array<[string, string]>, lists: [["3 Most Reported Employee", ["Remi Olu", "Lanre Wale", "Sammy Nifa"]], ["3 Most Reported Incidents", ["Bullying", "Gossiping", "Absenteeism"]]] as Array<[string, string[]]> };
export const CASE_METRICS = { figures: [["Total Cases", "640"], ["Total Assigned", "120"], ["Total Unassigned", "35"]] as Array<[string, string]>, lists: [["3 Most Oldest Cases", ["#593084", "#009456", "#880099"]], ["3 Most Recent Cases", ["#009493", "#493059", "#109348"]]] as Array<[string, string[]]> };
export const RECORD_METRICS = { figures: [["Total Records", "640"], ["New Records", "120"], ["New Offenders", "35"]] as Array<[string, string]>, lists: [["3 Most Recorded Employees", ["Barry White", "Desmond Olugbenga", "Fred Skibomlo"]], ["3 Least Recorded Employees", ["Ronke Bosola", "Jaiye Olutunde", "Frank Derimbe"]]] as Array<[string, string[]]> };
export const QUERY_METRICS = { figures: [["Total Queries", "640"], ["Total Acknowledged", "120"], ["Total Pending", "450"], ["Total Response", "70"]] as Array<[string, string]>, lists: [["Three Most Recent Queries", ["Bullying", "Harassments", "Absenteeism"]]] as Array<[string, string[]]> };
/** Acceptance Ratio doughnut (View Policy): 2023 and 2022 are drawn. */
export const ACCEPTANCE: Record<string, { employees: number; accepted: number; rejected: number; acceptedPct: string; rejectedPct: string }> = {
  "2023": { employees: 200, accepted: 160, rejected: 40, acceptedPct: "80%", rejectedPct: "20%" },
  "2022": { employees: 200, accepted: 143, rejected: 57, acceptedPct: "71.5%", rejectedPct: "28.5%" },
};
export const POLICY_COMMENTS: Array<{ name: string; status: "Accepted" | "Rejected"; title: string }> = [
  { name: "Kemi Balarabe", status: "Accepted", title: "This policy hits the nail on the head." },
  { name: "Aisha Nnamdi", status: "Rejected", title: "This policy is bias." },
  { name: "Ola Babafemi", status: "Rejected", title: "Not favourable to all parties involved." },
  { name: "Chinenye Oladipupo", status: "Rejected", title: "You just have to review this one-sided policy." },
  { name: "Ikechukwu Bello", status: "Accepted", title: "The best approach has been mentioned there." },
];
export const COMMENT_BODY = "\"Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\"";
export type AcceptanceRow = { id: string; name: string; status: "Accepted" | "Rejected" | "Pending"; comment: string; date: string };
export const ACCEPTANCE_LIST: AcceptanceRow[] = ([
  ["Frank White", "Accepted", "This policy meets my expectations.", "06/03/2023"], ["Dare Jone", "Rejected", "It doesn’t address the issue.", "03/03/2023"],
  ["Femi Oladele", "Pending", "This policy is bias", "01/03/2023"], ["Kunbi Mateo", "Accepted", "What a nice way to solve problems.", "27/02/2023"],
  ["Wunuola Dumebi", "Pending", "This is not possible.", "25/02/2023"], ["James Obeke", "Rejected", "I am not in support of this policy.", "23/02/2023"],
  ["Lumba Treshole", "Accepted", "Am sure everyone will like it.", "21/02/2023"], ["James Makerish", "Rejected", "I will not be agreeing to this.", "19/02/2023"],
  ["Odun Oladetan", "Pending", "This will cause more harm than good.", "19/02/2023"], ["Ligali Okunfe", "Accepted", "Power to the oppressed.", "19/02/2023"],
  ["Omi Osa", "Pending", "The offender will never feel remorse.", "17/02/2023"], ["Rio Adekunmbi", "Rejected", "I will not cast my vote for this policy.", "06/02/2023"],
  ["Rashford Moletu", "Accepted", "This is too good to be true and I like it.", "03/02/2023"], ["Danice Bernice", "Rejected", "There is no protection for the oppressed.", "29/02/2023"],
  ["Sefolosa Thambo", "Pending", "I sense some vulnerabilities in this policy.", "18/02/2023"],
] as Array<[string, AcceptanceRow["status"], string, string]>).map(([name, status, comment, date], i) => ({ id: `ac${i + 1}`, name, status, comment, date }));

// ─── People on the view case page ─────────────────────────────────────────────
export type Profile = { name: string; role: string; department: string; staffId: string; employed: string };
export const PROFILES: Record<string, Profile> = {
  "Ronke Bosola": { name: "Ronke Bosola", role: "Product Designer", department: "Design", staffId: "MX/094/2022", employed: "June 6, 2020" },
  "Barry White": { name: "Barry White", role: "Content Manager", department: "Marketing", staffId: "MX/094/2022", employed: "June 6, 2020" },
  "Peter Adesida": { name: "Peter Adesida", role: "Admin Manager", department: "Admin", staffId: "MX/094/2022", employed: "June 6, 2020" },
};
export const PAST_RECORDS: Array<[string, string]> = [["Bullied by colleague", "23/06/2023"], ["Disturbance", "14/04/2023"], ["Bullying", "23/02/2023"], ["Absenteeism", "18/12/2022"], ["Fighting", "15/08/2022"]];
export const TEAM = { team: [["Seun Jones", "Content Writer"], ["Divine Favour", "UI/UX Designer"]], manager: [["John Smith", "Intern"], ["Tunji Doe", "IT Student"]] } as const;
export const EVIDENCES = ["image01.jpg", "image02.jpg", "image03.jpg", "image03.jpg", "video20230223.mp4"];
export const EVIDENCE_COUNTS = { requests: 8, pending: 3 };
export const INTERVIEW_COUNTS = { created: 8, pending: 3 };
export const RECOMMENDATION = { penalty: "Suspension", law: "Company Policy Section 6:4,10", reason: SAMPLE.bullying, backing: "Bullying" };
export const COMPLIANCE: Array<[string, string]> = [["Enrolled For Training", "23/06/2023"], ["Completed Training", "14/04/2023"], ["Scored above average in test", "23/02/2023"], ["Obtained Certificate", "18/12/2022"], ["Apologized to Colleague", "18/12/2022"]];
export const DRAWN_FINDINGS_TOTAL = 18;
export const FOLLOW_UP_QUESTIONS = ["Why did you assault your colleague on the 15th of June 2023?", "You were said to be causing disturbance during meeting; Why?", "Why did you use a vulgar language against your colleague?"];
export const STATEMENTS = [`Employee: ${SAMPLE.bullying}`, `Offender: ${SAMPLE.bullying}`];
const drawnFollowUps = (): FollowUp[] => ([["Follow Up 1", "Investigator"], ["Follow Up 2", "HR"], ["Follow Up 3", "Investigator"], ["Follow Up 4", "Investigator"], ["Follow Up 5", "Investigator"], ["Follow Up 6", "HR"]] as const)
  .map(([title, by], i) => ({ id: `fu${i + 1}`, title, by, question: FOLLOW_UP_QUESTIONS[i % 3], drawn: true }));
const drawnInterviews = (): Interview[] => ["Arbitration", "Mediation", "First Negotiation", "Second Negotiation", "Reconciliation"]
  .map((title, i) => ({ id: `iv${i + 1}`, title, type: "Online", location: "https://meet.google.com/xdy", startDate: "26/02/2023", endDate: "26/02/2023", startTime: "9:00 am", endTime: "11:00 am", description: SAMPLE.mission, drawn: true }));

// ─── Lists ────────────────────────────────────────────────────────────────────
const POLICY_ROWS: Array<[string, PolicyCategory]> = [
  ["Late Coming", "Disciplinary"], ["Absenteeism", "Grievance"], ["Fighting", "Disciplinary"], ["Stealing", "Grievance"], ["Lack of cooperation", "Disciplinary"],
  ["Bullying", "Grievance"], ["Harassments", "Disciplinary"], ["Working Conditions", "Grievance"], ["Employee Satisfaction", "Disciplinary"], ["Benefits Denial", "Grievance"],
  ["Reduce Productivity", "Disciplinary"], ["Delayed Submission", "Grievance"], ["Poor Performance", "Grievance"], ["Disturbance", "Disciplinary"], ["Inefficiency", "Grievance"],
];
const POLICIES: Policy[] = POLICY_ROWS.map(([name, category], i) => ({ id: `po${i + 1}`, name, category, accepted: 70, rejected: 30 }));
const GRIEVANCE_NAMES = ["Late Coming", "Absenteeism", "Fighting", "Stealing", "Lack of cooperation", "Bullying", "Harassments", "Gossiping", "Impersonation", "Defamation of Character", "Reduce Productivity", "Delayed Submission", "Poor Performance", "Disturbance", "Inefficiency"];
const GRIEVANCE_TYPES: GrievanceType[] = GRIEVANCE_NAMES.map((name, i) => ({ id: `gt${i + 1}`, name, policy: name }));
const DISCIPLINARY_NAMES = ["Deduction", "Suspension", "Suspension W/O Pay", "Termination", "Work W/O Pay", "Termination"];
const DISCIPLINARY_TYPES: DisciplinaryType[] = DISCIPLINARY_NAMES.map((name, i) => ({ id: `dt${i + 1}`, name, policy: name }));
const PENALTIES: Penalty[] = DISCIPLINARY_NAMES.map((name, i) => ({ id: `pe${i + 1}`, name, description: SAMPLE.penaltyRow }));
const CATEGORY_NAMES = ["Attendance, Etiqutte", "Attendance, Etiqutte", "Etiqutte", "Etiqutte", "Teamwork", "Etiqutte", "Etiqutte", "Administrative", "Administrative", "Administrative", "Teamwork", "Deliverables, Teamwork", "Deliverables, Teamwork", "Etiqutte", "Deliverables, Teamwork"];
const CATEGORIES: Category[] = GRIEVANCE_NAMES.map((g, i) => ({ id: `ca${i + 1}`, name: CATEGORY_NAMES[i], grievanceTypes: [g] }));

const INCIDENT_ROWS: Array<[string, string, string, IncidentStatus, string]> = [
  ["Frank White", "Remi Olu", "Late Coming", "Acknowledged", "06/03/2023"], ["Dare Jone", "Tunde Mateo", "Absenteeism", "Pending", "03/03/2023"],
  ["Femi Oladele", "Lanre Wale", "Fighting", "Pending", "01/03/2023"], ["Kunbi Mateo", "Sammy Nifa", "Stealing", "Acknowledged", "27/02/2023"],
  ["Wunuola Dumebi", "Cameron Edo", "Lack of cooperation", "Pending", "25/02/2023"], ["James Obeke", "Sheryl Dupe", "Bullying", "Pending", "23/02/2023"],
  ["Lumba Treshole", "Omi Osa", "Harassments", "Acknowledged", "21/02/2023"], ["James Makerish", "Chet Yusuf", "Gossiping", "Pending", "19/02/2023"],
  ["Odun Oladetan", "Dangi Yakubu", "Impersonation", "Pending", "19/02/2023"], ["Ligali Okunfe", "Jemil Oritameta", "Defamation of Character", "Acknowledged", "19/02/2023"],
  ["Omi Osa", "Judy Rosco", "Reduce Productivity", "Pending", "17/02/2023"], ["Rio Adekunmbi", "Adeola Lolade", "Delayed Submission", "Pending", "06/02/2023"],
  ["Rashford Moletu", "Juliana Petra", "Poor Performance", "Acknowledged", "03/02/2023"], ["Danice Bernice", "Rasheed Demso", "Disturbance", "Pending", "29/02/2023"],
  ["Sefolosa Thambo", "Ringo Makeresh", "Inefficiency", "Pending", "18/02/2023"],
];
const INCIDENTS: IncidentReport[] = INCIDENT_ROWS.map(([employee, offender, grievanceType, status, date], i) => ({ id: `ir${i + 1}`, employee, offender, grievanceType, status, date }));

const CASE_NUMBERS = ["#593094", "#009493", "#493059", "#009456", "#109348", "#903487", "#880099", "#330090", "#790000", "#213241", "#111190", "#808944", "#833340", "#932311", "#904438"];
const CASE_INVESTIGATORS = ["Peter Adesida", "Folarin Olugbade", "Peter Adesida", "Benajmin Adekunle", "Folarin Olugbade", "James Oludapo", "Folarin Olugbade", "Wale Folorunsho", "Benjamin Adekunle", "Peter Adesida", "Benjamin Adekunle", "Frank Lolade", "Peter Adesida", "Folarin Olugbade", "Benjamin Adekunle"];
const ASSIGNED = new Set([0, 3, 6, 9, 12]);
const CASES: Case[] = INCIDENT_ROWS.map(([employee, offender, grievanceType, , date], i) => ({
  id: CASE_NUMBERS[i].slice(1), number: CASE_NUMBERS[i], employee, offender, grievanceType, date, status: ASSIGNED.has(i) ? "Assigned" : "Unassigned", investigator: CASE_INVESTIGATORS[i], active: ASSIGNED.has(i),
  sample: ASSIGNED.has(i), followUps: ASSIGNED.has(i) ? drawnFollowUps() : [], interviews: ASSIGNED.has(i) ? drawnInterviews() : [], evidenceRequests: [], findings: [],
}));

const RECORD_ROWS: Array<[string, string, string, string]> = [
  ["Frank White", "Late Coming", "Suspension", "Training"], ["Dare Jone", "Absenteeism", "Work From Office", "Counselling"], ["Femi Oladele", "Fighting", "Suspension W/O Pay", "Counselling"],
  ["Kunbi Mateo", "Stealing", "Termination", "Termination"], ["Wunuola Dumebi", "Lack of cooperation", "Warning", "Training"], ["Ronke Bosola", "Bullying", "Suspension", "Counselling"],
  ["Lumba Treshole", "Harassments", "Suspension", "Counselling"], ["James Makerish", "Gossiping", "Warning", "Counselling"], ["Odun Oladetan", "Impersonation", "Termination", "Counselling"],
  ["Ligali Okunfe", "Defamation of Character", "Termination", "Termination"], ["Omi Osa", "Reduce Productivity", "Warning", "Training"], ["Rio Adekunmbi", "Delayed Submission", "Warning", "Training"],
  ["Rashford Moletu", "Poor Performance", "Compulsory Leave", "Training"], ["Danice Bernice", "Disturbance", "Warning", "Training"], ["Sefolosa Thambo", "Inefficiency", "Work From Home", "Training"],
];
const RECORDS: RecordRow[] = RECORD_ROWS.map(([employee, grievanceType, action, compliance], i) => ({ id: `rc${i + 1}`, employee, grievanceType, action, compliance, caseNumber: CASE_NUMBERS[i], date: INCIDENT_ROWS[i][4] }));

const QUERY_ROWS: Array<[string, QueryStatus]> = [
  ["Lateness", "Responded"], ["Refusal to attend meeting", "Acknowledged"], ["Obstructing Duty", "Escalated"], ["Unapproved Possession of item", "Resolved"], ["Lack of cooperation", "Pending"],
  ["Usage of abusive Vocabularies", "Acknowledged"], ["Molestation", "Escalated"], ["Accused of spreading rumors", "Resolved"], ["Making mockery of colleagues", "Pending"], ["Slandering team mates", "Responded"],
  ["Decline in work rate", "Resolved"], ["Overdue Tasks", "Acknowledged"], ["Poor remarks from team", "Responded"], ["Interference of work", "Escalated"], ["Disorganization of resources", "Pending"],
];
/** Query rows line up with the case rows (same person, grievance type and date), so an escalated query links to that case. */
const QUERIES: Query[] = QUERY_ROWS.map(([title, status], i) => ({ id: `qr${i + 1}`, offender: INCIDENT_ROWS[i][0], title, grievanceType: INCIDENT_ROWS[i][2], date: INCIDENT_ROWS[i][4], status, caseNumber: status === "Escalated" ? CASE_NUMBERS[i] : undefined }));

// ─── Formatting and ids ───────────────────────────────────────────────────────
/** Dates as drawn in the lists: 06/03/2023 (day/month/year). */
export const listDate = (d = new Date()) => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
export const isoToDrawn = (iso: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso; const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
let counter = 0;
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${(counter++).toString(36)}`;

// ─── Session store ────────────────────────────────────────────────────────────
export type DgState = { policies: Policy[]; grievanceTypes: GrievanceType[]; disciplinaryTypes: DisciplinaryType[]; penalties: Penalty[]; categories: Category[]; incidents: IncidentReport[]; cases: Case[]; records: RecordRow[]; queries: Query[] };
export const INITIAL: DgState = { policies: POLICIES, grievanceTypes: GRIEVANCE_TYPES, disciplinaryTypes: DISCIPLINARY_TYPES, penalties: PENALTIES, categories: CATEGORIES, incidents: INCIDENTS, cases: CASES, records: RECORDS, queries: QUERIES };
export const DG_STORAGE_KEY = "notchhr-disciplinary-v1";
const load = (): DgState => { try { const saved = sessionStorage.getItem(DG_STORAGE_KEY); return saved ? { ...INITIAL, ...JSON.parse(saved) } : INITIAL; } catch { return INITIAL; } };
let state = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const commit = (next: Partial<DgState>) => {
  state = { ...state, ...next };
  try { sessionStorage.setItem(DG_STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable: changes stay for this page only */ }
  listeners.forEach(listener => listener());
};
export const useDg = () => useSyncExternalStore(subscribe, () => state, () => state);
export const getDg = () => state;
export const findCase = (id: string) => state.cases.find(c => c.id === id.replace(/^#/, ""));

const patchCase = (id: string, patch: Partial<Case> | ((c: Case) => Partial<Case>)) =>
  commit({ cases: state.cases.map(c => (c.id === id ? { ...c, ...(typeof patch === "function" ? patch(c) : patch) } : c)) });
const newCaseNumber = () => { let n = ""; do { n = String(Math.floor(100000 + Math.random() * 900000)); } while (state.cases.some(c => c.id === n)); return n; };

type ListKey = "policies" | "grievanceTypes" | "disciplinaryTypes" | "penalties" | "categories";
export const dgActions = {
  /** Create adds to the top of the list; Edit (the same form) replaces the row. */
  save<K extends ListKey>(key: K, item: Omit<DgState[K][number], "id">, editId?: string) {
    const list = state[key] as Array<{ id: string }>;
    if (editId) commit({ [key]: list.map(r => (r.id === editId ? { ...r, ...item, id: editId } : r)) } as Partial<DgState>);
    else { const id = newId(key.slice(0, 2)); commit({ [key]: [{ ...item, id }, ...list] } as Partial<DgState>); return id; }
    return editId;
  },
  remove(key: ListKey, id: string) { commit({ [key]: (state[key] as Array<{ id: string }>).filter(r => r.id !== id) } as Partial<DgState>); },
  setIncident(id: string, patch: Partial<IncidentReport>) { commit({ incidents: state.incidents.map(r => (r.id === id ? { ...r, ...patch } : r)) }); },
  createCase(input: { caseType: string; reporter: string; offenders: string[]; investigator: string; grievanceType: string }) {
    const id = newCaseNumber();
    const c: Case = {
      id, number: `#${id}`, employee: input.reporter, offender: input.offenders.join(", "), offenders: input.offenders, grievanceType: input.grievanceType, date: listDate(),
      status: "Assigned", investigator: input.investigator, active: true, sample: false, caseType: input.caseType, created: true, followUps: [], interviews: [], evidenceRequests: [], findings: [],
    };
    commit({ cases: [c, ...state.cases] });
    return id;
  },
  assign(id: string, investigator: string) { patchCase(id, { status: "Assigned", investigator, active: true }); },
  setActive(id: string, active: boolean) { patchCase(id, { active }); },
  /** Push To Employee Record: the case is marked pushed and listed in Compliance & Records (once). */
  push(id: string) {
    const c = findCase(id); if (!c) return;
    patchCase(id, { pushed: true });
    if (!state.records.some(r => r.caseNumber === c.number)) {
      const action = c.decision?.penalty ?? c.decision?.otherPenalty ?? "N/A";
      commit({ records: [{ id: newId("rc"), employee: c.employee, grievanceType: c.grievanceType, action, compliance: c.decision?.recommendation ?? "N/A", caseNumber: c.number, date: listDate() }, ...state.records] });
    }
  },
  addFollowUp(id: string, f: { question: string; description: string; employee: string }) {
    patchCase(id, c => ({ followUps: [...c.followUps, { id: newId("fu"), title: `Follow Up ${c.followUps.length + 1}`, by: "HR", question: f.question, description: f.description, employee: f.employee }] }));
  },
  addInterview(id: string, iv: Omit<Interview, "id">) { patchCase(id, c => ({ interviews: [...c.interviews, { ...iv, id: newId("iv") }] })); },
  addEvidenceRequest(id: string, recipient: string, message: string) { patchCase(id, c => ({ evidenceRequests: [...c.evidenceRequests, { id: newId("ev"), recipient, message }] })); },
  decide(id: string, decision: Decision) { patchCase(id, { decision }); },
  addFinding(id: string, text: string) { patchCase(id, c => ({ findings: [...c.findings, text] })); },
  issueQuery(q: { offender: string; title: string; description: string; grievanceTypes: string[]; deadline: string; time: string }) {
    const id = newId("qr");
    commit({ queries: [{ id, offender: q.offender, title: q.title, grievanceType: q.grievanceTypes.join(", "), grievanceTypes: q.grievanceTypes, description: q.description, deadline: q.deadline, time: q.time, date: listDate(), status: "Pending" }, ...state.queries] });
    return id;
  },
  setQuery(id: string, patch: Partial<Query>) { commit({ queries: state.queries.map(q => (q.id === id ? { ...q, ...patch } : q)) }); },
  /** Create Case From Query: a new unassigned case for the queried employee; the query becomes Escalated (as drawn). */
  caseFromQuery(queryId: string) {
    const q = state.queries.find(x => x.id === queryId); if (!q) return null;
    const id = newCaseNumber();
    const c: Case = { id, number: `#${id}`, employee: q.offender, offender: "N/A", grievanceType: q.grievanceType, date: listDate(), status: "Unassigned", investigator: "None", active: false, sample: false, created: true, fromQuery: q.title, followUps: [], interviews: [], evidenceRequests: [], findings: [] };
    commit({ cases: [c, ...state.cases], queries: state.queries.map(x => (x.id === queryId ? { ...x, status: "Escalated", caseNumber: c.number } : x)) });
    return id;
  },
  reset() { commit(INITIAL); },
};
