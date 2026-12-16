// ─── Prototype state ──────────────────────────────────────────────────────────
// Shared filters, simulated corrections (with undo), planner changes and policy
// thresholds. Stored in this browser's localStorage only; nothing is sent anywhere.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "../../lib/toast";
import { generateDataset } from "../data/generate";
import type { ConceptDataset, Correction, DayRecord, DayStatus, Thresholds } from "../data/types";
import { DEFAULT_THRESHOLDS } from "../calc/dayStatus";
import { buildEngine, type Engine } from "../calc/engine";
import { inHistoricalPeriod, inPopulation, type Period, type Population } from "../calc/metrics";
import { DEMO_DATE, PERIOD_START, addDays } from "../calc/schedule";
import { MONTHS_LONG, formatShortDate } from "../calc/format";

// The navigation shows Attendance Overview, Attendance List, Attendance Issues, Shift Management, Devices List and
// Attendance Settings.
// "create-shift-template" is the Create Shift Template page inside Shift Management. The earlier concept pages
// (exceptions, register, calendar, employee, planner) are no longer in the navigation; their addresses open the
// nearest page (see conceptPageFromPath in ConceptModule).
export type ConceptPage = "overview" | "attendance-list" | "attendance-issues" | "issue-review" | "shift-management" | "create-shift-template" | "devices-list" | "settings" | "exceptions" | "register" | "calendar" | "employee" | "planner";

/** The global filters that apply to each page. Pages with none show no filter section. */
export type FilterKey = "departments" | "branches" | "categories" | "employeeIds" | "statuses" | "period" | "month" | "year";
export const PAGE_FILTERS: Record<ConceptPage, FilterKey[]> = {
  // The global attendance filters are on the Attendance Overview only: the people it covers, and the Month and
  // Year it reports on. Every other page has its own table filters.
  overview: ["departments", "branches", "categories", "employeeIds", "month", "year"],
  "attendance-list": [],
  "attendance-issues": [],
  "issue-review": [],
  "shift-management": [],
  "create-shift-template": [],
  "devices-list": [],
  settings: [],
  exceptions: ["departments", "branches", "categories", "period"],
  register: ["departments", "branches", "categories", "statuses", "period"],
  calendar: ["departments", "branches", "categories"],
  employee: ["period"],
  planner: ["departments", "branches", "categories"],
};

export type PeriodPreset = "today" | "this-month" | "last-7-days" | "last-30-days" | "last-month" | "month-before" | "full" | "custom";

/** First and last day of the month `offset` months before the snapshot month. */
function monthRange(offset: number) {
  const [year, month] = DEMO_DATE.split("-").map(Number);
  const index = year * 12 + (month - 1) - offset;
  const y = Math.floor(index / 12), m = index % 12;
  const from = `${y}-${String(m + 1).padStart(2, "0")}-01`;
  const next = `${Math.floor((index + 1) / 12)}-${String(((index + 1) % 12) + 1).padStart(2, "0")}-01`;
  return { from, to: addDays(next, -1), label: `${MONTHS_LONG[m]} ${y}` };
}
const THIS_MONTH_START = monthRange(0).from;
export const PERIOD_PRESETS: Array<{ id: PeriodPreset; label: string; from: string; to: string }> = [
  { id: "today", label: `Today (${formatShortDate(DEMO_DATE)})`, from: DEMO_DATE, to: DEMO_DATE },
  { id: "this-month", label: `This month (${formatShortDate(THIS_MONTH_START)} – ${formatShortDate(DEMO_DATE)})`, from: THIS_MONTH_START, to: DEMO_DATE },
  { id: "last-7-days", label: "Last 7 days", from: addDays(DEMO_DATE, -6), to: DEMO_DATE },
  { id: "last-30-days", label: "Last 30 days", from: addDays(DEMO_DATE, -29), to: DEMO_DATE },
  ...([["last-month", monthRange(1)], ["month-before", monthRange(2)]] as const).filter(([, range]) => range.from >= PERIOD_START).map(([id, range]) => ({ id, label: range.label, from: range.from, to: range.to })),
  { id: "full", label: `Whole period (${formatShortDate(PERIOD_START)} – ${formatShortDate(DEMO_DATE)})`, from: PERIOD_START, to: DEMO_DATE },
];

/** The snapshot's month (0-based) and year: the Overview's default Month and Year filters. */
export const SNAPSHOT_MONTH = Number(DEMO_DATE.slice(5, 7)) - 1;
export const SNAPSHOT_YEAR = Number(DEMO_DATE.slice(0, 4));
/** Years the Month and Year filters offer: the year before the snapshot and the snapshot year. */
export const FILTER_YEARS = [SNAPSHOT_YEAR - 1, SNAPSHOT_YEAR];

/** month is 0-based (0 = January). */
export type Filters = Population & { employeeIds: number[]; preset: PeriodPreset; from: string; to: string; statuses: DayStatus[]; month: number; year: number };
export const DEFAULT_FILTERS: Filters = { preset: "this-month", from: THIS_MONTH_START, to: DEMO_DATE, departments: [], branches: [], categories: [], employeeIds: [], statuses: [], month: SNAPSHOT_MONTH, year: SNAPSHOT_YEAR };

type Persisted = { corrections: Correction[]; thresholds: Thresholds; filters: Filters; employeeId: number | null };
// v3: the reporting period may include today, and employees can be filtered.
const STORAGE_KEY = "notchhr-attendance-concept-v3";

function load(): Persisted {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Persisted> | null;
    return {
      corrections: Array.isArray(saved?.corrections) ? saved!.corrections : [],
      thresholds: { ...DEFAULT_THRESHOLDS, ...saved?.thresholds },
      filters: (() => {
        const filters = { ...DEFAULT_FILTERS, ...saved?.filters };
        if (!Number.isInteger(filters.month) || filters.month < 0 || filters.month > 11) filters.month = DEFAULT_FILTERS.month;
        if (!FILTER_YEARS.includes(filters.year)) filters.year = DEFAULT_FILTERS.year;
        return filters.preset === "custom" || PERIOD_PRESETS.some(p => p.id === filters.preset) ? filters : { ...filters, preset: "custom" as const }; })(),
      employeeId: typeof saved?.employeeId === "number" ? saved.employeeId : null,
    };
  } catch {
    return { corrections: [], thresholds: DEFAULT_THRESHOLDS, filters: DEFAULT_FILTERS, employeeId: null };
  }
}

export type NewCorrection = Omit<Correction, "id" | "seq" | "batchId">;

/**
 * A drill-down's page-level filter. It narrows only the page it opens, is shown as a
 * visible chip that can be cleared on its own, and is never saved into the global filters.
 */
export type Drill = { label: string; statuses?: DayStatus[]; departments?: string[]; branches?: string[]; categories?: string[] };

/** Where a drill-down should land on the next page. */
export type Focus = {
  drill?: Drill | null;
  registerDate?: string | null;
  /** Opens one employee-day in the register (with the search set to that employee). */
  registerRecordKey?: string | null;
  registerSearch?: string | null;
  exceptionKey?: string | null;
  exceptionType?: string | null;
  calendarDate?: string | null;
  employeeDate?: string | null;
  employeeView?: "timeline" | "report";
};

type Store = {
  engine: Engine;
  filters: Filters;
  setFilters: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
  period: Period;
  population: Population;
  /** Historical records in the period for the filtered population (status filter NOT applied). */
  periodRecords: DayRecord[];
  /** The demonstration date's records for the filtered population. */
  todayRecords: DayRecord[];
  matchesStatus: (record: DayRecord) => boolean;
  thresholds: Thresholds;
  setThresholds: (thresholds: Thresholds) => void;
  corrections: Correction[];
  addCorrections: (items: NewCorrection[], message: string) => void;
  undoBatch: (batchId: string) => void;
  undoLast: () => void;
  resetPrototype: () => void;
  employeeId: number;
  setEmployeeId: (id: number) => void;
  focus: Focus;
  setFocus: (focus: Focus) => void;
  /** Opens a page. A drill-down passes a page-level `drill`; global filters are never changed. */
  go: (page: ConceptPage, focus?: Focus) => void;
  /** The latest simulated action, shown in the confirmation strip with Undo. */
  lastAction: { message: string; batchId: string | null } | null;
  dismissLastAction: () => void;
};

const Context = createContext<Store | null>(null);
export function useConcept() {
  const store = useContext(Context);
  if (!store) throw new Error("useConcept must be used inside the Attendance Concept");
  return store;
}

// The dataset is generated once per page load and shared by every screen.
let datasetCache: ConceptDataset | null = null;

export function ConceptProvider({ onNavigate, loading, children }: { onNavigate: (page: ConceptPage) => void; loading: React.ReactNode; children: React.ReactNode }) {
  const [dataset, setDataset] = useState<ConceptDataset | null>(datasetCache);
  useEffect(() => {
    if (dataset) return;
    // Let the loading message paint before the (synchronous) generation runs.
    const timer = setTimeout(() => { datasetCache = generateDataset(); setDataset(datasetCache); }, 30);
    return () => clearTimeout(timer);
  }, [dataset]);
  if (!dataset) return <>{loading}</>;
  return <ConceptStateProvider dataset={dataset} onNavigate={onNavigate}>{children}</ConceptStateProvider>;
}

function ConceptStateProvider({ dataset, onNavigate, children }: { dataset: ConceptDataset; onNavigate: (page: ConceptPage) => void; children: React.ReactNode }) {
  const initial = useMemo(load, []);
  const [corrections, setCorrections] = useState<Correction[]>(initial.corrections);
  const [thresholds, setThresholdsState] = useState<Thresholds>(initial.thresholds);
  const [filters, setFiltersState] = useState<Filters>(initial.filters);
  const [employeeId, setEmployeeIdState] = useState<number>(initial.employeeId ?? dataset.employees[0].id);
  const [focus, setFocus] = useState<Focus>({});
  const [lastAction, setLastAction] = useState<{ message: string; batchId: string | null } | null>(null);
  const previous = useRef<Engine | undefined>(undefined);

  const engine = useMemo(() => {
    const next = buildEngine(dataset, corrections, thresholds, previous.current);
    previous.current = next;
    return next;
  }, [dataset, corrections, thresholds]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ corrections, thresholds, filters, employeeId })); } catch { /* storage full or blocked: the prototype still works for this visit */ }
  }, [corrections, thresholds, filters, employeeId]);

  const setFilters = useCallback((patch: Partial<Filters>) => setFiltersState(current => {
    const next = { ...current, ...patch };
    const preset = PERIOD_PRESETS.find(item => item.id === next.preset);
    if (patch.preset && preset) { next.from = preset.from; next.to = preset.to; }
    if (patch.from || patch.to) next.preset = "custom";
    if (next.from < PERIOD_START) next.from = PERIOD_START;
    if (next.to > DEMO_DATE) next.to = DEMO_DATE;
    if (next.from > next.to) next.from = next.to;
    return next;
  }), []);

  const period = useMemo(() => ({ from: filters.from, to: filters.to }), [filters.from, filters.to]);
  const population = useMemo(() => ({ departments: filters.departments, branches: filters.branches, categories: filters.categories, employeeIds: filters.employeeIds }), [filters.departments, filters.branches, filters.categories, filters.employeeIds]);
  const periodRecords = useMemo(() => engine.days.filter(record => inHistoricalPeriod(record, period) && record.category !== "not-employed" && inPopulation(engine.employeeById.get(record.employeeId)!, population)), [engine, period, population]);
  const todayRecords = useMemo(() => engine.days.filter(record => record.date === DEMO_DATE && record.category !== "not-employed" && inPopulation(engine.employeeById.get(record.employeeId)!, population)), [engine, population]);
  const matchesStatus = useCallback((record: DayRecord) => !filters.statuses.length || filters.statuses.includes(record.status), [filters.statuses]);

  const addCorrections = useCallback((items: NewCorrection[], message: string) => {
    if (!items.length) return;
    const batchId = `B-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setCorrections(current => {
      const start = current.reduce((max, item) => Math.max(max, item.seq), 0);
      return [...current, ...items.map((item, i) => ({ ...item, id: `${batchId}-${i}`, batchId, seq: start + i + 1 }))];
    });
    setLastAction({ message, batchId });
    toast.success(message, { duration: 3000 });
  }, []);
  const undoBatch = useCallback((batchId: string) => {
    setCorrections(current => current.filter(item => item.batchId !== batchId));
    setLastAction({ message: "Change undone. All figures were recalculated.", batchId: null });
  }, []);
  const undoLast = useCallback(() => {
    setCorrections(current => {
      const last = current.reduce<Correction | null>((latest, item) => (!latest || item.seq > latest.seq ? item : latest), null);
      return last ? current.filter(item => item.batchId !== last.batchId) : current;
    });
    setLastAction({ message: "Last change undone. All figures were recalculated.", batchId: null });
  }, []);
  const resetPrototype = useCallback(() => {
    setCorrections([]);
    setThresholdsState(DEFAULT_THRESHOLDS);
    setFiltersState(DEFAULT_FILTERS);
    setLastAction({ message: "All changes reset: corrections, planner changes and thresholds were cleared.", batchId: null });
  }, []);
  const setThresholds = useCallback((next: Thresholds) => {
    setThresholdsState(next);
    setLastAction({ message: "Attendance thresholds updated. Every figure was recalculated.", batchId: null });
  }, []);

  const go = useCallback((page: ConceptPage, next?: Focus) => {
    setFocus(next ?? {});
    onNavigate(page);
  }, [onNavigate]);

  const value: Store = {
    engine, filters, setFilters, resetFilters: () => setFiltersState(DEFAULT_FILTERS), period, population, periodRecords, todayRecords, matchesStatus,
    thresholds, setThresholds, corrections, addCorrections, undoBatch, undoLast, resetPrototype,
    employeeId, setEmployeeId: setEmployeeIdState, focus, setFocus, go,
    lastAction, dismissLastAction: () => setLastAction(null),
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
