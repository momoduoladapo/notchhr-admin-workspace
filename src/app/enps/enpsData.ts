// eNPS module data (existing experience at /enps). There is no eNPS backend in this application, so this is the Figma
// sample dataset (file section 158:20647), kept in this browser session: 15 surveys and 128 employees. It is separate
// from the Admin Workspace employee records and is not meant to reconcile with them. The eNPS Concept reads the same.
// Corrections to figures Figma draws that cannot be right:
//  - score: 4,592 becomes 60 (65% promoters − 5% detractors, the formula Figma explains); 106.24 responders becomes 106;
//  - Total Surveys 128 and 63 become the 15 surveys drawn; Responded and Pending count those same surveys;
//  - two surveys show 25 answered + 110 pending out of 128 employees: pending becomes 103;
//  - one survey is dated 29/02/2023, which does not exist: its date is left out.
// Created surveys, insights and templates are added to it for the session only.
import { useSyncExternalStore } from "react";
import { TODAY } from "../workforce";
import { newId } from "../volunteering/volunteeringData";

export const TOTAL_EMPLOYEES = 128;
export const RESPONDERS = 106;
export const DISTRIBUTION = [
  { key: "promoters", label: "Promoters", percent: 65, color: "#009a44", ink: "#ffffff" },
  { key: "passives", label: "Passives", percent: 30, color: "#ffc400", ink: "#1e192e" },
  { key: "detractors", label: "Detractors", percent: 5, color: "#e30613", ink: "#ffffff" },
] as const;
export const ENPS_SCORE = DISTRIBUTION[0].percent - DISTRIBUTION[2].percent;
export const RESPONSE_RATE = Math.round((RESPONDERS / TOTAL_EMPLOYEES) * 100);

// ─── Questions ────────────────────────────────────────────────────────────────
export const MEASURING_TYPES = ["Likert Scale", "Numerical Scale", "Checkbox", "Radio Button", "Input Box"] as const;
export type MeasuringType = (typeof MEASURING_TYPES)[number];
export type Question = {
  id: string; text: string; required: boolean; type: MeasuringType | null;
  options: string[]; from: number; to: number; fromLabel: string; toLabel: string; label: string;
  related?: Question;
  /** A question asked only when the score given is between `from` and `to`. */
  followUps?: Array<{ from: number; to: number; text: string; options: string[] }>;
};
export const newQuestion = (): Question => ({ id: newId("enq"), text: "", required: false, type: null, options: ["", "", ""], from: 0, to: 10, fromLabel: "", toLabel: "", label: "" });
const hasOptions = (type: MeasuringType | null) => type === "Likert Scale" || type === "Checkbox" || type === "Radio Button";
/** Complete when it has wording, a measuring type and, where the type needs them, at least two named options. */
export const questionComplete = (q: Question): boolean => Boolean(q.text.trim() && q.type && (!hasOptions(q.type) || q.options.filter(o => o.trim()).length >= 2) && (!q.related || questionComplete(q.related)));
export const tidyQuestion = (q: Question): Question => ({ ...q, text: q.text.trim(), options: hasOptions(q.type) ? q.options.map(o => o.trim()).filter(Boolean) : [], related: q.related && tidyQuestion(q.related) });
export const OTHERS = "Others (Please Specify)";

const SATISFACTION = ["Very Dissatisfied", "Dissatisfied", "Neutral", "Satisfied", "Very Satisfied"];
const IMPROVE = ["Lack of growth opportunities", "Low salary/benefits", "High workload", "Poor work-life balance", "Unhealthy workplace culture", OTHERS];
const question = (id: string, text: string, type: MeasuringType, extra: Partial<Question> = {}): Question => ({ ...newQuestion(), id, text, type, options: [], ...extra });
const COMPANY_QUESTIONS: Question[] = [
  question("recommend", "On a scale from 0-10, how likely are you to recommend our company as a great place to work to a friend or colleague?", "Numerical Scale", {
    required: true,
    followUps: [
      { from: 0, to: 6, text: "How can the company improve? Please specify any areas where we need to make changes?", options: IMPROVE },
      { from: 7, to: 8, text: "What could we do to improve your experience at the company?", options: IMPROVE },
      { from: 9, to: 10, text: "What do you like most about working here? What should we continue doing?", options: ["Career development opportunities", "Competitive salary/benefits", "Positive workplace culture", "Work-life balance", "Effective communication from leadership", OTHERS] },
    ],
  }),
  question("balance", "How satisfied are you with your work-life balance?", "Likert Scale", { options: SATISFACTION }),
  question("leadership", "How would you rate the communication from leadership about important issues", "Likert Scale", { options: SATISFACTION }),
];

// ─── Surveys ──────────────────────────────────────────────────────────────────
export const RESPONDENT_KINDS = ["Branch", "Department", "Job Role", "Cadre"] as const;
export type RespondentKind = (typeof RESPONDENT_KINDS)[number];
export type Respondents = { kind: RespondentKind; value: string };
export type Survey = {
  id: string; title: string; date: string | null; responses: number; pending: number | null;
  questions: Question[]; respondents: Respondents | null; anonymous: boolean; accepting: boolean; sample: boolean;
};
const SAMPLE: Array<[string, number, string | null]> = [
  ["Company Operations Survey", 103, "2023-03-06"], ["Administrative Analysis", 118, "2023-03-03"], ["Business Sales Survey", 97, "2023-03-01"],
  ["Leave Implementation", 0, "2023-02-27"], ["Benefits and Bonuses", 85, "2023-02-25"], ["Attendance Research", 25, "2023-02-23"],
  ["Training Evaluation", 0, "2023-02-21"], ["Tax Returns Research", 0, "2023-02-19"], ["Customer Satisfaction Survey", 128, "2023-02-19"],
  ["Product Knowledge Evaluation", 25, "2023-02-19"], ["Learning and Development Survey", 10, "2023-02-17"], ["Promotions Research", 31, "2023-02-06"],
  ["Employee Remuneration Survey", 43, "2023-02-03"], ["Key Performance Indicator Survey", 101, null], ["Undestanding Company Goals", 0, "2023-02-18"],
];
const SURVEYS: Survey[] = SAMPLE.map(([title, responses, date], index) => ({
  id: `sample-${index + 1}`, title, date, responses, pending: TOTAL_EMPLOYEES - responses, questions: index === 0 ? COMPANY_QUESTIONS : [],
  respondents: null, anonymous: false, accepting: true, sample: true,
}));
export const TEMPLATES = ["Company Operations Survey", "Health Benefits Inquiry", "Product Satisfaction", "Employee Attendance", "Administrative Services", "Benefits and Deductions", "Job Role and Job Description", "Performance Evaluation"];

/** Sample answers drawn in Figma for the Company Operations Survey. Where Figma draws no answers, there are none here. */
export type QuestionAnswers = { text: string; answers: Array<{ label: string; count: number }> };
const COMPANY_ANSWERS: QuestionAnswers[] = [
  { text: COMPANY_QUESTIONS[0].text, answers: [[10, 65], [9, 13], [8, 10], [7, 5], [6, 5], [5, 15], [4, 0], [3, 8], [2, 3], [1, 2], [0, 2]].map(([label, count]) => ({ label: String(label), count })) },
  { text: "How can the company improve? Please specify any areas where we need to make changes.", answers: [["Lack of growth opportunities", 5], ["Low salary/benefits", 70], ["Workload is too high", 30], ["Lack of work-life balance", 6], ["Workplace culture", 5], ["Others", 7]].map(([label, count]) => ({ label: String(label), count: Number(count) })) },
  { text: "What could we do to improve your experience at the company?", answers: [] },
  { text: "What do you like most about working here? What should we continue doing?", answers: [] },
  { text: COMPANY_QUESTIONS[1].text, answers: [] },
  { text: "How would you rate the communication from leadership about important issues?", answers: [] },
];
const INDIVIDUAL_QUESTIONS = [COMPANY_QUESTIONS[0].text, "What do you like most about working here? What should we continue doing?", COMPANY_QUESTIONS[1].text, COMPANY_QUESTIONS[2].text];
const COMPANY_INDIVIDUALS = [
  { name: "Jame Olu", answers: ["9", "Bonuses and Allowances", "Satisfied", "Good"] },
  { name: "Akin Wale", answers: ["9", "Paid Leave", "Very Satisfied", "Very Good"] },
  { name: "Remi Oyo", answers: ["9", "Employee Training", "Dissatisfied", "Very Poor"] },
  { name: "Shade Tola", answers: ["9", "Remote Work Opportunity", "Very Dissatisfied", "Poor"] },
].map(person => ({ name: person.name, answers: INDIVIDUAL_QUESTIONS.map((text, i) => ({ text, answer: person.answers[i] })) }));
const isCompany = (survey: Survey) => survey.id === "sample-1";
const asked = (q: Question): string[] => [q.text, ...(q.followUps ?? []).map(f => f.text), ...(q.related ? asked(q.related) : [])];
export const answersFor = (survey: Survey): QuestionAnswers[] => (isCompany(survey) ? COMPANY_ANSWERS : survey.questions.flatMap(asked).map(text => ({ text, answers: [] })));
export const individualsFor = (survey: Survey) => (isCompany(survey) ? COMPANY_INDIVIDUALS : []);

export type Respondent = { name: string; department: string; jobRole: string; cadre: string; branch: string };
export const RESPONDENTS: Respondent[] = ([
  ["James Zubi", "Administrative", "Human Resources", "Manager", "Ikoyi"], ["Frank White", "Software Development", "Product Designer", "Executive Director", "Gbagada"],
  ["Dolamu Landry", "Software Development", "Frontend Developer", "Team Lead", "Kaduna"], ["Netkin Yutken", "Marketing", "Digital Marketer", "Manager", "Delta"],
  ["Ziwale Mutumbomo", "Finance", "Accountant", "Supervisor", "Gbagada"], ["Edward Olaotan", "Finance", "Auditor", "Manager", "Enugu"],
  ["Dapo Mofolorunsho", "Sales", "Sales Executive", "Team Lead", "Ikoyi"], ["Sadiq Adisa", "Software Development", "QA/QC Sepcialist", "Executive Director", "Jos"],
  ["Tunji Adejare", "Software Development", "Fullstack Developer", "Manager", "Abuja"], ["Bolaji Oladele", "Software Development", "Backend Developer", "Team Lead", "Ibadan"],
  ["Remi Boyomo", "Administrative", "Project Manager", "Manager", "Ikoyi"], ["Dare Ajibade", "Marketing", "Graphics Designer", "Executive Director", "Gbagada"],
  ["Lawal Muniru", "Sales", "Business Developer", "Team Lead", "Ikoyi"], ["Adamu Chiroma", "Software Development", "Networking Specialist", "Manager", "Ikoyi"],
  ["Bola Tinubu", "Software Development", "Backend Developer", "Executive Director", "Gbagada"],
] as const).map(([name, department, jobRole, cadre, branch]) => ({ name, department, jobRole, cadre, branch }));
const unique = (first: string, values: string[]) => [...new Set([first, ...values])].sort();
/** The values Figma offers in its selects, plus those of the people it lists. */
export const KIND_VALUES: Record<RespondentKind, string[]> = {
  Branch: unique("Ikoyi", RESPONDENTS.map(r => r.branch)), Department: unique("Administrative", RESPONDENTS.map(r => r.department)),
  "Job Role": unique("Admin Officer", RESPONDENTS.map(r => r.jobRole)), Cadre: unique("Executive", RESPONDENTS.map(r => r.cadre)),
};

/** "ENPS Over Time" as drawn: 2022 and 2023 only. 0 Poor, 1 Average, 2 Good, 3 Excellent (the lines of the chart). */
export const TREND_YEARS = [2019, 2020, 2021, 2022, 2023];
export const TREND: Record<number, number[]> = {
  2022: [0, 2, 2.9, 2.75, 2.45, 2.4, 2.5, 2.65, 2.8, 2.95, 3.15, 3.4],
  2023: [0, 1.15, 1.85, 1.45, 2, 3.4],
};
const INSIGHTS = ["Ensure complaince from all employees.", "Make attendance training compulsory.", "Employees must submit their documents.", "No employee should be offline.", "Employees must communicate on teams.", "Sales team needs lead survey training.", "Employees must go on leave when due.", "Employees can request for promotion.", "Employees can ask for a salary increase."];

// ─── Session store ────────────────────────────────────────────────────────────
export type SurveyDraft = { title: string; questions: Question[]; respondents: { kind: RespondentKind | null; value: string }; anonymous: boolean };
export type SurveyTemplate = { id: string; title: string; questions: Question[] };
type EnpsState = { surveys: Survey[]; insights: Array<{ id: string; text: string }>; templates: SurveyTemplate[] };
const STORAGE_KEY = "notchhr-enps-v1";
const INITIAL: EnpsState = {
  surveys: SURVEYS, insights: INSIGHTS.map((text, i) => ({ id: `insight-${i + 1}`, text })),
  templates: TEMPLATES.map((title, i) => ({ id: `template-${i + 1}`, title, questions: i === 0 ? COMPANY_QUESTIONS : [] })),
};
const load = (): EnpsState => { try { const saved = sessionStorage.getItem(STORAGE_KEY); return saved ? { ...INITIAL, ...JSON.parse(saved) } : INITIAL; } catch { return INITIAL; } };
let state = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const commit = (next: Partial<EnpsState>) => {
  state = { ...state, ...next };
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable: the records stay for this page only */ }
  listeners.forEach(listener => listener());
};
export const useEnps = () => useSyncExternalStore(subscribe, () => state, () => state);
export const enpsActions = {
  createSurvey(draft: SurveyDraft): Survey {
    const respondents = draft.respondents.kind && draft.respondents.value ? { kind: draft.respondents.kind, value: draft.respondents.value } : null;
    // How many people a branch, department, job role or cadre holds is not in the sample, so it is left unknown.
    const survey: Survey = { id: newId("ens"), title: draft.title.trim(), date: TODAY, responses: 0, pending: respondents ? null : TOTAL_EMPLOYEES, questions: draft.questions.map(tidyQuestion), respondents, anonymous: draft.anonymous, accepting: true, sample: false };
    commit({ surveys: [survey, ...state.surveys] });
    return survey;
  },
  saveTemplate: (title: string, questions: Question[]) => commit({ templates: [...state.templates, { id: newId("ent"), title: title.trim(), questions: questions.map(tidyQuestion) }] }),
  setAccepting: (id: string, accepting: boolean) => commit({ surveys: state.surveys.map(s => (s.id === id ? { ...s, accepting } : s)) }),
  addInsight: (text: string) => commit({ insights: [...state.insights, { id: newId("eni"), text: text.trim() }] }),
  deleteInsight: (id: string) => commit({ insights: state.insights.filter(i => i.id !== id) }),
};

// ─── Filters ──────────────────────────────────────────────────────────────────
export type EnpsFilters = { month: string; year: string } & Record<RespondentKind, string>;
export const NO_FILTERS: EnpsFilters = { month: "", year: "", Branch: "", Department: "", "Job Role": "", Cadre: "" };
export const YEARS = ["2026", "2025", "2024", ...[...TREND_YEARS].reverse().map(String)];
export const filtersActive = (f: EnpsFilters) => Object.values(f).some(Boolean);
/** A survey sent to everyone belongs to every branch, department, job role and cadre. */
export const filterSurveys = (surveys: Survey[], f: EnpsFilters) => surveys.filter(s =>
  (!f.year || s.date?.slice(0, 4) === f.year) && (!f.month || s.date?.slice(5, 7) === f.month)
  && RESPONDENT_KINDS.every(kind => !f[kind] || !s.respondents || s.respondents.kind !== kind || s.respondents.value === f[kind]));
export const responsesText = (s: Survey) => (s.responses ? String(s.responses) : "N/A");
export const pendingText = (s: Survey) => (s.pending === null ? "N/A" : String(s.pending));
export const surveyDate = (date: string | null) => (date ? date.split("-").reverse().join("/") : "N/A");

/** The survey's responses as a CSV file. */
export function responsesCsv(survey: Survey) {
  const cell = (value: string | number) => { const text = String(value); return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`; };
  const rows: Array<Array<string | number>> = [["Survey", survey.title], ["Responses", survey.responses], [], ["Question", "Answer", "Responses"]];
  answersFor(survey).forEach(q => (q.answers.length ? q.answers.forEach(a => rows.push([q.text, a.label, a.count])) : rows.push([q.text, "No data", ""])));
  const people = individualsFor(survey);
  if (people.length) { rows.push([], ["Employee", "Question", "Answer"]); people.forEach(p => p.answers.forEach(a => rows.push([p.name, a.text, a.answer]))); }
  return rows.map(row => row.map(cell).join(",")).join("\r\n");
}
