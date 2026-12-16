// ─── Shift setup: schedule patterns (shift templates) and call-in shifts ──────
// Created from Create Shift Template and Request Call In Shift. Kept in this browser's localStorage only.
// The field set follows the NotchHR test reference (Create Shift Template: Pattern Details, Shift Blocks,
// Policy Settings). Nothing here is pre-filled: lists start empty until someone creates a record.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type ScheduleType = "Regular" | "Rotational";
export const SCHEDULE_TYPES: ScheduleType[] = ["Regular", "Rotational"];
export type PenaltyType = "Escalate to Disciplinary Action" | "Salary Deduction";
export const PENALTY_TYPES: PenaltyType[] = ["Escalate to Disciplinary Action", "Salary Deduction"];
// The test reference shows this select without its options. These standard types need confirming
// against the organisation's Grievance & Disciplinary policies.
export const DISCIPLINARY_TYPES = ["Query", "Verbal Warning", "Written Warning", "Suspension"];
export const APPROVAL_OPTIONS = ["Automatic", "Manual"] as const;
export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** Monday first, as in the reference's work-day list. */
export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const ALL_EMPLOYEES = "All employees";

export type EscalationPolicy = {
  enabled: boolean;
  /** Lateness: grace period in minutes. Absence: hours after resumption before someone is absent. */
  after: number;
  escalationThreshold: number;
  penalty: PenaltyType;
  disciplinaryType: string;
  deductionAmount: number;
  deductionIsPercentage: boolean;
};

export type ScheduleTemplate = {
  id: string;
  name: string; // Schedule Pattern Name
  type: ScheduleType;
  description: string;
  appliesTo: string; // "All employees" or a department
  workDays: number[]; // 0 = Sunday
  times: Record<number, { start: string; end: string }>; // HH:MM per work day
  breakMinutes: number;
  autoClockOut: boolean;
  lateness: EscalationPolicy;
  absence: EscalationPolicy;
  overtime: { enabled: boolean; thresholdMinutes: number; rate: number; isPercentage: boolean; approval: (typeof APPROVAL_OPTIONS)[number] };
  earlyClockIn: { restrict: boolean; bufferMinutes: number };
  createdAt: string; // YYYY-MM-DD
};

export type CallInShift = {
  id: string;
  employeeId: number;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM
  end: string; // HH:MM
  reason: string;
  status: "Pending" | "Approved" | "Declined";
  requestedOn: string; // YYYY-MM-DD
};

export const emptyEscalation = (after: number): EscalationPolicy => ({
  enabled: true, after, escalationThreshold: 1, penalty: "Escalate to Disciplinary Action", disciplinaryType: "", deductionAmount: 0, deductionIsPercentage: false,
});

type Store = {
  templates: ScheduleTemplate[];
  saveTemplate: (template: ScheduleTemplate) => void;
  deleteTemplate: (id: string) => void;
  callIns: CallInShift[];
  addCallIn: (callIn: CallInShift) => void;
  setCallInStatus: (id: string, status: CallInShift["status"]) => void;
  /** Opens Request Call In Shift from any Attendance page. */
  callInOpen: boolean;
  setCallInOpen: (open: boolean) => void;
  /** The template open in Create Shift Template for editing; null creates a new one. */
  editingId: string | null;
  setEditingId: (id: string | null) => void;
};

const STORAGE_KEY = "notchhr-attendance-shift-setup-v1";
const Context = createContext<Store | null>(null);

export function useShiftSetup() {
  const store = useContext(Context);
  if (!store) throw new Error("useShiftSetup must be used inside the Attendance module");
  return store;
}

export const newSetupId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export function ShiftSetupProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as { templates?: ScheduleTemplate[]; callIns?: CallInShift[] } | null;
      return { templates: Array.isArray(saved?.templates) ? saved!.templates : [], callIns: Array.isArray(saved?.callIns) ? saved!.callIns : [] };
    } catch {
      return { templates: [], callIns: [] };
    }
  }, []);
  const [templates, setTemplates] = useState<ScheduleTemplate[]>(initial.templates);
  const [callIns, setCallIns] = useState<CallInShift[]>(initial.callIns);
  const [callInOpen, setCallInOpen] = useState(false);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ templates, callIns })); } catch { /* storage blocked: still works for this visit */ }
  }, [templates, callIns]);
  const saveTemplate = useCallback((template: ScheduleTemplate) => setTemplates(current => current.some(item => item.id === template.id) ? current.map(item => item.id === template.id ? template : item) : [template, ...current]), []);
  const deleteTemplate = useCallback((id: string) => setTemplates(current => current.filter(item => item.id !== id)), []);
  const addCallIn = useCallback((callIn: CallInShift) => setCallIns(current => [callIn, ...current]), []);
  const setCallInStatus = useCallback((id: string, status: CallInShift["status"]) => setCallIns(current => current.map(item => item.id === id ? { ...item, status } : item)), []);
  // The template being edited survives a reload, so an unfinished edit reopens with its auto-saved draft.
  const [editingId, setEditingIdState] = useState<string | null>(() => { try { return sessionStorage.getItem("notchhr-attendance-editing-template"); } catch { return null; } });
  const setEditingId = useCallback((id: string | null) => { setEditingIdState(id); try { if (id) sessionStorage.setItem("notchhr-attendance-editing-template", id); else sessionStorage.removeItem("notchhr-attendance-editing-template"); } catch { /* storage blocked */ } }, []);
  const value = useMemo(() => ({ templates, saveTemplate, deleteTemplate, callIns, addCallIn, setCallInStatus, callInOpen, setCallInOpen, editingId, setEditingId }), [templates, saveTemplate, deleteTemplate, callIns, addCallIn, setCallInStatus, callInOpen, editingId]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** "08:00" → "8:00 AM". */
export function clock12(time: string) {
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return time;
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
