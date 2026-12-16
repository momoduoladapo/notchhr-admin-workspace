// Create Shift Template, following the NotchHR test reference (Create Shift Template – Test): three steps,
// 1 Pattern Details, 2 Shift Blocks, 3 Policy Settings, with the reference's fields, labels and defaults.
// Corrections requested for this build: "Template Name" is "Schedule Pattern Name", and Type is Regular or Rotational.
// The wizard (ShiftTemplateWizard) is the approved form for both Attendance experiences: the Concept saves to its own
// shift setup (CreateShiftTemplate below); the Test environment saves to its own store (attendance/AttendanceModule).
// Entries are auto-saved as a draft and restored when the form opens again; the draft is removed on Save or Discard.
// A new template gets its id when the form opens, so saving a resumed draft updates one record instead of adding two.
import { useCallback, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, ChevronDown, Trash2 } from "lucide-react";
import { CardTip } from "../../components/CardTip";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { toast } from "../../lib/toast";
import { C, type ViewMode } from "../../tokens";
import { DEMO_DATE } from "../calc/schedule";
import { useConcept } from "../state/conceptStore";
import {
  ALL_EMPLOYEES, APPROVAL_OPTIONS, DISCIPLINARY_TYPES, PENALTY_TYPES, SCHEDULE_TYPES, WEEKDAY_NAMES, WEEKDAY_ORDER,
  emptyEscalation, newSetupId, useShiftSetup, type EscalationPolicy, type ScheduleTemplate,
} from "../state/shiftSetup";
import { Card, TEXT } from "../ui/kit";
import { SaveIndicator, useDraft } from "../state/drafts";

const STEPS = ["Pattern Details", "Shift Blocks", "Policy Settings"];
/** The form's tooltip, one per step (Attendance Concept only). */
const STEP_TIPS = [
  "A shift template is a work plan you can use again. Start by giving it a name.",
  "Choose who the plan is for, which days they work, and what time they start and finish.",
  "Set the rules: what happens when someone comes late, misses work or works extra time.",
];
const FIELD = "h-10 text-[13px]";

export function blankTemplate(id = ""): ScheduleTemplate {
  return {
    id, name: "", type: "Regular", description: "", appliesTo: ALL_EMPLOYEES,
    workDays: [1, 2, 3, 4, 5], times: {}, breakMinutes: 0, autoClockOut: false,
    lateness: emptyEscalation(0), absence: emptyEscalation(1),
    overtime: { enabled: true, thresholdMinutes: 1, rate: 0, isPercentage: false, approval: "Automatic" },
    earlyClockIn: { restrict: true, bufferMinutes: 0 },
    createdAt: DEMO_DATE,
  };
}

function Field({ id, label, required, error, children, hint }: { id: string; label: string; required?: boolean; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <Label htmlFor={id} className="text-[12px] font-semibold" style={{ color: C.tertiary800 }}>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
      {hint && !error && <p className="text-[11.5px]" style={{ color: TEXT }}>{hint}</p>}
      {error && <p id={`${id}-error`} className="text-[11.5px] text-destructive" role="alert">{error}</p>}
    </div>
  );
}

/** Number input with the unit written after it, as in the reference ("0 Minute(s)"). */
function UnitInput({ id, value, unit, onChange, min = 0, invalid }: { id: string; value: number; unit: string; onChange: (value: number) => void; min?: number; invalid?: boolean }) {
  return (
    <div className="relative">
      <Input id={id} type="number" inputMode="numeric" min={min} value={Number.isFinite(value) ? value : ""} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-error` : undefined}
        onChange={event => onChange(event.target.value === "" ? Number.NaN : Number(event.target.value))} className={`${FIELD} pr-24`} />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[12px]" style={{ color: TEXT }}>{unit}</span>
    </div>
  );
}

function YesNo({ id, value, onChange, yes = "Yes", no = "No" }: { id: string; value: boolean; onChange: (value: boolean) => void; yes?: string; no?: string }) {
  return (
    <Select value={value ? "yes" : "no"} onValueChange={next => onChange(next === "yes")}>
      <SelectTrigger id={id} className={`${FIELD} w-full data-[size=default]:h-10`}><SelectValue /></SelectTrigger>
      <SelectContent className="font-['Poppins']"><SelectItem value="yes" className="text-[13px]">{yes}</SelectItem><SelectItem value="no" className="text-[13px]">{no}</SelectItem></SelectContent>
    </Select>
  );
}

function Choice({ id, value, options, onChange, placeholder = "Select", invalid }: { id: string; value: string; options: readonly string[]; onChange: (value: string) => void; placeholder?: string; invalid?: boolean }) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger id={id} aria-invalid={invalid || undefined} className={`${FIELD} w-full data-[size=default]:h-10`}><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent className="font-['Poppins']">{options.map(option => <SelectItem key={option} value={option} className="text-[13px]">{option}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="mx-auto flex w-full max-w-xl items-start justify-between" aria-label="Create Shift Template steps">
      {STEPS.map((label, index) => {
        const done = index < step, current = index === step, reached = index <= step;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center gap-2 text-center" aria-current={current ? "step" : undefined}>
            {index > 0 && <span className="absolute right-1/2 top-5 h-0.5 w-[calc(100%-56px)] -translate-x-7" style={{ background: reached ? C.magenta : "var(--c-border-solid)" }} aria-hidden="true" />}
            <span className="relative z-10 flex size-10 items-center justify-center rounded-full border-2 text-[14px] font-bold"
              style={{ borderColor: reached ? C.magenta : "var(--c-border-solid)", background: reached ? C.magenta : C.white, color: reached ? C.white : TEXT, boxShadow: current ? `0 0 0 3px ${C.white}, 0 0 0 5px ${C.magenta}` : undefined }}>
              {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className="text-[12px] font-semibold leading-tight" style={{ color: reached ? C.magenta : TEXT }}>{label}</span>
            {(done || current) && <span className="sr-only">{done ? "Completed" : "Current step"}</span>}
          </li>
        );
      })}
    </ol>
  );
}

function PolicySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-4 border-t border-border pt-5 first:border-t-0 first:pt-0">
      <legend className="mb-1 text-[15px] font-semibold" style={{ color: C.tertiary800 }}>{title}</legend>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** The Concept's Create / Edit Shift Template page: the wizard saving to the Concept's shift setup. */
export function CreateShiftTemplate({ viewMode, onDone }: { viewMode: ViewMode; onDone: () => void }) {
  const { engine } = useConcept();
  const { templates, saveTemplate, editingId, setEditingId } = useShiftSetup();
  const editing = editingId ? templates.find(item => item.id === editingId) ?? null : null;
  const departments = useMemo(() => [...new Set(engine.dataset.employees.map(e => e.department))].sort(), [engine]);
  const finish = () => { setEditingId(null); onDone(); };
  return (
    <ShiftTemplateWizard viewMode={viewMode} editing={editing} appliesToOptions={[ALL_EMPLOYEES, ...departments]} draftKey={`concept-shift-template:${editing?.id ?? "new"}`}
      nameTaken={(name, id) => templates.some(item => item.id !== id && item.name.trim().toLowerCase() === name.toLowerCase())}
      isExisting={id => templates.some(item => item.id === id)}
      onSave={template => saveTemplate(template)} onDone={finish} />
  );
}

type WizardDraft = { template: ScheduleTemplate; step: number; touched: boolean };

/**
 * The approved Create Shift Template wizard. `appliesToOptions` fills "Who is the template for?"; `nameTaken` checks
 * duplicate names; `onSave` stores the finished template wherever the host keeps templates.
 */
export function ShiftTemplateWizard({ viewMode, editing, appliesToOptions, draftKey, nameTaken, isExisting, onSave, onDone }: {
  viewMode: ViewMode; editing: ScheduleTemplate | null; appliesToOptions: string[]; draftKey: string;
  nameTaken: (name: string, id: string) => boolean; isExisting: (id: string) => boolean; onSave: (template: ScheduleTemplate) => void; onDone: () => void;
}) {
  const initial = useCallback((): WizardDraft => ({ template: editing ? structuredClone(editing) : blankTemplate(newSetupId("schedule")), step: 0, touched: false }), [editing]);
  const saved = useDraft<WizardDraft>(draftKey, initial, d => !d.touched);
  const draft = saved.value.template, step = saved.value.step;
  const setStep = (next: number) => saved.setValue(current => ({ ...current, step: next }));
  const submitted = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [daysOpen, setDaysOpen] = useState(false);
  const isMobile = viewMode === "mobile";
  const set = (patch: Partial<ScheduleTemplate>) => { saved.setValue(current => ({ ...current, touched: true, template: { ...current.template, ...patch } })); setErrors({}); };
  const setPolicy = (key: "lateness" | "absence", patch: Partial<EscalationPolicy>) => set({ [key]: { ...draft[key], ...patch } } as Partial<ScheduleTemplate>);
  const setTime = (day: number, part: "start" | "end", value: string) => set({ times: { ...draft.times, [day]: { start: draft.times[day]?.start ?? "", end: draft.times[day]?.end ?? "", [part]: value } } });
  const toggleDay = (day: number) => set({ workDays: draft.workDays.includes(day) ? draft.workDays.filter(d => d !== day) : [...draft.workDays, day].sort((a, b) => WEEKDAY_ORDER.indexOf(a) - WEEKDAY_ORDER.indexOf(b)) });
  const orderedDays = WEEKDAY_ORDER.filter(day => draft.workDays.includes(day));
  const bad = (n: number, min = 0) => !Number.isFinite(n) || n < min;

  const validate = (index: number) => {
    const e: Record<string, string> = {};
    if (index === 0) {
      const name = draft.name.trim();
      if (!name) e.name = "Schedule Pattern Name is required.";
      else if (nameTaken(name, draft.id)) e.name = "A schedule pattern with this name already exists.";
    }
    if (index === 1) {
      if (!draft.appliesTo) e.appliesTo = "Choose who the template is for.";
      if (!draft.workDays.length) e.workDays = "Select at least one work day.";
      orderedDays.forEach(day => {
        const t = draft.times[day];
        if (!t?.start) e[`start-${day}`] = "Resumption Time is required.";
        if (!t?.end) e[`end-${day}`] = "Closing Time is required.";
        if (t?.start && t?.end && t.start === t.end) e[`end-${day}`] = "Closing Time must differ from Resumption Time.";
      });
      if (bad(draft.breakMinutes)) e.breakMinutes = "Enter 0 or more minutes.";
    }
    if (index === 2) {
      (["lateness", "absence"] as const).forEach(key => {
        const p = draft[key];
        if (!p.enabled) return;
        if (bad(p.after, key === "absence" ? 1 : 0)) e[`${key}-after`] = key === "absence" ? "Enter 1 hour or more." : "Enter 0 minutes or more.";
        if (bad(p.escalationThreshold, 1)) e[`${key}-threshold`] = "Enter 1 or more.";
        if (p.penalty === "Escalate to Disciplinary Action" && !p.disciplinaryType) e[`${key}-disciplinary`] = "Disciplinary Type is required.";
        if (p.penalty === "Salary Deduction" && (bad(p.deductionAmount) || p.deductionAmount <= 0)) e[`${key}-deduction`] = "Enter a deduction amount above 0.";
        if (p.penalty === "Salary Deduction" && p.deductionIsPercentage && p.deductionAmount > 100) e[`${key}-deduction`] = "A percentage cannot be more than 100.";
      });
      if (draft.overtime.enabled) {
        if (bad(draft.overtime.thresholdMinutes, 1)) e["overtime-threshold"] = "Enter 1 minute or more.";
        if (bad(draft.overtime.rate)) e["overtime-rate"] = "Enter 0 or more.";
      }
      if (draft.earlyClockIn.restrict && bad(draft.earlyClockIn.bufferMinutes)) e["early-buffer"] = "Enter 0 minutes or more.";
    }
    setErrors(e);
    if (Object.keys(e).length) {
      setTimeout(() => (document.querySelector("[aria-invalid=true]") as HTMLElement | null)?.focus(), 0);
      return false;
    }
    return true;
  };

  const next = (event: FormEvent) => {
    event.preventDefault();
    if (!validate(step)) return;
    if (step < 2) { setStep(step + 1); window.requestAnimationFrame(() => document.querySelector("main")?.scrollTo({ top: 0 })); return; }
    // One save per form: a second click (or Enter) while saving is ignored.
    if (submitted.current) return;
    submitted.current = true; setSubmitting(true);
    const times = Object.fromEntries(orderedDays.map(day => [day, draft.times[day]]));
    const id = draft.id || newSetupId("schedule");
    const updating = Boolean(editing) || isExisting(id);
    onSave({ ...draft, name: draft.name.trim(), description: draft.description.trim(), times, id, createdAt: editing?.createdAt ?? draft.createdAt ?? DEMO_DATE });
    toast.success(updating ? `${draft.name.trim()} updated.` : `${draft.name.trim()} created.`);
    saved.clear(false);
    onDone();
  };
  // Cancel leaves the form; the draft is kept so it can be finished later. Discard removes it.
  const cancel = () => onDone();
  const discard = () => { saved.clear(); setErrors({}); };

  const policy = (key: "lateness" | "absence", title: string, enableLabel: string, afterLabel: string, unit: string) => {
    const p = draft[key];
    return (
      <PolicySection title={title}>
        <Field id={`${key}-enabled`} label={enableLabel}><YesNo id={`${key}-enabled`} value={p.enabled} onChange={enabled => setPolicy(key, { enabled })} /></Field>
        {p.enabled && <>
          <Field id={`${key}-after`} label={afterLabel} required error={errors[`${key}-after`]}><UnitInput id={`${key}-after`} value={p.after} unit={unit} min={key === "absence" ? 1 : 0} onChange={after => setPolicy(key, { after })} invalid={Boolean(errors[`${key}-after`])} /></Field>
          <Field id={`${key}-threshold`} label="Escalation Threshold" required error={errors[`${key}-threshold`]}><UnitInput id={`${key}-threshold`} value={p.escalationThreshold} unit="Time(s)" min={1} onChange={escalationThreshold => setPolicy(key, { escalationThreshold })} invalid={Boolean(errors[`${key}-threshold`])} /></Field>
          <Field id={`${key}-penalty`} label="Penalty"><Choice id={`${key}-penalty`} value={p.penalty} options={PENALTY_TYPES} onChange={penalty => setPolicy(key, { penalty: penalty as EscalationPolicy["penalty"] })} /></Field>
          {p.penalty === "Escalate to Disciplinary Action" ? (
            <Field id={`${key}-disciplinary`} label="Disciplinary Type" required error={errors[`${key}-disciplinary`]}><Choice id={`${key}-disciplinary`} value={p.disciplinaryType} options={DISCIPLINARY_TYPES} onChange={disciplinaryType => setPolicy(key, { disciplinaryType })} invalid={Boolean(errors[`${key}-disciplinary`])} /></Field>
          ) : (
            <Field id={`${key}-deduction`} label="Deduction Amount" required error={errors[`${key}-deduction`]}>
              <Input id={`${key}-deduction`} type="number" min={0} value={Number.isFinite(p.deductionAmount) ? p.deductionAmount : ""} aria-invalid={Boolean(errors[`${key}-deduction`]) || undefined}
                onChange={event => setPolicy(key, { deductionAmount: event.target.value === "" ? Number.NaN : Number(event.target.value) })} className={FIELD} />
              <label className="mt-1 flex items-center gap-2 text-[12px] font-semibold" style={{ color: C.tertiary800 }}><Checkbox checked={p.deductionIsPercentage} onCheckedChange={value => setPolicy(key, { deductionIsPercentage: value === true })} /> Is Percentage</label>
            </Field>
          )}
        </>}
      </PolicySection>
    );
  };

  return (
    <Card className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2"><SaveIndicator status={saved.status} savedAt={saved.savedAt} onRetry={saved.retry} /><CardTip label={STEPS[step]}>{STEP_TIPS[step]}</CardTip></span>
        {saved.value.touched && <Button type="button" variant="ghost" size="sm" className="text-[12px]" onClick={discard}><Trash2 /> Discard draft</Button>}
      </div>
      {saved.restoredAt && saved.value.touched && <p className="-mt-5 rounded-md bg-muted px-3 py-2 text-[12px]" style={{ color: TEXT }} role="note">Your unfinished template was restored{step ? ` at step ${step + 1}, ${STEPS[step]}` : ""}. It stays saved as a draft on this device until you save it or discard the draft.</p>}
      <Stepper step={step} />
      <form onSubmit={next} noValidate className="grid gap-6" aria-label={STEPS[step]}>
        {step === 0 && (
          <div className={`grid gap-4 ${isMobile ? "" : "md:grid-cols-2"}`}>
            <Field id="pattern-name" label="Schedule Pattern Name" required error={errors.name}>
              <Input id="pattern-name" value={draft.name} maxLength={80} placeholder="e.g. Customer Service Department" aria-invalid={Boolean(errors.name) || undefined} aria-describedby={errors.name ? "pattern-name-error" : undefined} onChange={event => set({ name: event.target.value })} className={FIELD} />
            </Field>
            <Field id="pattern-type" label="Type" required hint={draft.type === "Rotational" ? "Rotational shifts are also used for call-in shifts." : "Fixed working days and times every week."}>
              <Choice id="pattern-type" value={draft.type} options={SCHEDULE_TYPES} onChange={type => set({ type: type as ScheduleTemplate["type"] })} />
            </Field>
            <div className="md:col-span-2">
              <Field id="pattern-description" label="Description"><Textarea id="pattern-description" value={draft.description} maxLength={300} rows={3} placeholder="What this schedule pattern is for" onChange={event => set({ description: event.target.value })} className="text-[13px]" /></Field>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-5">
            <div className="grid gap-4 md:max-w-sm">
              <p className="text-[13px] font-semibold" style={{ color: C.magenta }}>Changing this value resets roster</p>
              <Field id="applies-to" label="Who is the template for?" required error={errors.appliesTo}>
                <Choice id="applies-to" value={draft.appliesTo} options={appliesToOptions} onChange={appliesTo => set({ appliesTo })} invalid={Boolean(errors.appliesTo)} />
              </Field>
            </div>
            <p className="text-[13px] font-bold" style={{ color: C.magenta }}>Change of Time or Shift Name Resets Roster</p>
            <Field id="work-days" label="Select Work Days" required error={errors.workDays}>
              <Popover open={daysOpen} onOpenChange={setDaysOpen}>
                <PopoverTrigger asChild>
                  <button id="work-days" type="button" aria-invalid={Boolean(errors.workDays) || undefined} className={`${FIELD} flex w-full max-w-xl items-center justify-between rounded-md border border-input bg-white px-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}>
                    <span>{draft.workDays.length ? `${draft.workDays.length} item${draft.workDays.length === 1 ? "" : "s"} selected` : "Select work days"}</span><ChevronDown className="size-4 opacity-60" aria-hidden="true" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-64 p-1 font-['Poppins']">
                  <ul aria-label="Work days">
                    {WEEKDAY_ORDER.map(day => (
                      <li key={day}><label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-[13px] hover:bg-muted"><Checkbox checked={draft.workDays.includes(day)} onCheckedChange={() => toggleDay(day)} /> {WEEKDAY_NAMES[day]}</label></li>
                    ))}
                  </ul>
                </PopoverContent>
              </Popover>
            </Field>
            {orderedDays.length > 0 && (
              <div className="grid max-w-3xl gap-3 rounded-lg border border-border p-4">
                {orderedDays.map(day => (
                  <div key={day} className={`grid items-end gap-3 ${isMobile ? "grid-cols-2" : "grid-cols-[1fr_1fr_1fr]"}`}>
                    <span className={`${isMobile ? "col-span-2" : ""} pb-2.5 text-[13px] font-semibold`} style={{ color: C.tertiary800 }}>{WEEKDAY_NAMES[day]}</span>
                    <Field id={`start-${day}`} label="Resumption Time" error={errors[`start-${day}`]}><Input id={`start-${day}`} type="time" value={draft.times[day]?.start ?? ""} aria-invalid={Boolean(errors[`start-${day}`]) || undefined} aria-label={`${WEEKDAY_NAMES[day]} Resumption Time`} onChange={event => setTime(day, "start", event.target.value)} className={FIELD} /></Field>
                    <Field id={`end-${day}`} label="Closing Time" error={errors[`end-${day}`]}><Input id={`end-${day}`} type="time" value={draft.times[day]?.end ?? ""} aria-invalid={Boolean(errors[`end-${day}`]) || undefined} aria-label={`${WEEKDAY_NAMES[day]} Closing Time`} onChange={event => setTime(day, "end", event.target.value)} className={FIELD} /></Field>
                  </div>
                ))}
              </div>
            )}
            <div className="grid max-w-3xl gap-4 md:grid-cols-2">
              <Field id="break-time" label="Break Time" error={errors.breakMinutes}><UnitInput id="break-time" value={draft.breakMinutes} unit="Minute(s)" onChange={breakMinutes => set({ breakMinutes })} invalid={Boolean(errors.breakMinutes)} /></Field>
              <Field id="auto-clock-out" label="Auto Clock Out"><YesNo id="auto-clock-out" value={draft.autoClockOut} onChange={autoClockOut => set({ autoClockOut })} yes="Enabled" no="Disabled" /></Field>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-6">
            {policy("lateness", "Lateness Policy", "Enable Lateness Policy", "Grace Period", "Minute(s)")}
            {policy("absence", "Absent Policy", "Enable Absent Policy", "Absent After", "Hour(s)")}
            <PolicySection title="Overtime Policy">
              <Field id="overtime-enabled" label="Enable Overtime"><YesNo id="overtime-enabled" value={draft.overtime.enabled} onChange={enabled => set({ overtime: { ...draft.overtime, enabled } })} /></Field>
              {draft.overtime.enabled && <>
                <Field id="overtime-threshold" label="Overtime Threshold" required error={errors["overtime-threshold"]}><UnitInput id="overtime-threshold" value={draft.overtime.thresholdMinutes} unit="Minute(s)" min={1} onChange={thresholdMinutes => set({ overtime: { ...draft.overtime, thresholdMinutes } })} invalid={Boolean(errors["overtime-threshold"])} /></Field>
                <Field id="overtime-rate" label="Overtime Rate" required error={errors["overtime-rate"]}>
                  <Input id="overtime-rate" type="number" min={0} value={Number.isFinite(draft.overtime.rate) ? draft.overtime.rate : ""} aria-invalid={Boolean(errors["overtime-rate"]) || undefined} onChange={event => set({ overtime: { ...draft.overtime, rate: event.target.value === "" ? Number.NaN : Number(event.target.value) } })} className={FIELD} />
                  <label className="mt-1 flex items-center gap-2 text-[12px] font-semibold" style={{ color: C.tertiary800 }}><Checkbox checked={draft.overtime.isPercentage} onCheckedChange={value => set({ overtime: { ...draft.overtime, isPercentage: value === true } })} /> Is Percentage</label>
                </Field>
                <Field id="overtime-approval" label="Approval Required"><Choice id="overtime-approval" value={draft.overtime.approval} options={APPROVAL_OPTIONS} onChange={approval => set({ overtime: { ...draft.overtime, approval: approval as ScheduleTemplate["overtime"]["approval"] } })} /></Field>
              </>}
            </PolicySection>
            <PolicySection title="Early Clock-In Policy">
              <Field id="early-restrict" label="Restrict Early Clock-In"><YesNo id="early-restrict" value={draft.earlyClockIn.restrict} onChange={restrict => set({ earlyClockIn: { ...draft.earlyClockIn, restrict } })} /></Field>
              {draft.earlyClockIn.restrict && <Field id="early-buffer" label="Clock-In Buffer" error={errors["early-buffer"]}><UnitInput id="early-buffer" value={draft.earlyClockIn.bufferMinutes} unit="Minute(s)" onChange={bufferMinutes => set({ earlyClockIn: { ...draft.earlyClockIn, bufferMinutes } })} invalid={Boolean(errors["early-buffer"])} /></Field>}
            </PolicySection>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <div className="flex gap-2">
            {step > 0 ? <Button type="button" variant="outline" onClick={() => { setErrors({}); setStep(step - 1); }}>Back</Button> : <Button type="button" variant="outline" onClick={cancel}>Cancel</Button>}
          </div>
          <Button type="submit" disabled={submitting}>{step < 2 ? "Next" : editing ? "Save Changes" : "Save & Proceed"}</Button>
        </div>
      </form>
    </Card>
  );
}
