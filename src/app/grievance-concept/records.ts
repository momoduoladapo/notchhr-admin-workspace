// ─── Grievance Concept records ────────────────────────────────────────────────
// The Grievance test module's incident reports, queries, cases and compliance records (src/app/disciplinary/dgData.ts,
// its seed state `INITIAL`), re-keyed to the employee directory: every person on a record is an `employeeId`.
//
// Demo seeding (not business rules):
//  - Each person named in the test records is mapped to one current employee, chosen deterministically with
//    `chance()`; investigators are taken from People & Culture. The same test name is always the same employee.
//  - A test query and the test case on the same row concern the same person; in the Concept the queried employee
//    is that case's offender, so an escalated query and its case are about the same employee.
//  - Compliance records (the result of "Push To Employee Record") belong to the case's offender.
//  - Test dates are in Feb–Mar 2023 (drawn as DD/MM/YYYY). They are moved forward by 44 months (to Oct–Nov 2026) so
//    they sit inside the directory's timeline (TODAY is 2026-11-25); order and spacing are unchanged.
// Statuses, titles, grievance types, workflow steps and their effects are the test module's own.
// Changes are kept in sessionStorage (`notchhr-grievance-concept-v1`), for this browser session only.
import { useSyncExternalStore } from "react";
import {
  COMPLIANCE, INITIAL, SAMPLE,
  type CaseStatus, type Decision, type IncidentStatus, type QueryStatus,
} from "../disciplinary/dgData";
import { SEED_EMPLOYEES } from "../concept-shared/people";
import { TODAY, chance, isoDate } from "../workforce";

export type { CaseStatus, Decision, IncidentStatus, QueryStatus };
export type RecordKind = "incident" | "query" | "case";

export type HistoryEntry = { date: string; action: string; detail?: string };
export type GIncident = {
  id: string; reporterId: number; offenderId: number; grievanceType: string; description: string; date: string; status: IncidentStatus;
  responseRequested?: boolean; response?: string; history: HistoryEntry[];
};
export type GQuery = {
  id: string; employeeId: number; title: string; grievanceTypes: string[]; description: string; deadline: string; time: string; date: string; status: QueryStatus;
  caseId?: string; response?: { text: string; date: string; time: string }; history: HistoryEntry[];
};
export type GFollowUp = { id: string; title: string; by: string; question: string; description?: string; employeeId?: number; drawn?: boolean };
export type GInterview = { id: string; title: string; type: "Online" | "Offline"; location: string; startDate: string; endDate: string; startTime: string; endTime: string; description?: string; drawn?: boolean };
export type GEvidenceRequest = { id: string; recipientId: number; message: string; date: string };
export type GCase = {
  id: string; number: string; reporterId: number | null; offenderIds: number[]; investigatorId: number | null; grievanceType: string; date: string;
  status: CaseStatus; active: boolean;
  /** Seeded assigned cases carry the investigation content drawn in the design (evidence files, recommendation, compliance). */
  sample: boolean;
  caseType?: string; fromQueryId?: string; pushed?: boolean;
  followUps: GFollowUp[]; interviews: GInterview[]; evidenceRequests: GEvidenceRequest[]; decision?: Decision; findings: string[]; history: HistoryEntry[];
};
export type GRecord = { id: string; employeeId: number; grievanceType: string; action: string; compliance: string; caseId: string; caseNumber: string; date: string };
export type GrievanceState = { version: 1; incidents: GIncident[]; queries: GQuery[]; cases: GCase[]; records: GRecord[] };

// ─── Dates ────────────────────────────────────────────────────────────────────
const SHIFT_MONTHS = 44;
/** "06/03/2023" (as drawn) → "2026-11-06": moved forward by 44 months, the day kept (clamped to the month's length). */
export function shiftDrawn(drawn: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(drawn);
  if (!m) return TODAY;
  const [day, month, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const serial = year * 12 + (month - 1) + SHIFT_MONTHS;
  const y = Math.floor(serial / 12), mi = serial % 12;
  const last = new Date(Date.UTC(y, mi + 1, 0)).getUTCDate();
  return isoDate(y, mi, Math.min(day, last));
}

// ─── People: test names → employees ───────────────────────────────────────────
const normalise = (name: string) => name.trim().replace(/^Benajmin /, "Benjamin ");
const ELIGIBLE = SEED_EMPLOYEES.filter(e => e.status === "Active Employee" && !e.exitDate && !e.inactiveSince && e.joinDate <= "2026-09-01");
const INVESTIGATOR_POOL = ELIGIBLE.filter(e => e.department === "People & Culture");

function buildPeople() {
  const used = new Set<number>();
  const byName = new Map<string, number>();
  const take = (name: string, pool: typeof ELIGIBLE) => {
    const key = normalise(name);
    const known = byName.get(key);
    if (known !== undefined) return known;
    const ranked = [...pool].sort((a, b) => chance("grievance-concept", key, a.id) - chance("grievance-concept", key, b.id));
    const pick = ranked.find(e => !used.has(e.id)) ?? ranked[0] ?? ELIGIBLE[0];
    used.add(pick.id); byName.set(key, pick.id);
    return pick.id;
  };
  // Investigators first, from People & Culture; then everyone else in the order they appear.
  INITIAL.cases.forEach(c => take(c.investigator, INVESTIGATOR_POOL.length ? INVESTIGATOR_POOL : ELIGIBLE));
  INITIAL.incidents.forEach(r => { take(r.employee, ELIGIBLE); take(r.offender, ELIGIBLE); });
  INITIAL.cases.forEach(c => { take(c.employee, ELIGIBLE); take(c.offender, ELIGIBLE); });
  return (name: string) => take(name, ELIGIBLE);
}

const pad3 = (n: number) => String(n).padStart(3, "0");

function seed(): GrievanceState {
  const person = buildPeople();
  const incidents: GIncident[] = INITIAL.incidents.map((r, i) => {
    const date = shiftDrawn(r.date);
    return {
      id: `IR-${pad3(i + 1)}`, reporterId: person(r.employee), offenderId: person(r.offender), grievanceType: r.grievanceType, description: SAMPLE.bullying, date, status: r.status,
      history: [{ date, action: "Incident reported" }, ...(r.status !== "Pending" ? [{ date, action: `Status in the test records: ${r.status}` }] : [])],
    };
  });
  const cases: GCase[] = INITIAL.cases.map(c => {
    const date = shiftDrawn(c.date);
    const assigned = c.status === "Assigned";
    return {
      id: c.id, number: c.number, reporterId: person(c.employee), offenderIds: [person(c.offender)], investigatorId: assigned ? person(c.investigator) : null,
      grievanceType: c.grievanceType, date, status: c.status, active: c.active, sample: c.sample,
      followUps: c.followUps.map(f => ({ id: f.id, title: f.title, by: f.by, question: f.question, drawn: f.drawn })),
      interviews: c.interviews.map(iv => ({ ...iv, startDate: shiftDrawn(iv.startDate), endDate: shiftDrawn(iv.endDate) })),
      evidenceRequests: [], findings: [],
      history: [{ date, action: "Case opened" }, ...(assigned ? [{ date, action: "Assigned to an investigator" }] : [])],
    };
  });
  const caseIndex = new Map(INITIAL.cases.map((c, i) => [c.number, i] as const));
  const queries: GQuery[] = INITIAL.queries.map((q, i) => {
    const date = shiftDrawn(q.date);
    const responded = q.status === "Responded" || q.status === "Dismissed" || q.status === "Escalated" || q.status === "Resolved";
    const linked = q.caseNumber ? cases[caseIndex.get(q.caseNumber) ?? -1] : undefined;
    // The queried employee is the offender of the case on the same test row (see the header note).
    const employeeId = cases[i]?.offenderIds[0] ?? person(q.offender);
    return {
      id: `QR-${pad3(i + 1)}`, employeeId, title: q.title, grievanceTypes: q.grievanceTypes ?? [q.grievanceType], description: q.description ?? SAMPLE.accusation,
      deadline: shiftDrawn(q.deadline ?? "26/02/2023"), time: q.time ?? "5:30 pm", date, status: q.status, caseId: linked?.id,
      response: responded ? { text: SAMPLE.lorem, date: shiftDrawn("21/02/2023"), time: "3:50 pm" } : undefined,
      history: [{ date, action: "Query issued" }, ...(q.status !== "Pending" ? [{ date, action: `Status in the test records: ${q.status}` }] : [])],
    };
  });
  // A query escalated to a case: the case records where it came from.
  queries.forEach(q => { if (q.caseId) { const c = cases.find(x => x.id === q.caseId); if (c) c.fromQueryId = q.id; } });
  const records: GRecord[] = INITIAL.records.map((r, i) => {
    const c = cases[caseIndex.get(r.caseNumber) ?? -1];
    return { id: `RC-${pad3(i + 1)}`, employeeId: c?.offenderIds[0] ?? person(r.employee), grievanceType: r.grievanceType, action: r.action, compliance: r.compliance, caseId: c?.id ?? "", caseNumber: r.caseNumber, date: shiftDrawn(r.date) };
  });
  return { version: 1, incidents, queries, cases, records };
}

/** Compliance entries drawn for the sample cases, with their dates moved into the directory's timeline. */
export const SAMPLE_COMPLIANCE = COMPLIANCE.map(([what, when]) => ({ what, date: shiftDrawn(when) }));

// ─── Session store ────────────────────────────────────────────────────────────
export const GRIEVANCE_STORAGE_KEY = "notchhr-grievance-concept-v1";
let seeded: GrievanceState | null = null;
const initial = () => (seeded ??= seed());
function load(): GrievanceState {
  try {
    const raw = sessionStorage.getItem(GRIEVANCE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GrievanceState;
      if (parsed?.version === 1 && Array.isArray(parsed.incidents) && Array.isArray(parsed.queries) && Array.isArray(parsed.cases) && Array.isArray(parsed.records)) return parsed;
    }
  } catch { /* fall back to the seed */ }
  return initial();
}
let state: GrievanceState = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
function commit(next: Partial<GrievanceState>) {
  state = { ...state, ...next };
  try { sessionStorage.setItem(GRIEVANCE_STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable: changes stay for this page only */ }
  listeners.forEach(listener => listener());
}
export const useGrievance = () => useSyncExternalStore(subscribe, () => state, () => state);
/** The current records (with this session's changes). */
export const grievanceSnapshot = () => state;

const entry = (action: string, detail?: string): HistoryEntry => ({ date: TODAY, action, ...(detail ? { detail } : {}) });
const patchIncident = (id: string, patch: (r: GIncident) => Partial<GIncident>) => commit({ incidents: state.incidents.map(r => (r.id === id ? { ...r, ...patch(r) } : r)) });
const patchQuery = (id: string, patch: (q: GQuery) => Partial<GQuery>) => commit({ queries: state.queries.map(q => (q.id === id ? { ...q, ...patch(q) } : q)) });
const patchCase = (id: string, patch: (c: GCase) => Partial<GCase>) => commit({ cases: state.cases.map(c => (c.id === id ? { ...c, ...patch(c) } : c)) });
const nextRef = (prefix: string, ids: string[]) => `${prefix}-${pad3(ids.reduce((max, id) => Math.max(max, Number(id.split("-")[1]) || 0), 0) + 1)}`;
let counter = 0;
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${(counter++).toString(36)}`;
const newCaseNumber = () => { let n = ""; do { n = String(Math.floor(100000 + Math.random() * 900000)); } while (state.cases.some(c => c.id === n)); return n; };

/** Every workflow step of the test module (dgData.ts `dgActions`), on the employee-linked records, with a history entry. */
export const grievanceActions = {
  // Incident reports (dgDialogs.tsx IncidentView, acknowledge / escalate-incident / dismiss-incident)
  acknowledgeIncident(id: string) { patchIncident(id, r => ({ status: "Acknowledged", history: [...r.history, entry("Acknowledged")] })); },
  requestIncidentResponse(id: string) { patchIncident(id, r => ({ responseRequested: true, history: [...r.history, entry("Response requested from the offender")] })); },
  recordIncidentResponse(id: string, text: string) { patchIncident(id, r => ({ response: text, history: [...r.history, entry("Response recorded", text)] })); },
  escalateIncident(id: string) { patchIncident(id, r => ({ status: "Escalated", history: [...r.history, entry("Escalated")] })); },
  dismissIncident(id: string) { patchIncident(id, r => ({ status: "Dismissed", history: [...r.history, entry("Dismissed")] })); },

  // Queries (IssueQuery, QueryView, QueryConfirm)
  issueQuery(q: { employeeId: number; title: string; description: string; grievanceTypes: string[]; deadline: string; time: string }) {
    const id = nextRef("QR", state.queries.map(x => x.id));
    commit({ queries: [{ id, ...q, date: TODAY, status: "Pending", history: [entry("Query issued", `Response due ${q.deadline} at ${q.time}`)] }, ...state.queries] });
    return id;
  },
  resolveQuery(id: string) { patchQuery(id, q => ({ status: "Resolved", history: [...q.history, entry("Resolved")] })); },
  dismissQuery(id: string) { patchQuery(id, q => ({ status: "Dismissed", history: [...q.history, entry("Dismissed")] })); },
  /** Create Case From Query: a new unassigned case about the queried employee; the query becomes Escalated. */
  caseFromQuery(queryId: string) {
    const q = state.queries.find(x => x.id === queryId); if (!q) return null;
    const id = newCaseNumber();
    const c: GCase = {
      id, number: `#${id}`, reporterId: null, offenderIds: [q.employeeId], investigatorId: null, grievanceType: q.grievanceTypes.join(", "), date: TODAY, status: "Unassigned", active: false, sample: false,
      fromQueryId: q.id, followUps: [], interviews: [], evidenceRequests: [], findings: [], history: [entry("Case created from query", `${q.id} · ${q.title}`)],
    };
    commit({ cases: [c, ...state.cases], queries: state.queries.map(x => (x.id === queryId ? { ...x, status: "Escalated", caseId: id, history: [...x.history, entry("Escalated to a case", c.number)] } : x)) });
    return id;
  },

  // Cases (CreateCase, AssignCase, push, Investigation status, RequestEvidence, CreateInterview, TakeAction, CreateFollowUp, AddFindings)
  createCase(input: { caseType: string; reporterId: number; offenderIds: number[]; investigatorId: number; grievanceType: string }) {
    const id = newCaseNumber();
    const c: GCase = {
      id, number: `#${id}`, reporterId: input.reporterId, offenderIds: input.offenderIds, investigatorId: input.investigatorId, grievanceType: input.grievanceType, date: TODAY,
      status: "Assigned", active: true, sample: false, caseType: input.caseType, followUps: [], interviews: [], evidenceRequests: [], findings: [],
      history: [entry("Case created", input.caseType), entry("Assigned to an investigator")],
    };
    commit({ cases: [c, ...state.cases] });
    return id;
  },
  assignInvestigator(id: string, investigatorId: number) {
    patchCase(id, c => ({ status: "Assigned", investigatorId, active: true, history: [...c.history, entry(c.status === "Assigned" ? "Reassigned to a new investigator" : "Assigned to an investigator")] }));
  },
  setActive(id: string, active: boolean) { patchCase(id, c => ({ active, history: [...c.history, entry(`Investigation marked ${active ? "Active" : "Inactive"}`)] })); },
  /** Push To Employee Record: marked pushed and listed in Compliance & Records (once per case), for each offender. */
  pushToRecord(id: string) {
    const c = state.cases.find(x => x.id === id); if (!c || c.pushed) return;
    const action = c.decision?.penalty ?? c.decision?.otherPenalty ?? "N/A";
    const compliance = c.decision?.recommendation ?? "N/A";
    const base = state.records.reduce((max, r) => Math.max(max, Number(r.id.split("-")[1]) || 0), 0);
    const fresh: GRecord[] = state.records.some(r => r.caseId === c.id) ? [] : c.offenderIds.map((employeeId, i) => ({ id: `RC-${pad3(base + i + 1)}`, employeeId, grievanceType: c.grievanceType, action, compliance, caseId: c.id, caseNumber: c.number, date: TODAY }));
    commit({
      cases: state.cases.map(x => (x.id === id ? { ...x, pushed: true, history: [...x.history, entry("Pushed to employee record", `Disciplinary action: ${action}`)] } : x)),
      records: [...fresh, ...state.records],
    });
  },
  requestEvidence(id: string, recipientId: number, message: string) {
    patchCase(id, c => ({ evidenceRequests: [...c.evidenceRequests, { id: uid("ev"), recipientId, message, date: TODAY }], history: [...c.history, entry("Evidence requested", message || undefined)] }));
  },
  addInterview(id: string, iv: Omit<GInterview, "id">) {
    const newId = uid("iv");
    patchCase(id, c => ({ interviews: [...c.interviews, { ...iv, id: newId }], history: [...c.history, entry("Interview created", `${iv.title} · ${iv.type}`)] }));
    return newId;
  },
  decide(id: string, decision: Decision) { patchCase(id, c => ({ decision, history: [...c.history, entry("Recommendation recorded", decision.guilty === "Yes" ? `Guilty · ${decision.penalty}` : decision.otherOffence === "Yes" ? `Another offence · ${decision.otherPenalty}` : "Not guilty")] })); },
  addFollowUp(id: string, f: { question: string; description: string; employeeId: number }) {
    patchCase(id, c => ({ followUps: [...c.followUps, { id: uid("fu"), title: `Follow Up ${c.followUps.length + 1}`, by: "HR", question: f.question, description: f.description || undefined, employeeId: f.employeeId }], history: [...c.history, entry("Follow up created", f.question)] }));
  },
  addFinding(id: string, text: string) { patchCase(id, c => ({ findings: [...c.findings, text], history: [...c.history, entry("Findings added", text)] })); },

  /** Back to the seeded records. */
  reset() { commit(initial()); },
};

// ─── Routes and selectors ─────────────────────────────────────────────────────
export const GRIEVANCE_CONCEPT_BASE = "/grievance/concept";
/** The full Concept address for a sub-path ("" → /grievance/concept, "cases/593094" → /grievance/concept/cases/593094). */
export const grievanceConceptPath = (subPath = "") => (subPath.replace(/^\/+/, "") ? `${GRIEVANCE_CONCEPT_BASE}/${subPath.replace(/^\/+/, "")}` : GRIEVANCE_CONCEPT_BASE);
export const recordSubPath = (kind: RecordKind, id: string) => `${kind === "incident" ? "incidents" : kind === "query" ? "queries" : "cases"}/${encodeURIComponent(id)}`;

export type GrievanceRecordRef = { kind: RecordKind; id: string; title: string; status: string; date: string; role: string; path: string };

/** Everything in the grievance records that involves one employee, newest first (reads this session's changes). */
export function grievanceRecordsFor(employeeId: number): GrievanceRecordRef[] {
  const s = state;
  const out: GrievanceRecordRef[] = [];
  for (const r of s.incidents) {
    const roles = [r.reporterId === employeeId && "Reporter", r.offenderId === employeeId && "Offender"].filter(Boolean) as string[];
    if (roles.length) out.push({ kind: "incident", id: r.id, title: `Incident report: ${r.grievanceType}`, status: r.status, date: r.date, role: roles.join(", "), path: grievanceConceptPath(recordSubPath("incident", r.id)) });
  }
  for (const q of s.queries) {
    if (q.employeeId === employeeId) out.push({ kind: "query", id: q.id, title: `Query: ${q.title}`, status: q.status, date: q.date, role: "Queried employee", path: grievanceConceptPath(recordSubPath("query", q.id)) });
  }
  for (const c of s.cases) {
    const roles = [c.reporterId === employeeId && "Reporter", c.offenderIds.includes(employeeId) && "Offender", c.investigatorId === employeeId && "Investigator"].filter(Boolean) as string[];
    if (roles.length) out.push({ kind: "case", id: c.id, title: `Case ${c.number}: ${c.grievanceType}`, status: caseStatusLabel(c), date: c.date, role: roles.join(", "), path: grievanceConceptPath(recordSubPath("case", c.id)) });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

/** Case status as the test module shows it: Assigned / Unassigned, and the investigation's Active / Inactive. */
export const caseStatusLabel = (c: GCase) => `${c.status} · ${c.active ? "Active" : "Inactive"}`;
/** The employee a record concerns (offender, or the queried employee): Overview scope and department breakdowns use it. */
export const subjectsOf = (kind: RecordKind, r: GIncident | GQuery | GCase): number[] =>
  kind === "incident" ? [(r as GIncident).offenderId] : kind === "query" ? [(r as GQuery).employeeId] : (r as GCase).offenderIds;
/** Everyone named on a record. */
export const peopleOf = (kind: RecordKind, r: GIncident | GQuery | GCase): number[] => {
  if (kind === "incident") { const x = r as GIncident; return [x.reporterId, x.offenderId]; }
  if (kind === "query") return [(r as GQuery).employeeId];
  const c = r as GCase; return [...(c.reporterId !== null ? [c.reporterId] : []), ...c.offenderIds, ...(c.investigatorId !== null ? [c.investigatorId] : [])];
};
/** Queries the test module shows with "No Response": Pending and Acknowledged. */
export const awaitingResponse = (q: GQuery) => q.status === "Pending" || q.status === "Acknowledged";
