// Exceptions Inbox: attendance issues the system detected from clock records and schedules.
// They are not requests from employees (the concept has no employee request workflow).
// One row is one person on one day, however many things were flagged that day.
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarClock, CheckCheck, ShieldCheck, TableProperties, UserRound, X } from "lucide-react";
import { HoverTip } from "../../components/InfoTip";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Textarea } from "../../components/ui/textarea";
import type { ViewMode } from "../../tokens";
import type { AttendanceException, DayRecord, ExceptionType } from "../data/types";
import { formatDate, formatDuration, formatShortDate } from "../calc/format";
import { EXCEPTION_MEANING, EXCEPTION_TYPES, groupIssues, inPopulation, needsAction, type Issue } from "../calc/metrics";
import { addDays } from "../calc/schedule";
import { useConcept } from "../state/conceptStore";
import { CorrectionDialog, type CorrectionChoice } from "../ui/CorrectionDialog";
import { DayDetail } from "../ui/EmployeeDrawer";
import { Card, EmployeeCell, Pager, SectionHeader, TEXT, TIP, usePaged } from "../ui/kit";

type Tab = "action" | "info" | "reviewed";
const TABS: Array<{ id: Tab; label: string; tip: string }> = [
  { id: "action", label: "Needs action", tip: "Absences and missing clock-outs. The record is unexplained or incomplete, and you can fix it here." },
  { id: "info", label: "For information", tip: "Late arrivals, early departures, overtime, undertime, work without a shift and schedule problems. Nothing is missing. Review them if you wish." },
  { id: "reviewed", label: "Reviewed", tip: "Days where everything has been marked as reviewed." },
];
const tabOf = (issue: Issue): Tab => (issue.reviewed ? "reviewed" : issue.needsAction ? "action" : "info");

/** A short, readable summary of what was flagged on the day. */
function summaryOf(items: AttendanceException[]) {
  return items.map(item => item.minutes > 0 && item.type !== "Absence" && item.type !== "Unscheduled work" ? `${item.type} (${formatDuration(item.minutes)})` : item.type).join(" · ");
}

function ReasonDialog({ open, title, description, confirm, onClose, onConfirm }: { open: boolean; title: string; description: string; confirm: string; onClose: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (open) { setReason(""); setError(""); } }, [open]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (reason.trim().length < 5) return setError("Enter a reason of at least 5 characters. It is kept in the change history.");
    onConfirm(reason.trim());
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[16px]">{title}</DialogTitle>
          <DialogDescription className="text-[13px]">{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-3" noValidate>
          <Label htmlFor="inbox-reason" className="text-[13px]">Reason <span className="text-destructive">*</span></Label>
          <Textarea id="inbox-reason" value={reason} onChange={event => { setReason(event.target.value); setError(""); }} className="min-h-20 text-[13px]" maxLength={240} placeholder="e.g. Checked with the line manager" />
          {error && <p className="text-[12px] text-destructive" role="alert">{error}</p>}
          <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit">{confirm}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** The actions that can resolve what was flagged. Nothing is offered that cannot change the outcome. */
function actionsFor(issue: Issue, record: DayRecord): Array<{ kind: CorrectionChoice; label: string; tip: string }> {
  const open = issue.items.filter(item => !item.acknowledged).map(item => item.type);
  const list: Array<{ kind: CorrectionChoice; label: string; tip: string }> = [];
  const has = (type: ExceptionType) => open.includes(type);
  if (has("Absence") && record.status === "Absent") {
    list.push({ kind: "Excuse absence", label: "Excuse absence", tip: "Use when the absence was authorised, for example sickness not yet recorded as leave. It stops counting as an absence." });
    list.push({ kind: "Add attendance session", label: "Add attendance", tip: "Use when the person did work but their clock-in was not recorded." });
  }
  if (has("Missing clock-out") && record.hasOpenSession) list.push({ kind: "Add missing clock-out", label: "Add clock-out time", tip: "Enter when the person actually finished. Their hours for the day are then calculated." });
  if (has("Late arrival") && record.sessions.length) list.push({ kind: "Adjust clock-in", label: "Correct clock-in time", tip: "Only if the recorded clock-in time is wrong, for example a terminal fault." });
  if ((has("Early departure") || has("Undertime") || has("Overtime")) && record.sessions.some(session => session.outAt !== null)) list.push({ kind: "Adjust clock-out", label: "Correct clock-out time", tip: "Only if the recorded clock-out time is wrong. A correct time stays as it is." });
  return list;
}

export function ExceptionsInbox({ viewMode }: { viewMode: ViewMode }) {
  const { engine, period, population, focus, addCorrections, go, setEmployeeId, setFocus } = useConcept();
  const [tab, setTab] = useState<Tab>("action");
  const [type, setType] = useState<ExceptionType | "all">(focus.exceptionType ? (focus.exceptionType as ExceptionType) : "all");
  const [search, setSearch] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [reasonFor, setReasonFor] = useState<{ mode: "review" | "excuse"; issues: Issue[] } | null>(null);
  const [correction, setCorrection] = useState<CorrectionChoice | null>(null);
  const isDesktop = viewMode === "desktop";

  const inScope = useMemo(() => engine.exceptions.filter(item => item.date >= period.from && item.date <= period.to && inPopulation(engine.employeeById.get(item.employeeId)!, population)), [engine, period, population]);
  const issues = useMemo(() => groupIssues(inScope), [inScope]);
  const people = useMemo(() => engine.dataset.employees.filter(e => inPopulation(e, population)).length, [engine, population]);

  // A drill-down picks the matching tab and type, or opens one item.
  useEffect(() => {
    if (focus.exceptionType) { const t = focus.exceptionType as ExceptionType; setType(t); setTab(needsAction(t) ? "action" : "info"); }
    if (focus.exceptionKey) {
      const issue = issues.find(i => i.items.some(item => item.key === focus.exceptionKey));
      if (issue) { setSelectedKey(issue.key); setTab(tabOf(issue)); setType("all"); }
    }
  }, [focus.exceptionType, focus.exceptionKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const counts = useMemo(() => ({ action: issues.filter(i => tabOf(i) === "action").length, info: issues.filter(i => tabOf(i) === "info").length, reviewed: issues.filter(i => tabOf(i) === "reviewed").length }), [issues]);
  const inTab = useMemo(() => issues.filter(i => tabOf(i) === tab), [issues, tab]);
  const relevant = (issue: Issue) => issue.items.filter(item => tab === "reviewed" || !item.acknowledged);
  const typeCounts = useMemo(() => {
    const map = new Map<ExceptionType, number>();
    inTab.forEach(issue => new Set(relevant(issue).map(item => item.type)).forEach(t => map.set(t, (map.get(t) ?? 0) + 1)));
    return map;
  }, [inTab]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inTab.filter(issue => (type === "all" || relevant(issue).some(item => item.type === type)) && (!query || engine.employeeById.get(issue.employeeId)!.name.toLowerCase().includes(query)))
      .sort((a, b) => b.date.localeCompare(a.date) || engine.employeeById.get(a.employeeId)!.name.localeCompare(engine.employeeById.get(b.employeeId)!.name));
  }, [inTab, type, search, engine]); // eslint-disable-line react-hooks/exhaustive-deps
  const paged = usePaged(list, 25, `${tab}|${type}|${search}|${period.from}|${period.to}|${JSON.stringify(population)}`);
  useEffect(() => setChecked(new Set()), [tab, type, search]);

  const selected = issues.find(issue => issue.key === selectedKey) ?? null;
  const record = selected ? engine.byKey.get(selected.key) ?? null : null;
  const related = useMemo(() => selected ? groupIssues(engine.exceptions.filter(item => item.employeeId === selected.employeeId && item.date !== selected.date && item.date >= addDays(selected.date, -30) && item.date <= addDays(selected.date, 30))).sort((a, b) => b.date.localeCompare(a.date)) : [], [engine, selected]);
  const checkedIssues = list.filter(issue => checked.has(issue.key));
  const excusable = (issue: Issue) => issue.items.some(item => item.type === "Absence" && !item.acknowledged) && engine.byKey.get(issue.key)?.status === "Absent";

  const markReviewed = (targets: Issue[], reason: string) => {
    const items = targets.flatMap(issue => issue.items.filter(item => !item.acknowledged));
    addCorrections(items.map(item => ({ kind: "Acknowledge exception" as const, employeeId: item.employeeId, date: item.date, exceptionKey: item.key, reason })), targets.length === 1 ? `Marked as reviewed: ${engine.employeeById.get(targets[0].employeeId)!.name}, ${formatShortDate(targets[0].date)}` : `${targets.length} days marked as reviewed`);
  };
  const openRecord = (issue: Issue) => { const e = engine.employeeById.get(issue.employeeId)!; go("register", { registerDate: issue.date, registerRecordKey: issue.key, registerSearch: e.staffId }); };
  const openTimeline = (issue: Issue) => { setEmployeeId(issue.employeeId); go("employee", { employeeDate: issue.date, employeeView: "timeline" }); };

  const detail = selected && record ? (() => {
    const employee = engine.employeeById.get(selected.employeeId)!;
    const actions = actionsFor(selected, record);
    const openItems = selected.items.filter(item => !item.acknowledged);
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <EmployeeCell employee={employee} sub={`${employee.department} · ${formatDate(selected.date, true)}`} />
        </div>
        <section>
          <h3 className="mb-2 text-[14px] font-semibold" style={{ color: TEXT }}>What happened</h3>
          <ul className="grid gap-2">
            {selected.items.map(item => (
              <li key={item.key} className="rounded-lg border border-border p-3 text-[13px]" style={{ color: TEXT }}>
                <span className="flex flex-wrap items-center justify-between gap-2 font-semibold">{item.type}{item.acknowledged && <span className="text-[12px] font-normal">Reviewed</span>}</span>
                <span className="mt-1 block leading-relaxed">{item.detail}</span>
                <span className="mt-1 block text-[12px] leading-relaxed">{EXCEPTION_MEANING[item.type]}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="mb-2 text-[14px] font-semibold" style={{ color: TEXT }}>The day</h3>
          <DayDetail record={record} />
        </section>
        {openItems.length > 0 && (
          <section>
            <h3 className="mb-2 text-[14px] font-semibold" style={{ color: TEXT }}>What you can do</h3>
            <div className="flex flex-wrap gap-2">
              {actions.map(action => (
                <HoverTip key={action.kind} className={TIP} content={action.tip}>
                  <Button type="button" size="sm" variant="soft" className="h-9 text-[13px]" onClick={() => setCorrection(action.kind)}>{action.label}</Button>
                </HoverTip>
              ))}
              {openItems.some(item => item.type === "Unscheduled work") && (
                <HoverTip className={TIP} content="This person has no shift. Assign one in the Shift Planner so future days can be checked. Past days cannot be changed.">
                  <Button type="button" size="sm" variant="soft" className="h-9 text-[13px]" onClick={() => go("planner")}><CalendarClock /> Assign a shift</Button>
                </HoverTip>
              )}
              <HoverTip className={TIP} content="Records that you have looked at this day. No attendance figures change.">
                <Button type="button" size="sm" variant="outline" className="h-9 text-[13px]" onClick={() => setReasonFor({ mode: "review", issues: [selected] })}><CheckCheck /> Mark as reviewed</Button>
              </HoverTip>
            </div>
            {openItems.some(item => item.type === "Shift conflict") && <p className="mt-2 text-[12px] leading-relaxed" style={{ color: TEXT }}>Past schedules cannot be changed, so a schedule problem on a past day can only be marked as reviewed.</p>}
          </section>
        )}
        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button type="button" size="sm" variant="ghost" className="h-9 text-[13px]" onClick={() => openRecord(selected)}><TableProperties /> Open attendance record</Button>
          <Button type="button" size="sm" variant="ghost" className="h-9 text-[13px]" onClick={() => openTimeline(selected)}><UserRound /> Open employee timeline</Button>
        </div>
        {related.length > 0 && (
          <section>
            <h3 className="mb-1.5 text-[14px] font-semibold" style={{ color: TEXT }}>Other days for this person (within 30 days)</h3>
            <ul className="grid gap-0.5">
              {related.slice(0, 6).map(issue => (
                <li key={issue.key}><button type="button" className="flex w-full justify-between gap-3 rounded px-2 py-1.5 text-left text-[13px] hover:bg-muted/40" style={{ color: TEXT }} onClick={() => { setSelectedKey(issue.key); setTab(tabOf(issue)); }}><span className="truncate">{summaryOf(issue.items)}</span><span className="whitespace-nowrap">{formatShortDate(issue.date)}</span></button></li>
              ))}
              {related.length > 6 && <li className="px-2 text-[12px]" style={{ color: TEXT }}>and {related.length - 6} more days</li>}
            </ul>
          </section>
        )}
      </div>
    );
  })() : <p className="text-[13px] leading-relaxed" style={{ color: TEXT }}>Select a day to see what happened, the person's shift and clock times, and what you can do.</p>;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Card>
        <p className="text-[13px] leading-relaxed" style={{ color: TEXT }}>
          The system compares every clock record with the person's shift and flags anything unusual. Each row is <b>one person on one day</b>, even if several things were flagged that day.
          These are not requests from employees: employees cannot submit attendance requests in this version.
        </p>
        <p className="mt-1 text-[13px]" style={{ color: TEXT }}><b>{formatDate(period.from)} – {formatDate(period.to)}</b> · {people.toLocaleString()} people in scope · {issues.length.toLocaleString()} days with something flagged</p>
        <div className="mt-4 flex flex-wrap items-center gap-2" role="tablist" aria-label="Inbox sections">
          {TABS.map(item => (
            <HoverTip key={item.id} className={TIP} content={item.tip}>
              <Button type="button" role="tab" aria-selected={tab === item.id} size="sm" variant={tab === item.id ? "soft" : "ghost"} className="h-9 text-[13px]" onClick={() => { setTab(item.id); setType("all"); }}>
                {item.label} ({counts[item.id].toLocaleString()})
              </Button>
            </HoverTip>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="grid gap-1"><span className="text-[12px] font-medium" style={{ color: TEXT }}>Search</span><Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Employee name" className="h-9 w-56 text-[13px]" /></label>
          <div className="grid gap-1">
            <span className="text-[12px] font-medium" style={{ color: TEXT }}>Issue type</span>
            <Select value={type} onValueChange={value => setType(value as ExceptionType | "all")}>
              <SelectTrigger className="h-9 w-60 text-[13px]" aria-label="Issue type"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-[13px]">All issue types ({inTab.length.toLocaleString()})</SelectItem>
                {EXCEPTION_TYPES.filter(t => typeCounts.has(t) || t === type).map(t => <SelectItem key={t} value={t} className="text-[13px]">{t} ({(typeCounts.get(t) ?? 0).toLocaleString()})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {focus.exceptionType && type === focus.exceptionType && (
            <Button type="button" size="sm" variant="ghost" className="h-9 text-[13px]" onClick={() => { setType("all"); setFocus({ ...focus, exceptionType: null }); }}><X /> Clear “{type}”</Button>
          )}
        </div>
        {checkedIssues.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg p-2" style={{ background: "var(--c-tertiary50)" }}>
            <span className="text-[13px] font-semibold" style={{ color: TEXT }}>{checkedIssues.length} selected</span>
            {tab !== "reviewed" && <Button type="button" size="sm" variant="soft" className="h-8 text-[13px]" onClick={() => setReasonFor({ mode: "review", issues: checkedIssues })}><CheckCheck /> Mark as reviewed</Button>}
            {checkedIssues.some(excusable) && <Button type="button" size="sm" variant="soft" className="h-8 text-[13px]" onClick={() => setReasonFor({ mode: "excuse", issues: checkedIssues.filter(excusable) })}><ShieldCheck /> Excuse {checkedIssues.filter(excusable).length} absences</Button>}
            <Button type="button" size="sm" variant="ghost" className="h-8 text-[13px]" onClick={() => setChecked(new Set())}><X /> Clear</Button>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4" style={{ gridTemplateColumns: isDesktop ? "minmax(0, 1.1fr) minmax(0, 1fr)" : "1fr" }}>
        <Card padded={false}>
          {tab !== "reviewed" && paged.rows.length > 0 && (
            <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
              <Checkbox aria-label="Select all on this page" checked={paged.rows.every(issue => checked.has(issue.key))}
                onCheckedChange={value => setChecked(current => { const next = new Set(current); paged.rows.forEach(issue => value ? next.add(issue.key) : next.delete(issue.key)); return next; })} />
              <span className="text-[13px]" style={{ color: TEXT }}>Select this page</span>
            </div>
          )}
          {paged.rows.length === 0 ? <p className="p-6 text-center text-[13px]" style={{ color: TEXT }}>{tab === "action" ? "Nothing needs action for these filters." : "Nothing to show for these filters."}</p> : (
            <ul>
              {paged.rows.map(issue => {
                const employee = engine.employeeById.get(issue.employeeId)!;
                const active = issue.key === selectedKey;
                return (
                  <li key={issue.key} className="flex items-center gap-3 border-b border-border px-4 py-2.5" style={{ background: active ? "var(--c-purple100)" : undefined }}>
                    {tab !== "reviewed" && <Checkbox aria-label={`Select ${employee.name}, ${formatShortDate(issue.date)}`} checked={checked.has(issue.key)} onCheckedChange={value => setChecked(current => { const next = new Set(current); if (value) next.add(issue.key); else next.delete(issue.key); return next; })} />}
                    <button type="button" onClick={() => setSelectedKey(issue.key)} className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-pressed={active}>
                      <EmployeeCell employee={employee} sub={summaryOf(relevant(issue))} />
                      <span className="whitespace-nowrap text-[13px]" style={{ color: TEXT }}>{formatDate(issue.date, true).replace(/ \d{4}$/, "")}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <Pager paged={paged} label="days" />
        </Card>
        {isDesktop ? (
          <Card className="self-start"><SectionHeader title="Details" />{detail}</Card>
        ) : (
          <Sheet open={Boolean(selected)} onOpenChange={next => { if (!next) setSelectedKey(null); }}>
            <SheetContent side="right" className="w-full overflow-y-auto font-['Poppins'] sm:max-w-[520px]">
              <SheetHeader><SheetTitle className="text-[16px]">Details</SheetTitle></SheetHeader>
              <div className="p-4">{detail}</div>
            </SheetContent>
          </Sheet>
        )}
      </div>

      <CorrectionDialog open={Boolean(correction)} record={record} initialKind={correction} onClose={() => setCorrection(null)} />
      <ReasonDialog open={Boolean(reasonFor)}
        title={reasonFor?.mode === "excuse" ? `Excuse ${reasonFor.issues.length} absence${reasonFor.issues.length > 1 ? "s" : ""}` : `Mark ${reasonFor && reasonFor.issues.length > 1 ? `${reasonFor.issues.length} days` : "this day"} as reviewed`}
        description={reasonFor?.mode === "excuse" ? "Each day becomes an excused absence and stops counting towards absence and attendance rates." : "Records that you have looked at it. No attendance figures change. You can undo this from History."}
        confirm={reasonFor?.mode === "excuse" ? "Excuse" : "Mark as reviewed"}
        onClose={() => setReasonFor(null)}
        onConfirm={reason => {
          if (!reasonFor) return;
          if (reasonFor.mode === "excuse") addCorrections(reasonFor.issues.map(issue => ({ kind: "Excuse absence" as const, employeeId: issue.employeeId, date: issue.date, reason })), `${reasonFor.issues.length} absence${reasonFor.issues.length > 1 ? "s" : ""} excused`);
          else markReviewed(reasonFor.issues, reason);
          setReasonFor(null);
          setChecked(new Set());
        }} />
      {selected && <span className="sr-only" aria-live="polite">{summaryOf(selected.items)}</span>}
    </div>
  );
}
