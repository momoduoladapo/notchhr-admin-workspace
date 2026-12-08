// ─── NotchHR Attendance Concept Prototype ─────────────────────────────────────
// Frontend-only presentation prototype at /attendance-concept. Isolated from the
// existing Attendance module, the Employee Module and all master data.

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import {
  CalendarClock, CalendarDays, ChevronRight, History, Inbox, LayoutDashboard, Loader2, RotateCcw, Settings2, ShieldCheck, SlidersHorizontal, TableProperties, Undo2, UserRound, X, BookOpen,
} from "lucide-react";
import { BackButton } from "../components/BackButton";
import { MODULE_THEME_SCOPE, OVERLAY_HOVER_SCOPE } from "../components/interactionTheme";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/ui/dropdown-menu";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { C, type ViewMode } from "../tokens";
import type { Thresholds } from "./data/types";
import { DEFAULT_THRESHOLDS } from "./calc/dayStatus";
import { YESTERDAY } from "./calc/schedule";
import { SNAPSHOT_TEXT, formatClock, formatDate, formatShortDate } from "./calc/format";
import { ConceptProvider, PAGE_FILTERS, useConcept, type ConceptPage } from "./state/conceptStore";
import { runIntegrityChecks, type CheckResult } from "./checks/integrity";
import { toast } from "../lib/toast";
import { INK, TEXT, ViewModeContext, useScreenViewMode } from "./ui/kit";
import { GlobalFilters } from "./ui/GlobalFilters";
import { Overview } from "./pages/Overview";
import { ExceptionsInbox } from "./pages/ExceptionsInbox";
import { Register } from "./pages/Register";
import { CalendarPage } from "./pages/CalendarPage";
import { EmployeePage } from "./pages/EmployeePage";
import { ShiftPlanner } from "./pages/ShiftPlanner";

export const CONCEPT_PAGES: Array<{ id: ConceptPage; label: string; icon: React.ElementType; title: string; description: string }> = [
  { id: "overview", label: "Attendance Overview", icon: LayoutDashboard, title: "Attendance Overview", description: "Today's attendance, what needs attention, and how attendance is going over the selected period." },
  { id: "exceptions", label: "Exceptions Inbox", icon: Inbox, title: "Exceptions Inbox", description: "Attendance issues found in clock records, one row per person per day." },
  { id: "register", label: "Attendance Register", icon: TableProperties, title: "Attendance Register", description: "Every employee's attendance, one row per person per day." },
  { id: "calendar", label: "Attendance Calendar", icon: CalendarDays, title: "Attendance Calendar", description: "Who is working, off, absent or on leave on any day, by department." },
  { id: "employee", label: "Employee Timeline", icon: UserRound, title: "Employee Timeline & Shift Report", description: "One person's attendance history and monthly shift report." },
  { id: "planner", label: "Shift Planner", icon: CalendarClock, title: "Shift Planner", description: "Plan who works which shift in the coming weeks." },
];
/** Old addresses (the former Command Centre and Insights pages) open the Attendance Overview. */
export const conceptPageFromPath = (path: string): ConceptPage => {
  const slug = path.split("/").filter(Boolean)[1];
  return CONCEPT_PAGES.find(page => page.id === slug)?.id ?? "overview";
};

function ThresholdsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { thresholds, setThresholds } = useConcept();
  const [draft, setDraft] = useState<Thresholds>(thresholds);
  const [error, setError] = useState("");
  useEffect(() => { if (open) { setDraft(thresholds); setError(""); } }, [open, thresholds]);
  const fields: Array<[keyof Thresholds, string, string, number]> = [
    ["graceMinutes", "Lateness grace period", "minutes after shift start", 60],
    ["earlyDepartureMinutes", "Early departure threshold", "minutes before shift end", 120],
    ["overtimeMinutes", "Overtime threshold", "minutes above scheduled net hours", 240],
    ["undertimeMinutes", "Undertime threshold", "minutes below scheduled net hours", 240],
    ["missingClockOutHours", "Missing clock-out threshold", "hours after shift end (today)", 24],
  ];
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (fields.some(([key, , , max]) => !Number.isInteger(draft[key]) || draft[key] < 0 || draft[key] > max)) return setError("Enter whole numbers within the allowed ranges.");
    setThresholds(draft);
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[16px]">Attendance thresholds</DialogTitle>
          <DialogDescription className="text-[12px]">Changing a threshold recalculates every figure.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-3" noValidate>
          {fields.map(([key, label, unit, max]) => (
            <div key={key} className="grid grid-cols-[1fr_96px] items-center gap-3">
              <Label htmlFor={`threshold-${key}`} className="text-[12px] leading-snug">{label}<span className="block text-[12px] font-normal" style={{ color: TEXT }}>{unit} (0–{max})</span></Label>
              <Input id={`threshold-${key}`} type="number" min={0} max={max} value={draft[key]} onChange={event => setDraft(current => ({ ...current, [key]: Number(event.target.value) }))} className="text-[13px]" />
            </div>
          ))}
          {error && <p className="text-[12px] text-destructive" role="alert">{error}</p>}
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => setDraft(DEFAULT_THRESHOLDS)}>Restore defaults</Button>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Apply</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RulesDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { thresholds } = useConcept();
  const rule = (title: string, body: React.ReactNode) => <div><h3 className="text-[13px] font-semibold" style={{ color: INK }}>{title}</h3><div className="mt-1 text-[12px] leading-relaxed" style={{ color: C.tertiary }}>{body}</div></div>;
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-[16px]">How figures are calculated</DialogTitle>
          <DialogDescription className="text-[12px]">Every screen reads one calculation layer, so the same employee-day always has the same status everywhere.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          {rule("1. One status per employee per day, decided in this order", <ol className="list-decimal space-y-0.5 pl-5">
            <li><b>Not employed</b> (before joining, after leaving, or inactive): excluded.</li>
            <li><b>Unscheduled</b> (no shift assignment): excluded from rates; any work is recorded as unscheduled work, with no lateness, overtime or undertime.</li>
            <li><b>Public holiday</b>: not expected; work is holiday work.</li>
            <li><b>Rest day</b> in the shift pattern: not expected; work is rest-day work.</li>
            <li><b>Approved full-day leave</b>: not expected, shown as On leave. Pending or declined leave does not excuse an absence.</li>
            <li><b>Scheduled working day</b>: On time, Late or Absent (today: Not yet due or Not clocked in).</li>
          </ol>)}
          {rule(`2. Rates (historical days only, up to ${formatShortDate(YESTERDAY)})`, <>
            <p><b>Expected</b> = scheduled, employed working days that are not holidays, rest days, approved leave or excused absences. <b>Expected = On time + Late + Absent</b>, always.</p>
            <p>Attendance rate = (On time + Late) ÷ Expected · Punctuality = On time ÷ (On time + Late) · Absence rate = Absent ÷ Expected · Average working hours = completed hours ÷ completed attendance days · Average lateness = late minutes ÷ late arrivals. With no denominator the figure shows “—”.</p>
          </>)}
          {rule("3. Hours and sessions", <p>Worked hours are the sum of completed sessions; gaps between sessions are breaks. An open session adds no hours until corrected, and blocks early-departure, overtime and undertime for that day. Scheduled net hours = shift length − unpaid break. Overnight work belongs to the date the shift started.</p>)}
          {rule("4. Flags (independent of the status)", <p>Late: first clock-in more than {thresholds.graceMinutes} min after start (lateness counted from the start). Early departure: last clock-out more than {thresholds.earlyDepartureMinutes} min before end. Overtime: worked − scheduled net above {thresholds.overtimeMinutes} min (holiday and rest-day work count in full). Undertime: scheduled net − worked above {thresholds.undertimeMinutes} min. Missing clock-out: an open session on a past day, or today more than {thresholds.missingClockOutHours} h after shift end.</p>)}
          {rule(`5. Today (${SNAPSHOT_TEXT} Lagos time)`, <p>Today is reported separately and never counted as history. Expected today = On time + Late + Not clocked in + Not yet due.</p>)}
          {rule("6. Corrections", <p>A correction changes the underlying session or classification, then every figure is recalculated. Figures are never edited directly. Excusing an absence removes it from Expected and Absent together. Shift planner changes apply from tomorrow only and never rewrite history.</p>)}
        </div>
        <DialogFooter><Button type="button" onClick={onClose}>Close</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function HistoryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { corrections, engine, undoBatch } = useConcept();
  const batches = useMemo(() => {
    const map = new Map<string, typeof corrections>();
    corrections.forEach(item => map.set(item.batchId, [...(map.get(item.batchId) ?? []), item]));
    return [...map.values()].sort((a, b) => b[0].seq - a[0].seq);
  }, [corrections]);
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-[16px]">Change history</DialogTitle>
          <DialogDescription className="text-[12px]">Corrections and planner changes, newest first.</DialogDescription>
        </DialogHeader>
        {batches.length === 0 ? <p className="text-[12px]" style={{ color: TEXT }}>No changes yet.</p> : (
          <ul className="grid gap-2">
            {batches.map(batch => {
              const first = batch[0];
              const employee = engine.employeeById.get(first.employeeId);
              return (
                <li key={first.batchId} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
                  <div className="min-w-0 text-[12px]" style={{ color: C.tertiary }}>
                    <div className="font-semibold" style={{ color: INK }}>{first.kind}{batch.length > 1 ? ` × ${batch.length}` : ""}</div>
                    <div>{batch.length > 1 ? `${new Set(batch.map(item => item.employeeId)).size} employees` : `${employee?.name} · ${formatDate(first.date)}`}{first.kind !== "Shift planner change" && first.before !== undefined && first.after !== undefined && batch.length === 1 ? ` · ${formatClock(first.before ?? null)} → ${formatClock(first.after ?? null)}` : ""}{first.kind === "Shift planner change" && batch.length === 1 ? ` · ${first.plannerBefore ?? "pattern"} → ${first.plannerAfter ?? "pattern"}` : ""}</div>
                    <div style={{ color: TEXT }}>Reason: {first.reason}</div>
                  </div>
                  <Button type="button" size="sm" variant="outline" className="h-8 flex-shrink-0 text-[12px]" onClick={() => undoBatch(first.batchId)}><Undo2 /> Undo</Button>
                </li>
              );
            })}
          </ul>
        )}
        <DialogFooter><Button type="button" onClick={onClose}>Close</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Shell({ page, onPageChange, viewMode, navigationPreference, navigationControl }: { page: ConceptPage; onPageChange: (page: ConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode }) {
  const { corrections, undoLast, resetPrototype, lastAction, dismissLastAction, undoBatch, setFocus } = useConcept();
  const routerNavigate = useNavigate();
  const [dialog, setDialog] = useState<"rules" | "thresholds" | "history" | "reset" | "checks" | null>(null);
  const { engine } = useConcept();
  const [checking, setChecking] = useState(false);
  const [failedChecks, setFailedChecks] = useState<CheckResult[]>([]);
  // Runs the real integrity checks and reports the outcome briefly. Details are kept for troubleshooting only.
  const runChecks = () => {
    setChecking(true);
    setTimeout(() => {
      const results = runIntegrityChecks(engine, { deep: true, corrections });
      const failed = results.filter(result => !result.pass);
      setFailedChecks(failed);
      setChecking(false);
      if (!failed.length) toast.success(`Data checks passed. All ${results.length} checks agree with the attendance records.`, { duration: 4000 });
      else toast.error(`${failed.length} data check${failed.length > 1 ? "s" : ""} found a problem. Undo your recent changes or reset all changes, then run the checks again. Details are in Settings.`, { duration: 9000 });
    }, 30);
  };
  const filterKeys = PAGE_FILTERS[page];
  const sidebarFilters = navigationPreference === "sidebar" && filterKeys.length > 0;
  const bandFilters = navigationPreference === "horizontal" && filterKeys.length > 0;
  const isMobile = viewMode === "mobile";
  const meta = CONCEPT_PAGES.find(item => item.id === page)!;
  const navItems: NavigationItem[] = CONCEPT_PAGES.map(({ id, label, icon }) => ({ id, label, icon }));
  // Choosing a page from the menu starts it fresh: any drill-down filter from another page is dropped.
  const navigate = (id: string) => { setFocus({}); onPageChange(id as ConceptPage); };

  // Global filters stay fixed at the top and tuck away while scrolling down, as on the Employee Overview.
  const [filtersVisible, setFiltersVisible] = useState(true);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const filterRegionRef = useRef<HTMLDivElement>(null);
  const keyboardFilterFocusRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const scrollDistanceRef = useRef(0);
  const scrollDirectionRef = useRef<"up" | "down">("up");
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => { setFiltersVisible(true); mainRef.current?.scrollTo({ top: 0 }); lastScrollTopRef.current = 0; }, [page]);
  const handleScroll = (event: React.UIEvent<HTMLElement>) => {
    const currentScrollTop = event.currentTarget.scrollTop;
    const delta = currentScrollTop - lastScrollTopRef.current;
    if (Math.abs(delta) < 1) return;
    const direction = delta > 0 ? "down" : "up";
    if (direction !== scrollDirectionRef.current) { scrollDirectionRef.current = direction; scrollDistanceRef.current = 0; }
    scrollDistanceRef.current += Math.abs(delta);
    lastScrollTopRef.current = currentScrollTop;
    if (currentScrollTop <= 8) { setFiltersVisible(true); scrollDistanceRef.current = 0; return; }
    if (scrollDistanceRef.current < 20) return;
    if (direction === "up") setFiltersVisible(true);
    else {
      const focusInsideFilters = keyboardFilterFocusRef.current && (filterRegionRef.current?.contains(document.activeElement) ?? false);
      if (!filterPopoverOpen && !focusInsideFilters) setFiltersVisible(false);
    }
    scrollDistanceRef.current = 0;
  };

  const Page = { overview: Overview, exceptions: ExceptionsInbox, register: Register, calendar: CalendarPage, employee: EmployeePage, planner: ShiftPlanner }[page];
  return (
    <ViewModeContext.Provider value={viewMode}>
      <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={navItems} menuLabel="Attendance"
        sidebarFooter={sidebarFilters ? <div className={`font-['Poppins'] ${MODULE_THEME_SCOPE}`}><GlobalFilters keys={filterKeys} layout="sidebar" /></div> : undefined}>
        <div className={`flex h-full flex-col overflow-hidden font-['Poppins'] ${MODULE_THEME_SCOPE}`} style={{ background: C.bg, color: C.tertiary400 }}>
          {/* Header bar: Employee Overview pattern */}
          <div className={`${isMobile ? "px-3" : "px-6"} flex-shrink-0 border-b border-border bg-white py-2`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <BackButton showLabel className="mr-1" />
                {page === "overview" ? (
                  <><Button type="button" variant="ghost" size="sm" onClick={() => routerNavigate("/dashboard")}>Dashboard</Button><ChevronRight className="size-3" /><strong className="text-[13px]">Attendance</strong></>
                ) : (
                  <><Button type="button" variant="ghost" size="sm" onClick={() => onPageChange("overview")}>Attendance</Button><ChevronRight className="size-3" /><strong className="text-[13px]">{meta.label}</strong></>
                )}
              </div>
              {navigationControl}
            </div>
            {navigationPreference === "horizontal" && <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={navItems} />}
          </div>

          {/* Global filters (horizontal navigation): fixed band that tucks away while scrolling down, Employee Overview pattern */}
          {bandFilters && <div ref={filterRegionRef} className="grid flex-shrink-0 transition-[grid-template-rows,opacity] duration-300 ease-out"
            style={{ gridTemplateRows: filtersVisible ? "1fr" : "0fr", opacity: filtersVisible ? 1 : 0 }}
            onFocusCapture={() => setFiltersVisible(true)}
            onPointerDownCapture={() => { keyboardFilterFocusRef.current = false; }}
            onKeyDownCapture={() => { keyboardFilterFocusRef.current = true; }}
            onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) keyboardFilterFocusRef.current = false; }}>
            <div className="min-h-0 overflow-hidden">
              <div className={`${isMobile ? "px-3" : "px-6"} border-b border-border bg-white py-3`}>
                <div className="mx-auto w-full max-w-[1440px]"><GlobalFilters keys={filterKeys} layout="band" onPopoverOpenChange={setFilterPopoverOpen} /></div>
              </div>
            </div>
          </div>}

          <main ref={mainRef} className={`${isMobile ? "p-3" : "p-5"} flex-1 overflow-y-auto`} onScroll={handleScroll} aria-label={meta.title}>
            <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-5">
              {/* Internal note: people come from the employee records; shifts, clock-ins and requests are generated
                  for a fixed snapshot (25 Nov 2026, 14:30) in data/generate.ts and are not the Attendance module's records. */}
              {lastAction && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-[12px]" role="status" aria-live="polite">
                  <span><b>{lastAction.message}</b></span>
                  <span className="flex items-center gap-1">
                    {lastAction.batchId && <Button type="button" size="sm" variant="outline" className="h-7" onClick={() => undoBatch(lastAction.batchId!)}><Undo2 /> Undo</Button>}
                    <Button type="button" size="icon" variant="ghost" className="size-7" aria-label="Dismiss" onClick={dismissLastAction}><X /></Button>
                  </span>
                </div>
              )}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className={`${page === "overview" ? "text-[20px]" : "text-[18px]"} font-bold`} style={{ color: C.tertiary400 }}>{meta.title}</h1>
                  <p className={`mt-1 max-w-4xl ${page === "overview" ? "text-[12px]" : "text-[11px]"}`} style={{ color: C.tertiary400 }}>{meta.description}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setDialog("rules")}><BookOpen /> How figures are calculated</Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setDialog("history")}><History /> History ({corrections.length})</Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button type="button" variant="outline" size="sm" aria-label="Attendance settings"><SlidersHorizontal /> Settings</Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className={`w-60 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
                      <DropdownMenuItem className="text-[12px]" onSelect={() => setDialog("thresholds")}><SlidersHorizontal /> Attendance thresholds</DropdownMenuItem>
                      <DropdownMenuItem className="text-[12px]" disabled={checking} onSelect={runChecks}>{checking ? <Loader2 className="animate-spin" /> : <ShieldCheck />} Run data checks</DropdownMenuItem>
                      {failedChecks.length > 0 && <DropdownMenuItem className="text-[12px]" onSelect={() => setDialog("checks")}><ShieldCheck /> Data check details</DropdownMenuItem>}
                      <DropdownMenuItem className="text-[12px]" disabled={!corrections.length} onSelect={undoLast}><Undo2 /> Undo last change</DropdownMenuItem>
                      <DropdownMenuItem className="text-[12px]" onSelect={() => setDialog("reset")}><RotateCcw /> Reset all changes</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <Page viewMode={viewMode} />
            </div>
          </main>
        </div>
      </EmployeeNavigationShell>
      <RulesDialog open={dialog === "rules"} onClose={() => setDialog(null)} />
      <ThresholdsDialog open={dialog === "thresholds"} onClose={() => setDialog(null)} />
      <HistoryDialog open={dialog === "history"} onClose={() => setDialog(null)} />
      <Dialog open={dialog === "checks"} onOpenChange={next => { if (!next) setDialog(null); }}>
        <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-[16px]">Data check details</DialogTitle>
            <DialogDescription className="text-[12px]">For troubleshooting. These checks recalculate every figure from the attendance records and compare the results.</DialogDescription>
          </DialogHeader>
          <ul className="grid gap-2">{failedChecks.map(check => <li key={check.name} className="rounded-lg border border-border p-3 text-[12px]" style={{ color: TEXT }}><b className="block">{check.name}</b>{check.detail}</li>)}</ul>
          <DialogFooter><Button type="button" onClick={() => setDialog(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={dialog === "reset"} onOpenChange={next => { if (!next) setDialog(null); }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[16px]">Reset all changes?</DialogTitle>
            <DialogDescription className="text-[12px]">Clears every correction, planner change and threshold change and restores the original attendance records.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button type="button" onClick={() => { resetPrototype(); setDialog(null); }}><Settings2 /> Reset all changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ViewModeContext.Provider>
  );
}

export function ConceptModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: { page: ConceptPage; onPageChange: (page: ConceptPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode }) {
  const viewMode = useScreenViewMode(previewViewMode);
  return (
    <ConceptProvider onNavigate={onPageChange} loading={
      <div className="flex h-full items-center justify-center gap-2 font-['Poppins'] text-[13px]" style={{ color: TEXT }} role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Preparing attendance data…
      </div>
    }>
      <Shell page={page} onPageChange={onPageChange} viewMode={viewMode} navigationPreference={navigationPreference} navigationControl={navigationControl} />
    </ConceptProvider>
  );
}
