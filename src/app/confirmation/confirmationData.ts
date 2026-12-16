// NotchHR Confirmation module data (existing experience at /confirmation). There is no Confirmation backend in this
// application, so the policies and questions HR creates are kept in this browser session (sessionStorage), like the
// other Admin Workspace session stores. Nothing is seeded: as in the Figma captures, no policy, question, evaluation
// or confirmation exists until it is recorded. The Confirmation Concept reads the same records.
import { useMemo, useSyncExternalStore } from "react";
import { useEmployees } from "../employeeStore";
import { TODAY, type Employee } from "../workforce";
import { ALL_EMPLOYEES, newId } from "../volunteering/volunteeringData";

export type YesNo = "Yes" | "No";
/** "Create Evaluation Policy", field for field. */
export type PolicyValues = {
  appliesTo: string; minimumScore: string;
  length: string; lengthUnit: string; lengthEnforce: YesNo;
  onConfirmation: string; onConfirmationEnforce: YesNo;
  onFail: string; onFailEnforce: YesNo;
  nextReviewDate: string; uploadEvidence: string;
};
export type Policy = PolicyValues & { id: string; createdAt: string };
/** "Create Confirmation Evaluation Question": a title and its weighted questions (the weights total 100). */
export type Question = { id: string; text: string; weight: string };
export type QuestionSet = { id: string; title: string; questions: Question[]; createdAt: string };
export type ConfirmationState = { policies: Policy[]; questionSets: QuestionSet[] };

const STORAGE_KEY = "notchhr-confirmation-v1";
const EMPTY: ConfirmationState = { policies: [], questionSets: [] };
const load = (): ConfirmationState => {
  try { const saved = sessionStorage.getItem(STORAGE_KEY); return saved ? { ...EMPTY, ...JSON.parse(saved) } : EMPTY; } catch { return EMPTY; }
};
let state = load();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
const snapshot = () => state;
const commit = (next: ConfirmationState) => {
  state = next;
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable: the records stay for this page only */ }
  listeners.forEach(listener => listener());
};
export const useConfirmation = () => useSyncExternalStore(subscribe, snapshot, snapshot);

export const confirmationActions = {
  addPolicy(values: PolicyValues): Policy {
    const policy = { ...values, id: newId("cpol"), createdAt: TODAY };
    commit({ ...state, policies: [...state.policies, policy] });
    return policy;
  },
  addQuestionSet(title: string, questions: Question[]) {
    commit({ ...state, questionSets: [...state.questionSets, { id: newId("cqs"), title, questions, createdAt: TODAY }] });
  },
};

// ─── Policies ─────────────────────────────────────────────────────────────────
/** The Policies table's "Applies To" and "For" columns, from the policy's Applies to value ("department:Sales"). */
export function policyScope(value: string): { appliesTo: string; for: string } {
  if (value === ALL_EMPLOYEES) return { appliesTo: "All Employees", for: "—" };
  const [kind, ...rest] = value.split(":");
  return { appliesTo: kind === "department" ? "Department" : "Branch", for: rest.join(":") };
}

// ─── Questions ────────────────────────────────────────────────────────────────
export const totalWeight = (questions: Question[]) => Math.round(questions.reduce((sum, question) => sum + (Number(question.weight) || 0), 0) * 100) / 100;
export const questionSetValid = (title: string, questions: Question[]) =>
  Boolean(title.trim()) && questions.length > 0 && questions.every(question => question.text.trim() && Number(question.weight) > 0) && totalWeight(questions) === 100;

// ─── Employees ────────────────────────────────────────────────────────────────
export const isActive = (employee: Employee) => employee.status === "Active Employee";
/**
 * Due for confirmation: an active employee whose probation has ended. Reaching that date only makes someone eligible;
 * it never confirms them (only HR's recorded decision does, and none is recorded anywhere yet).
 */
export const isDue = (employee: Employee) => isActive(employee) && Boolean(employee.probationEnd && employee.probationEnd <= TODAY);

/**
 * The Confirmation lists. Confirmed and pending stay empty because the source has no step that records an evaluation
 * or a decision; until one exists, every active employee is unconfirmed.
 */
export function useConfirmationEmployees() {
  const employees = useEmployees();
  return useMemo(() => {
    const unconfirmed = employees.filter(isActive);
    return { total: employees.length, unconfirmed, due: unconfirmed.filter(isDue), confirmed: [] as Employee[], pending: [] as Employee[] };
  }, [employees]);
}

/** Employees Due in each month of a year: those whose probation ends in that month, up to today. */
export const dueByMonth = (due: Employee[], year: number) =>
  Array.from({ length: 12 }, (_, index) => due.filter(employee => employee.probationEnd!.startsWith(`${year}-${String(index + 1).padStart(2, "0")}`)).length);
export const dueYears = (due: Employee[]) => [...new Set([Number(TODAY.slice(0, 4)), ...due.map(employee => Number(employee.probationEnd!.slice(0, 4)))])].sort((a, b) => b - a);
export const matches = (query: string, ...values: string[]) => { const q = query.trim().toLowerCase(); return !q || values.some(value => value.toLowerCase().includes(q)); };
