// Learning & Development sample data, taken from the Figma design (file section 164:69730, branded MyXalary, 2023).
// Records are session-only demo data: they are not the employee records of the Admin Workspace.
//
// Where the design contradicts itself the values below follow the tables, and the difference is listed in the
// module report (for example Training Details, drawn for an offline training, against the first table row, which is
// online). Chart values that are drawn but not written are read from the drawing and are approximate.
import { useSyncExternalStore } from "react";
import { newId } from "../volunteering/volunteeringData";

export type TrainingType = "Online" | "Offline" | "LMS";
export type TrainingStatus = "Completed" | "On-hold" | "Ongoing";
export type TrainingDetails = {
  location: string; startDate: string; endDate: string; startTime: string; endTime: string;
  invitees: string[]; costPerEmployee: number | null; totalCost: number | null; category?: string;
};
export type Training = {
  id: string; name: string; course: string; facilitator: string; type: TrainingType | null; status: TrainingStatus | null;
  cost: number | null; invitedCount: number | null; attendance: number | null; rating: number | null;
  extraCourses?: Array<{ title: string; facilitator: string }>; details?: TrainingDetails; created?: boolean;
};
export type Course = { id: string; title: string; category: "Online" | "Offline" | "LMS"; skills: Array<{ skill: string; rating: number | null }>; cost: number | null; facilitator: string; learningPath: string; rating: number | null; created?: boolean };
export type Budget = { id: string; name: string; department: string; allocation: number; expenditure: number | null; startDate: string; endDate: string; created?: boolean };
export type RequestStatus = "Pending" | "Approved" | "Rejected";
export type TrainingRequest = { id: string; employee: string; course: string; requestDate: string; startDate: string; status: RequestStatus };
export type FeedbackRequest = { trainingId: string; questions: string[]; note: string; certificate: boolean; createdAt: string };

// ─── Options drawn in the Figma dropdowns ─────────────────────────────────────
export const TRAINING_TYPES: TrainingType[] = ["Online", "Offline", "LMS"];
export const COURSE_TYPES = ["Offline", "Online"] as const; // Create Course "Select Course Type" offers these two only.
export const BUDGET_DEPARTMENTS = ["Networking", "Sales", "Marketing", "Administrative"];
export const FILTER_DEPARTMENTS = ["All", "Marketing", "Sales", "Networking"];
export const YEARS = ["2019", "2020", "2021", "2022", "2023"];
export const DATA_YEAR = "2023";
export const INVITEE_OPTIONS = ["James Olu", "Akin Wale", "Remi Oyo", "Doyin Ola", "Shade Tola", "Peace Osun", "Kehinde Tolu", "Francis Sherry", "Kayode Owode", "Seun Oladipupo", "Dare Olawale", "Dapo Momodu", "Oluwadamilola Adejare", "Femi Indaboski", "Jeremiah Demodala"];
export const FEEDBACK_QUESTIONS = [
  "Did you attend the training?",
  "Please rate training content",
  "What did you enjoy most about the training?",
  "Please list 2-3 key learnings from today's curriculum, and how you anticipate applying them to your work in the future.",
  "Was there any subject matter that you found confusing? If so, please provide specific examples.",
  "What is the most valuable thing you learned today (knowledge or skills)?",
  "Please rate your trainer.",
  "Please rate the overall training.",
  "Any additional comments you wish to share?",
];
/** Questions answered with stars in the drawn submission. */
export const RATING_QUESTIONS = new Set(["Please rate training content", "Please rate your trainer.", "Please rate the overall training."]);

// ─── Trainings (All Trainings, Feedback and Overview tables share the same 15 rows) ──
const T = (name: string, course: string, facilitator: string, type: TrainingType, status: TrainingStatus, cost: number, invited: number, attendance: number): Training =>
  ({ id: "", name, course, facilitator, type, status, cost, invitedCount: invited, attendance, rating: 4 });
const TRAININGS: Training[] = [
  T("Business Solutions", "Business Solutions for multinationals", "Salesforce", "Online", "Completed", 23000, 16, 12),
  T("Managing Businesses", "Organizing Meetings", "Frank James", "Offline", "On-hold", 12000, 5, 5),
  T("B2B Business Strategies", "Comparative Analysis", "Salesforce", "Offline", "Ongoing", 46000, 6, 6),
  T("Communication in Teams", "Generating Reports", "Derick White", "Online", "Completed", 11000, 7, 6),
  T("Fullstack Development", "Node JS Cheatsheet", "Lebron James", "LMS", "On-hold", 19000, 71, 65),
  T("Art Direction", "Color Science", "Damian Lillard", "LMS", "Ongoing", 35000, 7, 7),
  T("Sales Tips for Businesses", "Hitting Targets", "Jason Tatum", "Offline", "Completed", 23500, 90, 88),
  T("Executive Management", "Managing Startups", "Jamal Murray", "Offline", "On-hold", 26095, 5, 4),
  T("Administrative Domains", "Understanding Roles", "Nikola Jokic", "Online", "Ongoing", 32490, 9, 9),
  T("Security in Networking", "Securing LAN Networks", "CJ McCollum", "Online", "Completed", 23000, 35, 34),
  T("Network Specialization", "Azure For Seniors", "Derrick Jones", "Offline", "On-hold", 23000, 7, 7),
  T("Mobile App Development", "React Native For Pros", "Marcus Smart", "LMS", "Ongoing", 12000, 7, 7),
  T("Digital Marketing Tools", "Studying Analytics", "Jerami Grant", "LMS", "Completed", 11000, 12, 11),
  T("QA/QC Studies For Seniors", "Ensuring Compliances", "Yusuf Nurkic", "Online", "On-hold", 46000, 24, 23),
  T("Analytical Marketing", "Selling Tech Products", "Kyrie Irving", "LMS", "Ongoing", 32490, 23, 19),
].map((t, i) => ({ ...t, id: `t${i + 1}` }));
// Training Details as drawn: the date, time, invitees and costs belong to the first training. The drawing's type
// (Offline) and address are not used because the table shows this training as Online.
TRAININGS[0].details = {
  location: "", startDate: "2023-02-26", endDate: "2023-02-26", startTime: "09:00", endTime: "11:00",
  invitees: ["James Olu", "Akin Wale", "Remi Oyo", "Doyin Ola", "Shade Tola", "Peace Osun", "Francis Sherry", "Kayode Owode", "Seun Oladipupo"], costPerEmployee: 24509, totalCost: 43524509,
};

// ─── Courses (Courses page and the Feedback page's Courses tab) ───────────────
const K = (title: string, category: Course["category"], skills: string[], cost: number, facilitator: string, learningPath: string): Course =>
  ({ id: "", title, category, skills: skills.map(skill => ({ skill, rating: null })), cost, facilitator, learningPath, rating: 4 });
const COURSES: Course[] = [
  K("Business Solutions For Multinationals", "Offline", ["Sales", "Business", "Selling", "Procurement"], 23000, "Salesforce", "Business Development Executive"),
  K("Managing Businesses", "Offline", ["Sales"], 12000, "Accenture", "Business Development Executive"),
  K("B2B Business Strategies", "Offline", ["Sales"], 46000, "PWC", "Business Development Executive"),
  K("Financing Startups", "Offline", ["Financing"], 11000, "PWC", "Financial Advisor"),
  K("Fullstack Development", "Offline", ["Fullstack"], 19000, "LMS", "Fullstack Developer"),
  K("Art Direction", "Online", ["Design"], 35000, "LMS", "Product Designer"),
  K("Sales Tips for Businesses", "Online", ["Sales"], 23500, "Sales", "Business Development Executive"),
  K("Executive Management", "LMS", ["Management"], 26095, "JKK Michaels", "Chief Operating Officer"),
  K("Administrative Domains", "Online", ["Administrative"], 32490, "Jeff Frank", "Administrative Manager"),
  K("Security in Networking", "LMS", ["Networking"], 23000, "Cisco", "Network Specialist"),
  K("Network Specialization", "LMS", ["Networking"], 23000, "Dare Tolu", "Network Specialist"),
  K("Building Rapid Mobile Apps", "LMS", ["Mobile App Development"], 12000, "LMS", "Mobile App Developer"),
  K("Digital Marketing Tools", "Online", ["Digital Marketing"], 11000, "LMS", "Digital Marketer"),
  K("QA/QC Studies For Seniors", "Online", ["Software Testing"], 46000, "Tunde Lawal", "QA/QC Expert"),
  K("Analytical Marketing", "LMS", ["Digital Marketing"], 32490, "Salesforce", "Digital Marketer"),
].map((c, i) => ({ ...c, id: `c${i + 1}` }));
// Preview Course's "Skills Gained and Rating" for the first course.
COURSES[0].skills = [{ skill: "Sales", rating: 7 }, { skill: "Business", rating: 5 }, { skill: "Selling", rating: 5 }, { skill: "Procurement", rating: 7 }];

// ─── Budgets ──────────────────────────────────────────────────────────────────
const B = (name: string, department: string, allocation: number, expenditure: number, startDate: string, endDate: string): Budget => ({ id: "", name, department, allocation, expenditure, startDate, endDate });
const BUDGETS: Budget[] = [
  B("Business Solutions", "Sales", 73000, 23000, "2023-01-19", "2023-04-12"),
  B("Managing Businesses", "Administrative", 52000, 12000, "2023-01-19", "2023-04-12"),
  B("B2B Business Strategies", "Logistics", 116000, 46000, "2023-01-19", "2023-04-12"),
  B("Communication in Teams", "Network", 181000, 11000, "2023-01-19", "2023-04-12"),
  B("Fullstack Development", "Technical", 197600, 19000, "2023-01-19", "2023-04-12"),
  B("Art Direction", "Design", 535000, 35000, "2023-02-05", "2023-06-05"),
  B("Sales Tips for Businesses", "Sales", 923500, 23500, "2023-02-05", "2023-06-05"),
  B("Executive Management", "Administrative", 267095, 26095, "2023-02-05", "2023-06-05"),
  B("Administrative Domains", "Administrative", 324990, 32490, "2023-02-05", "2023-06-05"),
  B("Security in Networking", "Networking", 238000, 23000, "2023-02-05", "2023-06-05"),
  B("Network Specialization", "Networking", 23990, 23000, "2023-02-12", "2023-06-12"),
  B("Mobile App Development", "Technical", 128700, 12000, "2023-02-12", "2023-06-12"),
  B("Digital Marketing Tools", "Marketing", 188000, 11000, "2023-02-12", "2023-06-12"),
  B("QA/QC Studies For Seniors", "Technical", 496000, 46000, "2023-02-12", "2023-06-12"),
  B("Analytical Marketing", "Marketing", 329490, 32490, "2023-02-12", "2023-06-12"),
].map((b, i) => ({ ...b, id: `b${i + 1}` }));

// ─── Requests (row 14's "29/02/2023" is not a real date, so it is shown as not known) ──
const R = (employee: string, course: string, date: string): TrainingRequest => ({ id: "", employee, course, requestDate: date, startDate: date, status: "Pending" });
const REQUESTS: TrainingRequest[] = [
  R("Frank White", "Business Analysis", "2023-03-06"), R("Dare Jone", "Managing Businesses", "2023-03-03"), R("Femi Oladele", "B2B Business Strategies", "2023-03-01"),
  R("Kunbi Mateo", "Financing Startups", "2023-02-27"), R("Wunuola Dumebi", "Fullstack Development", "2023-02-25"), R("James Obeke", "Art Direction", "2023-02-23"),
  R("Lumba Treshole", "Sales Tips for Businesses", "2023-02-21"), R("James Makerish", "Executive Management", "2023-02-19"), R("Odun Oladetan", "Administrative Domains", "2023-02-19"),
  R("Ligali Okunfe", "Security in Networking", "2023-02-19"), R("Omi Osa", "Network Specialization", "2023-02-17"), R("Rio Adekunmbi", "Building Rapid Mobile Apps", "2023-02-06"),
  R("Rashford Moletu", "Digital Marketing Tools", "2023-02-03"), R("Danice Bernice", "QA/QC Studies For Seniors", ""), R("Sefolosa Thambo", "Analytical Marketing", "2023-02-18"),
].map((r, i) => ({ ...r, id: `r${i + 1}` }));

// ─── Page metrics (2023, whole company) ───────────────────────────────────────
export type Metric = { label: string; value: string };
export const OVERVIEW_METRICS: Metric[] = [
  { label: "Total Invited", value: "770" }, { label: "Total Trained", value: "758" }, { label: "Trained to Invited", value: "95%" },
  { label: "Total Active", value: "43" }, { label: "Specially Trained", value: "325" }, { label: "Coverage", value: "38%" },
  { label: "Invited YTD", value: "770" }, { label: "Trained YTD", value: "758" }, { label: "Specially Trained YTD", value: "700" },
  { label: "Total Training Hours", value: "43,049" }, { label: "Total Courses", value: "325" }, { label: "Expenditure", value: "₦1,126,090" },
];
export const TRAINING_METRICS: Metric[] = [{ label: "Total Trainings", value: "640" }, { label: "Total Offline", value: "35" }, { label: "Total Online", value: "95" }, { label: "Total Courses", value: "120" }, { label: "Expenditure", value: "₦9,540,540" }];
export const REQUEST_METRICS: Metric[] = [{ label: "Total Requested", value: "1028" }, { label: "Total Approved", value: "428" }, { label: "Total Rejected", value: "120" }, { label: "Total Pending", value: "480" }];
export const FEEDBACK_METRICS: Metric[] = [{ label: "Total Requested", value: "640" }, { label: "Total Submitted", value: "640" }, { label: "Total Pending", value: "₦240,540" }];
export const COURSE_METRICS: Metric[] = [{ label: "Total Courses", value: "1028" }, { label: "Total Online", value: "428" }, { label: "Total Offline", value: "120" }, { label: "Total LMS", value: "480" }];
export const BUDGET_METRICS: Metric[] = [{ label: "Budget", value: "₦75,903,595.00" }, { label: "Departments", value: "128" }, { label: "Expenditure", value: "12" }];
const TOP3 = ["Business Solutions", "Digital Marketing For Pros", "Customer Relations Tips"];
export const TOP_LISTS = {
  trainings: [{ title: "3 Most Recommended Programs", items: TOP3 }],
  requests: [{ title: "3 Most Requested Courses", items: TOP3 }],
  courses: [{ title: "3 Most Recommended Courses", items: TOP3 }],
  feedback: [{ title: "3 Best Feedback Courses", items: ["Business Acquisitions", "Digital Marketing For Pros", "Customer Relations Tips"] }, { title: "3 Worst Feedback Courses", items: ["Analytics For Businesses", "Supply & Demand Studies", "Contracting in Business"] }],
  budget: [{ title: "3 Most Expensive Courses", items: TOP3 }, { title: "3 Most Expensive Trainings", items: TOP3 }],
};

/** Overview "Recent Activities": monthly Total Trainings & Courses, read from the drawn points (approximate). */
export const MONTHLY_ACTIVITY = [205, 150, 210, 405, 245, 375, 345, 545, 410, 405, 295, 405];
/** The hover card drawn for the chart. Figma shows the same figures for every month. */
export const ACTIVITY_TOOLTIP: Metric[] = [{ label: "Total Trainings", value: "136" }, { label: "Total Courses", value: "83" }, { label: "Total Invitations", value: "230" }, { label: "Total Absent", value: "65" }, { label: "Expenditure", value: "₦5,450,950.00" }];

/** "Filter Training by": invited and trained per group, as drawn. Branch has two groups where trained exceeds invited. */
export type GroupBy = "Department" | "Cadre" | "Branch";
export const GROUP_BARS: Record<GroupBy, Array<{ label: string; invited: number; trained: number }>> = {
  Department: [{ label: "Finance", invited: 184, trained: 133 }, { label: "Marketing", invited: 45, trained: 28 }, { label: "Sales", invited: 184, trained: 133 }, { label: "Admin", invited: 181, trained: 132 }, { label: "Network", invited: 181, trained: 132 }],
  Cadre: [{ label: "Executives", invited: 184, trained: 133 }, { label: "HOD’s", invited: 45, trained: 28 }, { label: "Managers", invited: 184, trained: 133 }, { label: "Supervisors", invited: 181, trained: 132 }, { label: "Employees", invited: 181, trained: 132 }],
  Branch: [{ label: "Ikeja", invited: 150, trained: 230 }, { label: "Abuja", invited: 184, trained: 133 }, { label: "Ikoyi", invited: 58, trained: 12 }, { label: "Enugu", invited: 149, trained: 111 }, { label: "Warri", invited: 181, trained: 227 }],
};
export const PROGRAMS = [
  { name: "Facing competition in the industry", invited: 17, trained: 13, unique: 4, cost: 23000 },
  { name: "Advanced business solutions", invited: 23, trained: 23, unique: 6, cost: 23000 },
  { name: "Execute and administer", invited: 16, trained: 16, unique: 6, cost: 23000 },
  { name: "Leadership in the 21st century", invited: 33, trained: 33, unique: 3, cost: 23000 },
  { name: "Foreign policy in sales", invited: 12, trained: 12, unique: 12, cost: 23000 },
  { name: "Understanding KPIs", invited: 9, trained: 9, unique: 4, cost: 23000 },
  { name: "Marketing in the Tech Space", invited: 18, trained: 16, unique: 2, cost: 23000 },
];

/** Trainings page calendar (February 2023). Day marks and hover cards as drawn; only the 18th has its trainings listed. */
export const CALENDAR_MONTH = { year: 2023, month: 1 }; // February
export const CALENDAR_DAYS: Record<number, { marked: number; trainings: number; invited: number }> = {
  4: { marked: 3, trainings: 3, invited: 83 }, 10: { marked: 4, trainings: 4, invited: 30 }, 18: { marked: 5, trainings: 5, invited: 92 },
  22: { marked: 3, trainings: 3, invited: 42 }, 26: { marked: 2, trainings: 3, invited: 83 },
};
export const DAY_18_TRAININGS = [
  { name: "Customer Retention", course: "Customer Retention", invited: 12, time: "09:15 am", cost: 24509 },
  { name: "Sales Training For Feb", course: "Linear Sales Models", invited: 8, time: "12:30 am", cost: 12707 },
  { name: "Data Studies", course: "Business Data Analysis", invited: 7, time: "2:00 pm", cost: 91800 },
  { name: "Competitive Analysis", course: "Understanding Your Markets", invited: 3, time: "2:38 pm", cost: 175585 },
  { name: "Business Models", course: "Business Economic Models", invited: 1, time: "3:15 pm", cost: 94353 },
];

/** Budget page. Expenditure bars are drawn on an uneven scale without values, so heights are kept as drawn. */
export const EXPENDITURE_TICKS = ["10K", "50K", "100K", "200K", "500K", "1M", "2M", "5M"];
export const EXPENDITURE_BARS = [{ label: "Offline", level: 3.9 }, { label: "Online", level: 7.2 }, { label: "LMS", level: 4.6 }];
export const RECENT_EXPENDITURE = [
  { name: "Customer Retention", course: "Keeping Customers", trained: 24, cost: 294509 },
  { name: "Linear Business Models", course: "Understanding Models", trained: 32, cost: 1270097 },
  { name: "Business Data Analysis", course: "Reading Analytics", trained: 21, cost: 918000 },
  { name: "Competitive Analysis", course: "Recognizing Opportunities", trained: 89, cost: 1755585 },
];

// ─── Feedback content drawn for the first training and the first course ──────
export const REVIEWS = [
  { name: "Kemi Balarabe", stars: 3, comment: "The facilitator was well experienced." },
  { name: "Aisha Nnamdi", stars: 3, comment: "Just the right course at the right time." },
  { name: "Ola Babafemi", stars: 3, comment: "The facilitator was well experienced." },
  { name: "Chinenye Oladipupo", stars: 3, comment: "The facilitator was well experienced." },
];
export const COURSE_REVIEWS = [
  { name: "Kemi Balarabe", stars: 3, comment: "Straight to the point" },
  { name: "Aisha Nnamdi", stars: 3, comment: "Just the right course at the right time." },
  { name: "Ola Babafemi", stars: 3, comment: "Eye opening solutions" },
  { name: "Chinenye Oladipupo", stars: 3, comment: "The facilitator was well experienced." },
  { name: "Ikechukwu Bello", stars: 3, comment: "The facilitator was well experienced." },
];
export const SUBMITTERS = ["James Olu", "Akin Wale", "Remi Oyo", "Shade Tola"];
export const SUBMISSION: Record<string, string | number> = {
  "Did you attend the training?": "Yes",
  "Please rate training content": 3,
  "What did you enjoy most about the training?": "The delivery mode and expertise of the facilitator.",
  "Please list 2-3 key learnings from today's curriculum, and how you anticipate applying them to your work in the future.": "1. Creating a pitch: It will speak for me with ease.\n2. Hosting Webinars: It will help me reach out to customers.\n3. Speaking at Presentations: It will help me sell quickly.",
  "Was there any subject matter that you found confusing? If so, please provide specific examples.": "Yes, The role of artificial intelligence in decision making for big corporations.",
  "What is the most valuable thing you learned today (knowledge or skills)?": "I learnt how to create professional pitches and follow-up on clients.",
  "Please rate your trainer.": 3,
  "Please rate the overall training.": 3,
  "Any additional comments you wish to share?": "Is there a way to get mentorship from the facilitator?",
};
export const hasDrawnFeedback = (id: string) => id === "t1";
export const hasDrawnReviews = (id: string) => id === "c1";

// ─── Formatting ───────────────────────────────────────────────────────────────
export const naira = (value: number | null | undefined) => (value === null || value === undefined || Number.isNaN(value) ? "N/A" : `₦${value.toLocaleString("en-NG")}`);
export const ldDate = (iso: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "N/A"; const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
export const ldTime = (hhmm: string) => { if (!/^\d{2}:\d{2}$/.test(hhmm)) return "N/A"; const [h, m] = hhmm.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };

// ─── Session store ────────────────────────────────────────────────────────────
type LdState = { trainings: Training[]; courses: Course[]; budgets: Budget[]; requests: TrainingRequest[]; feedbackRequests: FeedbackRequest[]; customQuestions: string[] };
const STORAGE_KEY = "notchhr-ld-v1";
const INITIAL: LdState = { trainings: TRAININGS, courses: COURSES, budgets: BUDGETS, requests: REQUESTS, feedbackRequests: [], customQuestions: [] };
const load = (): LdState => { try { const saved = sessionStorage.getItem(STORAGE_KEY); return saved ? { ...INITIAL, ...JSON.parse(saved) } : INITIAL; } catch { return INITIAL; } };
let state = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const commit = (next: Partial<LdState>) => {
  state = { ...state, ...next };
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable: records stay for this page only */ }
  listeners.forEach(listener => listener());
};
export const useLd = () => useSyncExternalStore(subscribe, () => state, () => state);
export const getLd = () => state;

export type TrainingDraft = {
  id?: string; name: string; type: TrainingType | ""; location: string; category: string;
  courses: Array<{ title: string; facilitator: string }>; startDate: string; endDate: string; startTime: string; endTime: string;
  invitees: string[]; costPerEmployee: string; totalCost: string;
};
export const emptyTrainingDraft = (): TrainingDraft => ({ name: "", type: "", location: "", category: "", courses: [{ title: "", facilitator: "" }], startDate: "", endDate: "", startTime: "", endTime: "", invitees: [], costPerEmployee: "", totalCost: "" });
export const draftFromTraining = (t: Training): TrainingDraft => ({
  id: t.id, name: t.name, type: t.type ?? "", location: t.details?.location ?? "", category: t.details?.category ?? "",
  courses: [{ title: t.course, facilitator: t.facilitator }, ...(t.extraCourses ?? [])],
  startDate: t.details?.startDate ?? "", endDate: t.details?.endDate ?? "", startTime: t.details?.startTime ?? "", endTime: t.details?.endTime ?? "",
  invitees: t.details?.invitees ?? [], costPerEmployee: t.details?.costPerEmployee?.toString() ?? "", totalCost: t.details?.totalCost?.toString() ?? "",
});
const amount = (text: string) => { const n = Number(text.replace(/[^\d.]/g, "")); return text.trim() && !Number.isNaN(n) ? n : null; };
/** Fields Save and Preview needs before a training can be previewed. */
export function trainingErrors(d: TrainingDraft) {
  const errors: Record<string, string> = {};
  if (!d.name.trim()) errors.name = "Training Name is required.";
  if (!d.type) errors.type = "Training Type is required.";
  if (!d.courses[0]?.title.trim()) errors.course = "Course Title is required.";
  if (!d.startDate) errors.startDate = "Start Date is required.";
  if (!d.endDate) errors.endDate = "End Date is required.";
  if (d.startDate && d.endDate && d.endDate < d.startDate) errors.endDate = "End Date cannot be before Start Date.";
  return errors;
}
export type CourseDraft = { id?: string; category: string; title: string; skills: Array<{ skill: string; rating: string }> };
export const emptyCourseDraft = (): CourseDraft => ({ category: "", title: "", skills: [{ skill: "", rating: "" }] });
export function courseErrors(d: CourseDraft) {
  const errors: Record<string, string> = {};
  if (!d.category) errors.category = "Course Category is required.";
  if (!d.title.trim()) errors.title = "Course Title is required.";
  d.skills.forEach((s, i) => { const r = Number(s.rating); if (s.rating && (!Number.isInteger(r) || r < 1 || r > 10)) errors[`rating${i}`] = "Rating must be a whole number from 1 to 10."; });
  return errors;
}
export type BudgetDraft = { id?: string; name: string; department: string; amount: string; startDate: string; endDate: string };
export const emptyBudgetDraft = (): BudgetDraft => ({ name: "", department: "", amount: "", startDate: "", endDate: "" });
export function budgetErrors(d: BudgetDraft) {
  const errors: Record<string, string> = {};
  if (!d.name.trim()) errors.name = "Budget Name is required.";
  if (!d.department) errors.department = "Department is required.";
  if (amount(d.amount) === null) errors.amount = "Amount To Allocate is required.";
  if (!d.startDate) errors.startDate = "Start Date is required.";
  if (!d.endDate) errors.endDate = "End Date is required.";
  if (d.startDate && d.endDate && d.endDate < d.startDate) errors.endDate = "End Date cannot be before Start Date.";
  return errors;
}

export const ldActions = {
  saveTraining(d: TrainingDraft): Training {
    const [first, ...extra] = d.courses.filter(c => c.title.trim() || c.facilitator.trim());
    const existing = d.id ? state.trainings.find(t => t.id === d.id) : undefined;
    const training: Training = {
      ...(existing ?? { status: null, attendance: null, rating: null, created: true }),
      id: existing?.id ?? newId("ld-t"), name: d.name.trim(), course: first?.title.trim() ?? "", facilitator: first?.facilitator.trim() ?? "",
      type: d.type || null, cost: amount(d.costPerEmployee) ?? existing?.cost ?? null, invitedCount: d.invitees.length,
      extraCourses: extra.map(c => ({ title: c.title.trim(), facilitator: c.facilitator.trim() })),
      details: { location: d.type === "LMS" ? "" : d.location.trim(), category: d.type === "LMS" ? d.category : undefined, startDate: d.startDate, endDate: d.endDate, startTime: d.startTime, endTime: d.endTime, invitees: d.invitees, costPerEmployee: amount(d.costPerEmployee), totalCost: amount(d.totalCost) },
    } as Training;
    commit({ trainings: existing ? state.trainings.map(t => (t.id === training.id ? training : t)) : [training, ...state.trainings] });
    return training;
  },
  saveCourse(d: CourseDraft): Course {
    const existing = d.id ? state.courses.find(c => c.id === d.id) : undefined;
    const course: Course = {
      ...(existing ?? { cost: null, facilitator: "", learningPath: "", rating: null, created: true }),
      id: existing?.id ?? newId("ld-c"), title: d.title.trim(), category: d.category as Course["category"],
      skills: d.skills.filter(s => s.skill.trim()).map(s => ({ skill: s.skill.trim(), rating: s.rating ? Number(s.rating) : null })),
    } as Course;
    commit({ courses: existing ? state.courses.map(c => (c.id === course.id ? course : c)) : [course, ...state.courses] });
    return course;
  },
  saveBudget(d: BudgetDraft): Budget {
    const existing = d.id ? state.budgets.find(b => b.id === d.id) : undefined;
    const budget: Budget = { ...(existing ?? { expenditure: null, created: true }), id: existing?.id ?? newId("ld-b"), name: d.name.trim(), department: d.department, allocation: amount(d.amount) ?? 0, startDate: d.startDate, endDate: d.endDate } as Budget;
    commit({ budgets: existing ? state.budgets.map(b => (b.id === budget.id ? budget : b)) : [budget, ...state.budgets] });
    return budget;
  },
  decideRequest(id: string, status: RequestStatus) { commit({ requests: state.requests.map(r => (r.id === id ? { ...r, status } : r)) }); },
  createFeedbackRequest(request: Omit<FeedbackRequest, "createdAt">) { commit({ feedbackRequests: [{ ...request, createdAt: new Date().toISOString() }, ...state.feedbackRequests.filter(f => f.trainingId !== request.trainingId)] }); },
  addCustomQuestion(question: string) { if (!state.customQuestions.includes(question)) commit({ customQuestions: [...state.customQuestions, question] }); },
};
export const budgetDraftFrom = (b: Budget): BudgetDraft => ({ id: b.id, name: b.name, department: BUDGET_DEPARTMENTS.includes(b.department) ? b.department : "", amount: String(b.allocation), startDate: b.startDate, endDate: b.endDate });
export const courseDraftFrom = (c: Course): CourseDraft => ({ id: c.id, category: COURSE_TYPES.includes(c.category as never) ? c.category : "", title: c.title, skills: c.skills.length ? c.skills.map(s => ({ skill: s.skill, rating: s.rating?.toString() ?? "" })) : [{ skill: "", rating: "" }] });
