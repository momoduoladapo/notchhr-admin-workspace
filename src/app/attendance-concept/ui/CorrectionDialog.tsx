import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import type { CorrectionKind, DayRecord } from "../data/types";
import { formatClock, formatDate, parseClock } from "../calc/format";
import { useConcept, type NewCorrection } from "../state/conceptStore";
import { TEXT } from "./kit";

type Kind = Exclude<CorrectionKind, "Shift planner change">;
export type CorrectionChoice = Kind;
/** Unfinished entries in this form. The issue review keeps them with its auto-saved draft. */
export type CorrectionDraft = { kind: Kind; time: string; nextDay: boolean; time2: string; nextDay2: boolean; reason: string };

/** What each correction is called on screen. The stored kind is unchanged so history and undo keep working. */
export const CORRECTION_LABEL: Record<Kind, string> = {
  "Add missing clock-out": "Add clock-out time",
  "Adjust clock-in": "Correct clock-in time",
  "Adjust clock-out": "Correct clock-out time",
  "Add attendance session": "Add attendance (worked but did not clock in)",
  "Excuse absence": "Excuse absence",
  "Acknowledge exception": "Mark as reviewed",
};

/** The corrections that make sense for a day. */
export function correctionKinds(record: DayRecord, exceptionKey?: string | null): Kind[] {
  const kinds: Kind[] = [];
  if (record.hasOpenSession) kinds.push("Add missing clock-out");
  if (record.sessions.length) kinds.push("Adjust clock-in");
  if (record.sessions.some(session => session.outAt !== null)) kinds.push("Adjust clock-out");
  if (record.status === "Absent") kinds.push("Excuse absence", "Add attendance session");
  if (exceptionKey) kinds.push("Acknowledge exception");
  return kinds;
}

function minutesFrom(clock: string, nextDay: boolean) {
  const parsed = parseClock(clock);
  return parsed === null ? null : parsed + (nextDay ? 1440 : 0);
}
const clockText = (minutes: number | null) => (minutes === null ? "" : formatClock(minutes % 1440).slice(0, 5));

export function CorrectionDialog({ open, record, initialKind, exceptionKey, onClose, draft, onDraftChange, onApplied }: {
  open: boolean;
  record: DayRecord | null;
  initialKind?: Kind | null;
  exceptionKey?: string | null;
  onClose: () => void;
  /** Optional: entries to restore when the form opens, and where to keep them as they change. */
  draft?: CorrectionDraft | null;
  onDraftChange?: (draft: CorrectionDraft) => void;
  /** Called when the correction is saved (not when the form is closed without saving). */
  onApplied?: () => void;
}) {
  const { engine, addCorrections } = useConcept();
  const kinds = useMemo(() => (record ? correctionKinds(record, exceptionKey) : []), [record, exceptionKey]);
  const [kind, setKind] = useState<Kind | "">("");
  const [time, setTime] = useState("");
  const [nextDay, setNextDay] = useState(false);
  const [time2, setTime2] = useState("");
  const [nextDay2, setNextDay2] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const restoring = useRef(false);
  const touched = useRef(false);

  const openSession = record?.sessions.find(session => session.outAt === null) ?? null;
  const firstSession = record?.sessions[0] ?? null;
  const lastCompleted = record ? [...record.sessions].reverse().find(session => session.outAt !== null) ?? null : null;

  useEffect(() => {
    if (!open || !record) return;
    touched.current = false;
    if (draft && kinds.includes(draft.kind)) {
      // Restore the unfinished entries; the action's default times must not overwrite them.
      restoring.current = draft.kind !== kind;
      setKind(draft.kind); setTime(draft.time); setNextDay(draft.nextDay); setTime2(draft.time2); setNextDay2(draft.nextDay2); setReason(draft.reason); setError("");
      return;
    }
    const start = initialKind && kinds.includes(initialKind) ? initialKind : kinds[0] ?? "";
    setKind(start);
    setReason("");
    setError("");
  }, [open, record, initialKind, kinds]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!record) return;
    if (restoring.current) { restoring.current = false; return; }
    const end = record.scheduledEnd ?? (openSession ? openSession.inAt + 8 * 60 : 17 * 60);
    if (kind === "Add missing clock-out") { setTime(clockText(end)); setNextDay(end >= 1440); }
    if (kind === "Adjust clock-in" && firstSession) { setTime(clockText(firstSession.inAt)); setNextDay(firstSession.inAt >= 1440); }
    if (kind === "Adjust clock-out" && lastCompleted?.outAt != null) { setTime(clockText(lastCompleted.outAt)); setNextDay(lastCompleted.outAt >= 1440); }
    if (kind === "Add attendance session") {
      setTime(clockText(record.scheduledStart ?? 9 * 60)); setNextDay(false);
      setTime2(clockText(record.scheduledEnd ?? 17 * 60)); setNextDay2((record.scheduledEnd ?? 0) >= 1440);
    }
    setError("");
  }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  // Only what the person entered is kept, not the defaults shown on opening.
  useEffect(() => {
    if (open && kind && touched.current) onDraftChange?.({ kind, time, nextDay, time2, nextDay2, reason });
  }, [kind, time, nextDay, time2, nextDay2, reason]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!record) return null;
  const employee = engine.employeeById.get(record.employeeId)!;
  const overnightPossible = (record.scheduledEnd ?? 0) > 1440 || record.sessions.some(session => (session.outAt ?? 0) > 1440);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!kind) return;
    if (reason.trim().length < 5) return setError("Enter a reason of at least 5 characters. It is kept in the correction history.");
    const base = { employeeId: record.employeeId, date: record.date, reason: reason.trim() };
    let item: NewCorrection;
    if (kind === "Excuse absence") item = { ...base, kind };
    else if (kind === "Acknowledge exception") item = { ...base, kind, exceptionKey: exceptionKey ?? undefined };
    else if (kind === "Add attendance session") {
      const inAt = minutesFrom(time, nextDay);
      const outAt = minutesFrom(time2, nextDay2);
      if (inAt === null || outAt === null) return setError("Enter both times as HH:MM.");
      if (outAt <= inAt) return setError("Clock-out must be after clock-in.");
      item = { ...base, kind, session: { id: `SIM-${record.employeeId}-${record.date}-${Date.now().toString(36)}`, employeeId: record.employeeId, workDate: record.date, inAt, outAt, source: "Web" } };
    } else {
      const value = minutesFrom(time, nextDay);
      if (value === null) return setError("Enter the time as HH:MM.");
      const session = kind === "Add missing clock-out" ? openSession : kind === "Adjust clock-in" ? firstSession : lastCompleted;
      if (!session) return setError("There is no session to correct on this day.");
      if (kind === "Adjust clock-in" && session.outAt !== null && value >= session.outAt) return setError("Clock-in must be before that session's clock-out.");
      if (kind !== "Adjust clock-in" && value <= session.inAt) return setError(`Clock-out must be after the clock-in at ${formatClock(session.inAt)}.`);
      item = { ...base, kind, sessionId: session.id, before: kind === "Adjust clock-in" ? session.inAt : session.outAt, after: value };
    }
    const message = kind === "Acknowledge exception" ? `Marked as reviewed for ${employee.name}` : `${CORRECTION_LABEL[kind]}: ${employee.name}, ${formatDate(record.date)}`;
    addCorrections([item], message);
    onApplied?.();
    onClose();
  };

  const timeField = (id: string, label: string, value: string, set: (v: string) => void, next: boolean, setNext: (v: boolean) => void) => (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-[12px]">{label} <span className="text-destructive">*</span></Label>
      <div className="flex gap-2">
        <Input id={id} type="time" value={value} onChange={event => { set(event.target.value); setError(""); }} className="text-[13px]" />
        {overnightPossible && (
          <Select value={next ? "next" : "same"} onValueChange={v => { touched.current = true; setNext(v === "next"); }}>
            <SelectTrigger className="w-36 text-[12px]" aria-label={`${label} day`}><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="same" className="text-[12px]">Shift date</SelectItem><SelectItem value="next" className="text-[12px]">Next day</SelectItem></SelectContent>
          </Select>
        )}
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[16px]">Correct attendance</DialogTitle>
          <DialogDescription className="text-[12px]">{employee.name} · {formatDate(record.date, true)} · {record.status}</DialogDescription>
        </DialogHeader>
        {kinds.length === 0 ? <p className="text-[12px]" style={{ color: TEXT }}>There is nothing to correct on this day.</p> : (
          <form onSubmit={submit} onChangeCapture={() => { touched.current = true; }} className="grid gap-4" noValidate>
            <div className="grid gap-1.5">
              <Label htmlFor="correction-kind" className="text-[12px]">Action</Label>
              <Select value={kind} onValueChange={value => { touched.current = true; setKind(value as Kind); }}>
                <SelectTrigger id="correction-kind" className="w-full text-[13px]"><SelectValue /></SelectTrigger>
                <SelectContent>{kinds.map(item => <SelectItem key={item} value={item} className="text-[13px]">{CORRECTION_LABEL[item]}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {(kind === "Add missing clock-out" || kind === "Adjust clock-out") && timeField("correction-time", "Clock-out time", time, setTime, nextDay, setNextDay)}
            {kind === "Adjust clock-in" && timeField("correction-time", "Clock-in time", time, setTime, nextDay, setNextDay)}
            {kind === "Add attendance session" && <>{timeField("correction-in", "Clock-in time", time, setTime, nextDay, setNextDay)}{timeField("correction-out", "Clock-out time", time2, setTime2, nextDay2, setNextDay2)}</>}
            {kind === "Excuse absence" && <p className="text-[13px] leading-relaxed" style={{ color: TEXT }}>The day becomes an excused absence. It stops counting as a working day and as an absence, so the attendance and absence rates are recalculated.</p>}
            {kind === "Acknowledge exception" && <p className="text-[13px] leading-relaxed" style={{ color: TEXT }}>Records that you have looked at this. No attendance figures change.</p>}
            <div className="grid gap-1.5">
              <Label htmlFor="correction-reason" className="text-[12px]">Reason <span className="text-destructive">*</span></Label>
              <Textarea id="correction-reason" value={reason} onChange={event => { setReason(event.target.value); setError(""); }} placeholder="e.g. Confirmed with line manager; terminal was offline" className="min-h-20 text-[13px]" maxLength={240} />
            </div>
            {error && <p className="text-[12px] text-destructive" role="alert">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit">Apply correction</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
