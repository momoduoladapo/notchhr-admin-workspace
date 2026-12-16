// Attendance Issues (replaces the earlier Exceptions page): find, investigate and resolve attendance problems.
// Issues come from the attendance records (calc/issues.ts). Reviews (status, notes, explanation, decision and a
// history of every action) are saved in this browser (state/issueReviews.tsx). Attendance corrections use the
// existing correction flow, so every figure is recalculated and the change can be undone.
// Reviewing an issue opens its own page (/attendance-concept/attendance-issues/review/<issue>). Unfinished entries on
// that page (notes, explanation, decision details, resolution) are auto-saved as a draft and restored on return; the
// draft is removed when the issue is resolved or the reviewer discards it. Saved actions go to the review history.
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, ClipboardCheck, Eye, SearchCheck, Trash2 } from "lucide-react";
import { CardTip } from "../../components/CardTip";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { TableCell, TableRow } from "../../components/ui/table";
import { type ViewMode } from "../../tokens";
import { DataTable, SearchBox, StatusPill, TablePagination, cellText, usePagination } from "../../attendance/attendanceUi";
import { RowActions } from "../../attendance/AttendanceListPage";
import { ISSUE_MEANING, ISSUE_TYPES, actualText, deriveIssues, scheduledText, type AttendanceIssue, type IssueType } from "../calc/issues";
import { MONTHS_LONG, formatDate, formatDuration, formatShortDate } from "../calc/format";
import { DEMO_DATE, PERIOD_START } from "../calc/schedule";
import { shiftLabel } from "../data/shifts";
import { useConcept } from "../state/conceptStore";
import { ISSUE_STATUSES, useIssueReviews, type IssueStatus } from "../state/issueReviews";
import { CORRECTION_LABEL, CorrectionDialog, correctionKinds, type CorrectionDraft } from "../ui/CorrectionDialog";
import { Card, Kpi, KpiGrid, TEXT } from "../ui/kit";
import { SaveIndicator, hasDraft, useDraft } from "../state/drafts";

const ALL = "__all__";
type Row = AttendanceIssue & { status: IssueStatus; cleared: boolean };
const toneOf = (status: IssueStatus) => (status === "Resolved" ? "success" : status === "Open" ? "warning" : "neutral") as "success" | "warning" | "neutral";
const months = (() => {
  const list: string[] = [];
  for (let month = PERIOD_START.slice(0, 7); month <= DEMO_DATE.slice(0, 7);) {
    list.push(month);
    const [y, m] = month.split("-").map(Number);
    month = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  }
  return list.reverse();
})();
const monthLabel = (month: string) => `${MONTHS_LONG[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`;
const stamp = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

type DecisionChoice = "accept" | "warning" | "escalate" | "correct" | "none";
const DECISION_OPTIONS: Array<{ value: DecisionChoice; label: string }> = [
  { value: "accept", label: "Accept the employee's explanation" },
  { value: "warning", label: "Record a warning" },
  { value: "escalate", label: "Escalate" },
  { value: "correct", label: "Correct the attendance record" },
  { value: "none", label: "No further action" },
];

/** The review page's unsaved entries, kept as an auto-saved draft. */
type ReviewDraft = { note: string; explanation: string; choice: DecisionChoice | ""; warning: string; escalateTo: string; escalateReason: string; excuse: boolean; resolution: string; reopenReason: string; correction?: CorrectionDraft | null };
const draftKey = (issueKey: string) => `issue-review:${issueKey}`;

/** Every issue row: current issues from the records, plus reviewed issues the records no longer show. */
export function useIssueRows(): Row[] {
  const { engine } = useConcept();
  const { reviews } = useIssueReviews();
  const derived = useMemo(() => deriveIssues(engine), [engine]);
  return useMemo(() => {
    const keys = new Set(derived.map(issue => issue.key));
    const current = derived.map(issue => ({ ...issue, status: reviews[issue.key]?.status ?? "Open", cleared: false }));
    const cleared = Object.values(reviews).filter(review => !keys.has(review.key)).map(review => ({ ...review.snapshot, status: review.status, cleared: true }));
    return [...current, ...cleared].sort((a, b) => b.date.localeCompare(a.date) || ISSUE_TYPES.indexOf(a.type) - ISSUE_TYPES.indexOf(b.type));
  }, [derived, reviews]);
}

function Field({ id, label, info, required, error, children }: { id: string; label: string; info?: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center gap-1"><Label htmlFor={id} className="text-[12px]">{label}{required && <span aria-hidden="true" className="text-destructive">*</span>}</Label>{info && <CardTip label={label}>{info}</CardTip>}</div>
      {children}
      {error && <span className="text-[11px] text-destructive" role="alert">{error}</span>}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex justify-between gap-4 py-1"><span>{label}</span><span className="text-right font-semibold">{value}</span></div>;
}

/** The review page: attendance record, issue, notes, explanation, decision, outcome and history. */
export function IssueReviewPage({ issueKey, onBack, viewMode }: { issueKey: string; onBack: () => void; viewMode: ViewMode }) {
  const rows = useIssueRows();
  const row = rows.find(item => item.key === issueKey) ?? null;
  if (!row) {
    return (
      <Card>
        <div className="grid justify-items-start gap-3 py-6 text-[13px]" style={{ color: TEXT }}>
          <p className="font-semibold">This attendance issue could not be found.</p>
          <p className="text-[12px]">It may no longer appear in the attendance records. Go back to Attendance Issues to choose another issue.</p>
          <Button type="button" variant="outline" size="sm" onClick={onBack}><ArrowLeft /> Back to Attendance Issues</Button>
        </div>
      </Card>
    );
  }
  return <IssueReview key={row.key} row={row} onBack={onBack} viewMode={viewMode} />;
}

function IssueReview({ row, onBack, viewMode }: { row: Row; onBack: () => void; viewMode: ViewMode }) {
  const { engine, corrections, addCorrections } = useConcept();
  const { reviews, act } = useIssueReviews();
  const review = reviews[row.key];
  const status: IssueStatus = review?.status ?? "Open";
  const record = engine.byKey.get(`${row.employeeId}|${row.date}`) ?? null;
  const employee = engine.employeeById.get(row.employeeId);
  const savedExplanation = review?.explanation ?? "";
  const initial = useCallback((): ReviewDraft => ({ note: "", explanation: savedExplanation, choice: "", warning: "", escalateTo: "", escalateReason: "", excuse: false, resolution: "", reopenReason: "" }), [savedExplanation]);
  const isEmpty = (d: ReviewDraft) => !d.note.trim() && d.explanation.trim() === savedExplanation.trim() && !d.choice && !d.warning.trim() && !d.escalateTo.trim() && !d.escalateReason.trim() && !d.excuse && !d.resolution.trim() && !d.reopenReason.trim() && !d.correction;
  const draft = useDraft<ReviewDraft>(draftKey(row.key), initial, isEmpty);
  const { note, explanation, choice, warning, escalateTo, escalateReason, excuse, resolution, reopenReason } = draft.value;
  // Each setter updates the draft with a functional update, so several in a row all apply.
  const set = (patch: Partial<ReviewDraft>) => draft.setValue(current => ({ ...current, ...patch }));
  const setNote = (v: string) => set({ note: v }), setExplanation = (v: string) => set({ explanation: v }), setChoice = (v: DecisionChoice | "") => set({ choice: v }), setWarning = (v: string) => set({ warning: v });
  const setEscalateTo = (v: string) => set({ escalateTo: v }), setEscalateReason = (v: string) => set({ escalateReason: v }), setExcuse = (v: boolean) => set({ excuse: v }), setResolution = (v: string) => set({ resolution: v }), setReopenReason = (v: string) => set({ reopenReason: v });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [correcting, setCorrecting] = useState(false);
  const [pending, setPending] = useState<number | null>(null);

  // A correction is only logged once it has actually been saved (the corrections list grew).
  useEffect(() => {
    if (pending === null || !row || corrections.length <= pending) return;
    const latest = corrections.reduce((a, b) => (b.seq > a.seq ? b : a));
    if (latest.employeeId === row.employeeId && latest.date === row.date && latest.kind !== "Shift planner change") {
      act(row, "Attendance corrected", `${CORRECTION_LABEL[latest.kind as keyof typeof CORRECTION_LABEL] ?? latest.kind}. Reason: ${latest.reason}`, { decision: "Attendance corrected" });
    }
    setPending(null);
  }, [corrections]); // eslint-disable-line react-hooks/exhaustive-deps

  const fail = (next: Record<string, string>) => { setErrors(next); return Object.keys(next).length > 0; };
  const canCorrect = record ? correctionKinds(record).length > 0 : false;
  const canExcuse = record?.status === "Absent";

  const addNote = () => { if (fail(note.trim().length < 5 ? { note: "Enter a note of at least 5 characters." } : {})) return; act(row, "Investigation note added", note.trim()); setNote(""); };
  const saveExplanation = () => { if (fail(explanation.trim().length < 5 ? { explanation: "Enter the employee's explanation (at least 5 characters)." } : {})) return; act(row, review?.explanation ? "Employee explanation updated" : "Employee explanation recorded", explanation.trim(), { explanation: explanation.trim() }); set({ explanation: explanation.trim() }); };
  const applyDecision = () => {
    if (!choice) return void fail({ choice: "Choose a decision." });
    if (choice === "accept") {
      if (!review?.explanation) return void fail({ choice: "Record the employee's explanation before accepting it." });
      if (excuse && canExcuse && record) addCorrections([{ kind: "Excuse absence", employeeId: row.employeeId, date: row.date, reason: review.explanation }], `Absence excused: ${employee?.name}, ${formatDate(row.date)}`);
      act(row, "Explanation accepted", excuse && canExcuse ? "The absence was excused; attendance figures were recalculated." : review.explanation, { decision: "Explanation accepted" });
    } else if (choice === "warning") {
      if (fail(warning.trim().length < 5 ? { warning: "Describe the warning (at least 5 characters)." } : {})) return;
      act(row, "Warning recorded", warning.trim(), { decision: "Warning recorded" }); setWarning("");
    } else if (choice === "escalate") {
      const next: Record<string, string> = {};
      if (escalateTo.trim().length < 2) next.escalateTo = "Enter who the issue is escalated to.";
      if (escalateReason.trim().length < 5) next.escalateReason = "Enter the reason (at least 5 characters).";
      if (fail(next)) return;
      act(row, `Escalated to ${escalateTo.trim()}`, escalateReason.trim(), { decision: "Escalated", escalatedTo: escalateTo.trim(), status: "Under Review" }); setEscalateTo(""); setEscalateReason("");
    } else if (choice === "correct") {
      setPending(corrections.length); setCorrecting(true); return;
    } else {
      act(row, "Decision: no further action", undefined, { decision: "No further action" });
    }
    set({ choice: "", excuse: false }); setErrors({});
  };
  const keepUnderReview = () => { act(row, "Kept under review", resolution.trim() || undefined, { status: "Under Review" }); setResolution(""); };
  const resolve = () => {
    const next: Record<string, string> = {};
    if (!review?.decision) next.resolution = "Apply a decision before resolving the issue.";
    else if (resolution.trim().length < 5) next.resolution = "Enter a resolution note (at least 5 characters).";
    if (fail(next)) return;
    act(row, "Issue resolved", resolution.trim(), { status: "Resolved", resolution: resolution.trim() });
    // Completed: the draft is no longer needed.
    draft.clear();
  };
  const reopen = () => { if (fail(reopenReason.trim().length < 5 ? { reopen: "Enter why the issue is reopened (at least 5 characters)." } : {})) return; act(row, "Issue reopened", reopenReason.trim(), { status: "Under Review", resolution: null }); setReopenReason(""); };

  const desktop = viewMode === "desktop";
  const unsaved = !isEmpty(draft.value);
  const discard = () => { draft.clear(); setErrors({}); };
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4" role="region" aria-label="Issue review">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="grid gap-1">
                <Button type="button" variant="ghost" size="sm" className="-ml-2 w-fit text-[12px]" onClick={onBack}><ArrowLeft /> Back to Attendance Issues</Button>
                <h2 className="flex flex-wrap items-center gap-2 text-[16px] font-semibold" style={{ color: TEXT }}>{row.type} <CardTip label="this issue">One problem for one person on one day. Read what happened, choose what to do, then finish it. What you type is saved for you.</CardTip> <StatusPill tone={toneOf(status)}>{status}</StatusPill></h2>
                <p className="text-[12px]" style={{ color: TEXT }}>{employee?.name ?? "Unknown employee"} · {employee?.department} · {formatDate(row.date, true)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SaveIndicator status={draft.status} savedAt={draft.savedAt} onRetry={draft.retry} />
                {unsaved && <Button type="button" variant="ghost" size="sm" className="text-[12px]" onClick={discard}><Trash2 /> Discard draft</Button>}
              </div>
            </div>
            {draft.restoredAt && unsaved && <p className="mt-2 rounded-md bg-muted px-3 py-2 text-[12px]" style={{ color: TEXT }} role="note">Your unfinished review was restored. Entries stay saved as a draft on this device until you apply them, resolve the issue or discard the draft.</p>}
          </Card>
          <div className="grid gap-4" style={{ gridTemplateColumns: desktop ? "minmax(0, 1fr) minmax(0, 1fr)" : "minmax(0, 1fr)" }}>
            <div className="grid content-start gap-4">
              <section aria-label="Issue" className="rounded-xl border border-border bg-white p-4 text-xs" style={{ color: TEXT }}>
                <h3 className="mb-1 text-[13px] font-semibold">Issue <CardTip label="Issue">What went wrong, and how we noticed it.</CardTip></h3>
                <p className="mb-2">{row.detail}</p>
                <p className="text-[11px]">{ISSUE_MEANING[row.type]}</p>
                {row.cleared && <p className="mt-2 text-[11px] font-semibold">The attendance record no longer shows this issue (for example, after a correction). Its review and history are kept.</p>}
              </section>
              <section aria-label="Attendance record" className="rounded-xl border border-border bg-white p-4 text-xs" style={{ color: TEXT }}>
                <h3 className="mb-1 text-[13px] font-semibold">Attendance record <CardTip label="Attendance record">This person’s work day: when they should have worked, and when they really came and left.</CardTip></h3>
                {record ? (
                  <>
                    <Detail label="Staff ID" value={employee?.staffId ?? "—"} />
                    <Detail label="Shift" value={record.shift ? shiftLabel(record.shift) : record.holidayName ? `Public holiday (${record.holidayName})` : "No shift"} />
                    <Detail label="Scheduled Time" value={scheduledText(record)} />
                    <Detail label="Actual Time" value={actualText(record)} />
                    <Detail label="Day Status" value={record.leaveType ? `${record.status} (${record.leaveType})` : record.status} />
                    <Detail label="Total Time Worked" value={record.workedMinutes > 0 ? formatDuration(record.workedMinutes) : "—"} />
                    <Detail label="Late By" value={record.lateMinutes > 0 ? formatDuration(record.lateMinutes) : "—"} />
                    <Detail label="Left Early By" value={record.flags.earlyDeparture ? formatDuration(record.earlyMinutes) : "—"} />
                    {record.corrected && <Detail label="Corrections" value="This day has been corrected" />}
                    {record.sessions.length > 0 && (
                      <ul className="mt-2 grid gap-1 border-t border-border pt-2" aria-label="Clock-ins">
                        {record.sessions.map(session => <li key={session.id} className="flex justify-between gap-4"><span>{actualText({ ...record, firstIn: session.inAt, lastOut: session.outAt, hasOpenSession: session.outAt === null })}</span><span>{session.source}</span></li>)}
                      </ul>
                    )}
                  </>
                ) : <p>No attendance record was found for this day.</p>}
              </section>
              <section aria-label="History" className="rounded-xl border border-border bg-white p-4 text-xs" style={{ color: TEXT }}>
                <h3 className="mb-2 text-[13px] font-semibold">History <CardTip label="History">Everything people have done about this problem. The newest one is at the top.</CardTip></h3>
                {review?.history.length ? (
                  <ol className="grid gap-2">
                    {[...review.history].reverse().map(entry => (
                      <li key={entry.id} className="border-l-2 border-border pl-3">
                        <span className="block font-semibold">{entry.action}</span>
                        {entry.detail && <span className="block whitespace-pre-wrap">{entry.detail}</span>}
                        <span className="block text-[11px]">{entry.by} · {stamp(entry.at)}</span>
                      </li>
                    ))}
                  </ol>
                ) : <p>No actions yet. Every note, explanation, decision and status change is listed here.</p>}
              </section>
            </div>

            <div className="grid content-start gap-4">
              <section aria-label="Investigation notes" className="grid gap-2 rounded-xl border border-border bg-white p-4">
                <Field id="issue-note" label="Investigation note" info="Write what you found out, like who you spoke to. Press Add Note to keep it." error={errors.note}>
                  <Textarea id="issue-note" value={note} onChange={event => setNote(event.target.value)} placeholder="e.g. Checked the terminal log with the branch manager" className="min-h-16 text-xs" maxLength={500} />
                </Field>
                <div className="flex justify-end"><Button type="button" size="sm" variant="outline" onClick={addNote}>Add Note</Button></div>
              </section>
              <section aria-label="Employee explanation" className="grid gap-2 rounded-xl border border-border bg-white p-4">
                <Field id="issue-explanation" label="Employee's explanation" info="Write what the person said happened, in their own words. Then press the button below to keep it." error={errors.explanation}>
                  <Textarea id="issue-explanation" value={explanation} onChange={event => setExplanation(event.target.value)} placeholder="What the employee said happened" className="min-h-16 text-xs" maxLength={500} />
                </Field>
                <div className="flex justify-end"><Button type="button" size="sm" variant="outline" onClick={saveExplanation}>{review?.explanation ? "Update Explanation" : "Record Explanation"}</Button></div>
              </section>

              {status !== "Resolved" ? (
                <>
                  <section aria-label="Decision" className="grid gap-3 rounded-xl border border-border bg-white p-4">
                    <Field id="issue-decision" label="Decision" info="Choose what to do about this problem. Then press the button below." error={errors.choice}>
                      <Select value={choice} onValueChange={value => { setChoice(value as DecisionChoice); setErrors({}); }}>
                        <SelectTrigger id="issue-decision" className="h-9 w-full text-xs"><SelectValue placeholder="Choose a decision" /></SelectTrigger>
                        <SelectContent className="z-[9500]">
                          {DECISION_OPTIONS.filter(option => option.value !== "correct" || canCorrect).map(option => <SelectItem key={option.value} value={option.value} className="text-xs">{option.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </Field>
                    {choice === "accept" && (
                      <div className="grid gap-2 text-xs" style={{ color: TEXT }}>
                        <p>{review?.explanation ? <>Accepting: “{review.explanation}”</> : "Record the employee's explanation first."}</p>
                        {canExcuse && <label className="flex items-center gap-2"><Checkbox checked={excuse} onCheckedChange={value => setExcuse(value === true)} aria-label="Also excuse the absence" /> Also excuse the absence (it stops counting as an absence; figures are recalculated)</label>}
                      </div>
                    )}
                    {choice === "warning" && (
                      <Field id="issue-warning" label="Warning details" required error={errors.warning}>
                        <Textarea id="issue-warning" value={warning} onChange={event => setWarning(event.target.value)} placeholder="e.g. Verbal warning given about repeated late arrivals" className="min-h-16 text-xs" maxLength={500} />
                        <span className="text-[11px]" style={{ color: TEXT }}>The warning is recorded in this issue's history. Nothing is sent to the employee.</span>
                      </Field>
                    )}
                    {choice === "escalate" && (
                      <div className="grid gap-3">
                        <Field id="issue-escalate-to" label="Escalate to" required error={errors.escalateTo}>
                          <Input id="issue-escalate-to" value={escalateTo} onChange={event => setEscalateTo(event.target.value)} placeholder="e.g. Head of Department" className="h-9 text-xs" maxLength={80} />
                        </Field>
                        <Field id="issue-escalate-reason" label="Reason" required error={errors.escalateReason}>
                          <Textarea id="issue-escalate-reason" value={escalateReason} onChange={event => setEscalateReason(event.target.value)} className="min-h-16 text-xs" maxLength={500} />
                        </Field>
                        <span className="text-[11px]" style={{ color: TEXT }}>The issue stays Under Review and the escalation is recorded in its history. No message is sent.</span>
                      </div>
                    )}
                    {choice === "correct" && <p className="text-xs" style={{ color: TEXT }}>Opens the attendance correction. The change is saved to the attendance record, every figure is recalculated, and it is logged here.</p>}
                    <div className="flex justify-end"><Button type="button" size="sm" onClick={applyDecision}>{choice === "correct" ? "Open Attendance Correction" : "Apply Decision"}</Button></div>
                    {review?.decision && <p className="text-[11px]" style={{ color: TEXT }}>Current decision: <b>{review.decision}</b>{review.decision === "Escalated" && review.escalatedTo ? ` (to ${review.escalatedTo})` : ""}</p>}
                  </section>
                  <section aria-label="Outcome" className="grid gap-2 rounded-xl border border-border bg-white p-4">
                    <Field id="issue-resolution" label="Resolution note" info="Write how it ended. Make a decision first. Then press Resolve Issue to finish." error={errors.resolution}>
                      <Textarea id="issue-resolution" value={resolution} onChange={event => setResolution(event.target.value)} placeholder="Summarise the outcome" className="min-h-16 text-xs" maxLength={500} />
                    </Field>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button type="button" size="sm" variant="outline" onClick={keepUnderReview}>Keep Under Review</Button>
                      <Button type="button" size="sm" onClick={resolve}><CheckCircle2 /> Resolve Issue</Button>
                    </div>
                  </section>
                </>
              ) : (
                <section aria-label="Resolution" className="grid gap-2 rounded-xl border border-border bg-white p-4 text-xs" style={{ color: TEXT }}>
                  <h3 className="text-[13px] font-semibold">Resolved <CardTip label="Resolved">This problem is finished. If something changes, say why and press Reopen Issue.</CardTip></h3>
                  <p>Decision: <b>{review?.decision}</b>{review?.decision === "Escalated" && review.escalatedTo ? ` (escalated to ${review.escalatedTo})` : ""}</p>
                  {review?.resolution && <p>{review.resolution}</p>}
                  <Field id="issue-reopen" label="Reopen with reason" error={errors.reopen}>
                    <Textarea id="issue-reopen" value={reopenReason} onChange={event => setReopenReason(event.target.value)} className="min-h-14 text-xs" maxLength={500} />
                  </Field>
                  <div className="flex justify-end"><Button type="button" size="sm" variant="outline" onClick={reopen}>Reopen Issue</Button></div>
                </section>
              )}
            </div>
          </div>
      </div>
      <CorrectionDialog open={correcting} record={record} draft={draft.value.correction} onDraftChange={correction => set({ correction })} onApplied={() => set({ choice: "", correction: null })}
        onClose={() => { setCorrecting(false); if (!draft.value.correction) setChoice(""); setTimeout(() => setPending(null), 60); }} />
    </>
  );
}

/** A table filter kept for this visit, so returning from a review shows the same list. */
function useSessionState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => { try { const raw = sessionStorage.getItem(key); return raw === null ? initial : JSON.parse(raw) as T; } catch { return initial; } });
  useEffect(() => { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ } }, [key, value]);
  return [value, setValue] as const;
}

export function AttendanceIssues({ viewMode, onOpenIssue }: { viewMode: ViewMode; onOpenIssue: (key: string) => void }) {
  const { engine } = useConcept();
  const [search, setSearch] = useSessionState("notchhr-issues-search", "");
  const [type, setType] = useSessionState<IssueType | typeof ALL>("notchhr-issues-type", ALL);
  const [status, setStatus] = useSessionState<IssueStatus | typeof ALL>("notchhr-issues-status", ALL);
  const [month, setMonth] = useSessionState("notchhr-issues-month", DEMO_DATE.slice(0, 7));
  const all = useIssueRows();
  const inMonth = useMemo(() => all.filter(row => month === ALL || row.date.startsWith(month)), [all, month]);
  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inMonth.filter(row => (type === ALL || row.type === type) && (status === ALL || row.status === status) && (!query || [engine.employeeById.get(row.employeeId)?.name, engine.employeeById.get(row.employeeId)?.department, engine.employeeById.get(row.employeeId)?.staffId, row.type].some(value => value?.toLowerCase().includes(query))));
  }, [inMonth, type, status, search, engine]);
  const pagination = usePagination(rows);
  const count = (s: IssueStatus) => inMonth.filter(row => row.status === s).length;
  const filtered = Boolean(search.trim() || type !== ALL || status !== ALL);
  const periodText = month === ALL ? `${formatShortDate(PERIOD_START)} – ${formatShortDate(DEMO_DATE)}` : monthLabel(month);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <KpiGrid count={4}>
        <Kpi surface="overview" label="Open Issues" value={count("Open")} icon={AlertTriangle} sub={periodText} info="Problems nobody has looked at yet, like someone coming late. A smaller number is better." />
        <Kpi surface="overview" label="Under Review" value={count("Under Review")} icon={SearchCheck} sub={periodText} info="Problems someone has started to look into but not finished yet." />
        <Kpi surface="overview" label="Resolved" value={count("Resolved")} icon={ClipboardCheck} sub={periodText} info="Problems that were looked into and finished. Nothing more to do." />
        <Kpi surface="overview" label="Total Issues" value={inMonth.length} icon={Eye} sub={periodText} info="All the problems found in this time. It is the other three numbers added together: Open, Under Review and Resolved." />
      </KpiGrid>
      <Card>
        <div className={`mb-3 flex flex-wrap ${viewMode === "mobile" ? "flex-col items-stretch" : "items-center justify-between"} gap-2`}>
          <div className="flex items-center gap-2">
            <SearchBox value={search} onChange={setSearch} placeholder="Search employee or issue" viewMode={viewMode} />
            <CardTip label="Attendance issues list">A list of attendance problems. Each line is one problem for one person on one day. Press the three dots on a line to look into it.</CardTip>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger size="sm" className="w-40 text-xs" aria-label="Filter by month"><SelectValue /></SelectTrigger>
              <SelectContent>{[...months.map(value => ({ value, label: monthLabel(value) })), { value: ALL, label: "All months" }].map(option => <SelectItem key={option.value} value={option.value} className="text-xs">{option.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={type} onValueChange={value => setType(value as IssueType)}>
              <SelectTrigger size="sm" className="w-60 max-w-full text-xs" aria-label="Filter by issue type"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value={ALL} className="text-xs">All Issue Types</SelectItem>{ISSUE_TYPES.map(item => <SelectItem key={item} value={item} className="text-xs">{item}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={status} onValueChange={value => setStatus(value as IssueStatus)}>
              <SelectTrigger size="sm" className="w-36 text-xs" aria-label="Filter by status"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value={ALL} className="text-xs">All Statuses</SelectItem>{ISSUE_STATUSES.map(item => <SelectItem key={item} value={item} className="text-xs">{item}</SelectItem>)}</SelectContent>
            </Select>
            {filtered && <Button type="button" variant="ghost" size="sm" className="text-xs" onClick={() => { setSearch(""); setType(ALL); setStatus(ALL); }}>Clear</Button>}
          </div>
        </div>
        <DataTable headers={["#", "Employee Name", "Department", "Issue Type", "Date", "Scheduled Time", "Actual Time", "Status", "Action"]} minWidth={1040} rowCount={rows.length}
          emptyMessage={filtered && inMonth.length ? "No issues match your filters" : `No attendance issues in ${periodText}`}
          emptyDetail={filtered && inMonth.length ? "Clear the search and filters to see every issue." : "Issues appear here when the attendance records show a late arrival, missing clock-in or clock-out, unexplained absence, early departure, incomplete record or discrepancy."}>
          {pagination.pageRows.map((row, index) => {
            const employee = engine.employeeById.get(row.employeeId);
            return (
              <TableRow key={row.key}>
                <TableCell className="px-4 text-[10px]">{pagination.offset + index + 1}</TableCell>
                <TableCell {...cellText(true)}>{employee?.name ?? "Unknown employee"}</TableCell>
                <TableCell {...cellText()}>{employee?.department}</TableCell>
                <TableCell {...cellText()}>{row.type}</TableCell>
                <TableCell {...cellText()}>{formatShortDate(row.date)}</TableCell>
                <TableCell {...cellText()}>{row.scheduled}</TableCell>
                <TableCell {...cellText()}>{row.actual}</TableCell>
                <TableCell><StatusPill tone={toneOf(row.status)}>{row.status}</StatusPill>{row.status !== "Resolved" && hasDraft(draftKey(row.key)) && <span className="ml-1.5 whitespace-nowrap text-[10px] font-medium" style={{ color: TEXT }}>Draft saved</span>}</TableCell>
                <TableCell className="px-4 text-right"><RowActions label={`Actions for ${employee?.name ?? "issue"}: ${row.type}, ${formatShortDate(row.date)}`} items={[{ label: row.status === "Resolved" ? "View Issue" : hasDraft(draftKey(row.key)) ? "Resume Review" : "Review Issue", icon: Eye, onSelect: () => onOpenIssue(row.key) }]} /></TableCell>
              </TableRow>
            );
          })}
        </DataTable>
        <TablePagination pagination={pagination} viewMode={viewMode} />
      </Card>
    </div>
  );
}

