// Attendance issue reviews: status (Open, Under Review, Resolved), the employee's explanation, the decision and a
// history of every action, saved in this browser (localStorage), like the rest of the Attendance prototype.
// An issue with no saved review is Open. Each review keeps a snapshot of the issue as it was first reviewed, so a
// resolved issue stays listed (with its history) even after a correction removes it from the attendance records.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AttendanceIssue } from "../calc/issues";

export const ISSUE_STATUSES = ["Open", "Under Review", "Resolved"] as const;
export type IssueStatus = (typeof ISSUE_STATUSES)[number];
export const DECISIONS = ["Explanation accepted", "Warning recorded", "Escalated", "Attendance corrected", "No further action"] as const;
export type Decision = (typeof DECISIONS)[number];

export type HistoryEntry = { id: string; at: string; by: string; action: string; detail?: string };
export type IssueReview = {
  key: string;
  status: IssueStatus;
  snapshot: AttendanceIssue;
  explanation: string | null;
  decision: Decision | null;
  escalatedTo: string | null;
  resolution: string | null;
  history: HistoryEntry[];
};

const STORAGE_KEY = "notchhr-attendance-issues-v1";
/** Who is acting: the signed-in role shown in the workspace header. */
export const REVIEWER = "HR Admin";

type Store = {
  reviews: Record<string, IssueReview>;
  statusOf: (key: string) => IssueStatus;
  /** Records an action on an issue. The first action on an Open issue moves it to Under Review unless a status is given. */
  act: (issue: AttendanceIssue, action: string, detail: string | undefined, patch?: Partial<Pick<IssueReview, "status" | "explanation" | "decision" | "escalatedTo" | "resolution">>) => void;
};

const Context = createContext<Store | null>(null);
export function useIssueReviews() {
  const store = useContext(Context);
  if (!store) throw new Error("useIssueReviews must be used inside IssueReviewProvider");
  return store;
}

function load(): Record<string, IssueReview> {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return saved && typeof saved === "object" ? saved : {};
  } catch { return {}; }
}

export function IssueReviewProvider({ children }: { children: React.ReactNode }) {
  const [reviews, setReviews] = useState<Record<string, IssueReview>>(load);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews)); } catch { /* storage full or blocked: lasts for this visit */ } }, [reviews]);
  const statusOf = useCallback((key: string) => reviews[key]?.status ?? "Open", [reviews]);
  const act = useCallback<Store["act"]>((issue, action, detail, patch = {}) => setReviews(current => {
    const before = current[issue.key] ?? { key: issue.key, status: "Open" as IssueStatus, snapshot: issue, explanation: null, decision: null, escalatedTo: null, resolution: null, history: [] };
    const entry: HistoryEntry = { id: `H-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, at: new Date().toISOString(), by: REVIEWER, action, detail };
    const status = patch.status ?? (before.status === "Open" ? "Under Review" : before.status);
    return { ...current, [issue.key]: { ...before, ...patch, status, history: [...before.history, entry] } };
  }), []);
  const value = useMemo(() => ({ reviews, statusOf, act }), [reviews, statusOf, act]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
