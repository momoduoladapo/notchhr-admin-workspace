// Learning & Development dialogs, as drawn in Figma: create / preview / created / view for trainings, budgets and
// courses, request feedback and its preview, view feedback, Create Cost, and training request details. The prototype
// journeys are kept: Create → Save and Preview → Create → Created → View or View All. The Concept uses the same
// dialogs; `concept` only sets the text colour.
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, CircleCheckBig, CircleMinus, CirclePlus, CircleX, Pencil } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  BUDGET_DEPARTMENTS, COURSE_REVIEWS, COURSE_TYPES, FEEDBACK_QUESTIONS, INVITEE_OPTIONS, RATING_QUESTIONS, REVIEWS, SUBMISSION, SUBMITTERS, TRAINING_TYPES,
  budgetDraftFrom, budgetErrors, courseDraftFrom, courseErrors, draftFromTraining, emptyBudgetDraft, emptyCourseDraft, emptyTrainingDraft, hasDrawnFeedback, hasDrawnReviews,
  ldActions, ldDate, ldTime, naira, trainingErrors, useLd, type BudgetDraft, type CourseDraft, type RequestStatus, type TrainingDraft,
} from "./ldData";
import { AllocationBars, FOCUS, PINK, PURPLE, SimpleSelect, Stars, TEXT } from "./ldUi";
import type { LdPage } from "./LdModule";

const requestArt = new URL("./art/request.png", import.meta.url).href;
const WIDE = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-5xl";
const MID = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-3xl";
type FeedbackDraft = { questions: string[]; note: string; certificate: boolean };
export type LdDialog = null
  | { kind: "create-training"; draft?: TrainingDraft } | { kind: "preview-training"; draft: TrainingDraft } | { kind: "training-created"; id: string } | { kind: "training-details"; id: string }
  | { kind: "request-feedback"; trainingId: string; draft?: FeedbackDraft } | { kind: "feedback-preview"; trainingId: string; draft: FeedbackDraft } | { kind: "feedback-created"; trainingId: string }
  | { kind: "view-feedback"; trainingId: string; back?: LdDialog }
  | { kind: "create-budget"; draft?: BudgetDraft } | { kind: "preview-budget"; draft: BudgetDraft } | { kind: "budget-created"; id: string } | { kind: "view-budget"; id: string }
  | { kind: "create-course"; draft?: CourseDraft } | { kind: "preview-course"; draft: CourseDraft } | { kind: "course-created"; id: string } | { kind: "view-course"; id: string }
  | { kind: "create-cost" } | { kind: "request-details"; id: string } | { kind: "request-decided"; id: string; status: RequestStatus };
type SetDialog = (dialog: LdDialog) => void;
const pink = { className: "text-white hover:opacity-90", style: { background: PINK } } as const;
const softPink = { className: "hover:opacity-90", style: { background: "#f8d3e9", color: PINK } } as const;

// ─── Building blocks ──────────────────────────────────────────────────────────
function Head({ title, actions, description }: { title: React.ReactNode; actions?: React.ReactNode; description?: string }) {
  return (
    <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-border pb-3 pr-8 text-left">
      <DialogTitle className="text-base font-medium" style={{ color: TEXT }}>{title}</DialogTitle>
      <DialogDescription className="sr-only">{description ?? (typeof title === "string" ? title : "Learning & Development")}</DialogDescription>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </DialogHeader>
  );
}
function Shown({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`min-w-0 border-b border-border pb-2 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="mb-1 text-[13px] font-medium" style={{ color: TEXT }}>{label}</p>
      <div className="text-[12px]" style={{ color: TEXT }}>{children}</div>
    </div>
  );
}
function Field({ label, id, error, children, optional = false }: { label: string; id: string; error?: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label htmlFor={id} className="text-[13px] font-normal" style={{ color: TEXT }}>{label}{optional && <em className="ml-1 font-normal not-italic opacity-80">(Optional)</em>}</Label>
      {children}
      {error && <p className="text-[11px] text-[var(--s-error)]" role="alert">{error}</p>}
    </div>
  );
}
const Chip = ({ name, onRemove }: { name: string; onRemove?: () => void }) => (
  <span className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[12px]" style={{ background: "#f8d3e9", color: PINK }}>
    {name}{onRemove && <button type="button" aria-label={`Remove ${name}`} className={`rounded-full ${FOCUS}`} onClick={onRemove}><CircleX className="size-3.5" /></button>}
  </span>
);
function Created({ open, title, onClose, onView, onAll, allLabel }: { open: boolean; title: string; onClose: () => void; onView: () => void; onAll: () => void; allLabel: string }) {
  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className={`${MID} sm:max-w-2xl`}>
        <Head title={title} />
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <CircleCheckBig className="size-24 text-[#3aa652]" strokeWidth={1.4} aria-hidden="true" />
          <p className="text-[13px]" style={{ color: TEXT }} role="status">{title}</p>
          <div className="flex gap-2"><Button type="button" size="sm" {...pink} onClick={onView}>View</Button><Button type="button" size="sm" onClick={onAll}>{allLabel}</Button></div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Add Invitees: type to find employees, choose them, remove them from the chips. */
function InviteePicker({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = term ? INVITEE_OPTIONS.filter(name => !value.includes(name) && name.toLowerCase().includes(term)) : [];
  return (
    <div className="grid gap-2">
      <Input id="ld-invitees" value={query} onChange={e => setQuery(e.target.value)} placeholder="Select Employees" aria-label="Add Invitees" className="h-9 text-xs" autoComplete="off"
        onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); if (matches[0]) { onChange([...value, matches[0]]); setQuery(""); } } }} />
      {term && (
        <ul className="max-h-40 overflow-y-auto rounded-md border border-border bg-[var(--c-white)] p-1" role="listbox" aria-label="Matching employees">
          {matches.length === 0 && <li className="px-2 py-1 text-[11px]" style={{ color: TEXT }}>No matching employees</li>}
          {matches.map(name => <li key={name}><button type="button" role="option" aria-selected="false" className={`w-full rounded px-2 py-1 text-left text-[12px] hover:bg-muted ${FOCUS}`} style={{ color: TEXT }} onClick={() => { onChange([...value, name]); setQuery(""); }}>{name}</button></li>)}
        </ul>
      )}
      {value.length > 0 && <div className="flex flex-wrap gap-1.5" aria-label="Invitees">{value.map(name => <Chip key={name} name={name} onRemove={() => onChange(value.filter(n => n !== name))} />)}</div>}
    </div>
  );
}

// ─── Trainings ────────────────────────────────────────────────────────────────
function TrainingForm({ initial, setDialog }: { initial?: TrainingDraft; setDialog: SetDialog }) {
  const [d, setD] = useState<TrainingDraft>(initial ?? emptyTrainingDraft());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<TrainingDraft>) => setD(prev => ({ ...prev, ...patch }));
  const setCourse = (i: number, patch: Partial<TrainingDraft["courses"][number]>) => set({ courses: d.courses.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const preview = () => { const e = trainingErrors(d); setErrors(e); if (Object.keys(e).length === 0) setDialog({ kind: "preview-training", draft: d }); };
  return (
    <form className="grid gap-4" onSubmit={e => { e.preventDefault(); preview(); }} noValidate>
      <Field label="Training Name" id="ld-t-name" error={errors.name}><Input id="ld-t-name" value={d.name} onChange={e => set({ name: e.target.value })} placeholder="Business Solution" className="h-9 text-xs" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Training Type" id="ld-t-type" error={errors.type}>
          <SimpleSelect label="Training Type" placeholder="Select training type" value={d.type} options={TRAINING_TYPES} onChange={type => set({ type: type as TrainingDraft["type"] })} className="w-full h-9" />
        </Field>
        {d.type === "LMS" ? (
          <Field label="Course Category" id="ld-t-cat" optional>
            <Input id="ld-t-cat" value={d.category} onChange={e => set({ category: e.target.value })} placeholder="Please select a category" className="h-9 text-xs" aria-describedby="ld-t-cat-note" />
            <span id="ld-t-cat-note" className="text-[10px]" style={{ color: TEXT }}>The design does not list the categories, so type one.</span>
          </Field>
        ) : (
          <Field label="Training Location / URL" id="ld-t-loc">
            <Input id="ld-t-loc" value={d.location} onChange={e => set({ location: e.target.value })} disabled={!d.type} placeholder={!d.type ? "Please select a training type first" : d.type === "Online" ? "https://meet.google.com/xdy-tou4" : "Lagos Business School, Lekki Ajah, Lagos State"} className="h-9 text-xs" />
          </Field>
        )}
      </div>
      {d.courses.map((c, i) => (
        <div key={i} className="grid gap-4 sm:grid-cols-2">
          <Field label="Course Title" id={`ld-t-course-${i}`} error={i === 0 ? errors.course : undefined}><Input id={`ld-t-course-${i}`} value={c.title} onChange={e => setCourse(i, { title: e.target.value })} placeholder={i === 0 ? "Business Solutions For Multinationals" : "Select a Course"} className="h-9 text-xs" /></Field>
          <Field label="Facilitator" id={`ld-t-fac-${i}`}><Input id={`ld-t-fac-${i}`} value={c.facilitator} onChange={e => setCourse(i, { facilitator: e.target.value })} placeholder={i === 0 ? "Albert Einstein" : "Enter Facilitator Name"} className="h-9 text-xs" /></Field>
          {i > 0 && <button type="button" className={`flex items-center gap-1 justify-self-start rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => set({ courses: d.courses.filter((_, j) => j !== i) })}><CircleMinus className="size-4" />Remove Course</button>}
        </div>
      ))}
      <button type="button" className={`flex items-center gap-1 justify-self-end rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => set({ courses: [...d.courses, { title: "", facilitator: "" }] })}><CirclePlus className="size-4" />Add New Course</button>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Start Date" id="ld-t-sd" error={errors.startDate}><Input id="ld-t-sd" type="date" value={d.startDate} onChange={e => set({ startDate: e.target.value })} className="h-9 text-xs" /></Field>
        <Field label="End Date" id="ld-t-ed" error={errors.endDate}><Input id="ld-t-ed" type="date" value={d.endDate} onChange={e => set({ endDate: e.target.value })} className="h-9 text-xs" /></Field>
        <Field label="Start Time" id="ld-t-st"><Input id="ld-t-st" type="time" value={d.startTime} onChange={e => set({ startTime: e.target.value })} className="h-9 text-xs" /></Field>
        <Field label="End Time" id="ld-t-et"><Input id="ld-t-et" type="time" value={d.endTime} onChange={e => set({ endTime: e.target.value })} className="h-9 text-xs" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Field label="Add Invitees" id="ld-invitees"><InviteePicker value={d.invitees} onChange={invitees => set({ invitees })} /></Field>
        <Field label="Cost Per Employee" id="ld-t-cpe"><Input id="ld-t-cpe" inputMode="numeric" value={d.costPerEmployee} onChange={e => set({ costPerEmployee: e.target.value.replace(/[^\d]/g, "") })} placeholder="₦24509" className="h-9 text-xs" /></Field>
        <Field label="Total Cost" id="ld-t-tc"><Input id="ld-t-tc" inputMode="numeric" value={d.totalCost} onChange={e => set({ totalCost: e.target.value.replace(/[^\d]/g, "") })} placeholder="₦43524509" className="h-9 text-xs" /></Field>
      </div>
      <div><Button type="submit" size="sm">Save and Preview</Button></div>
    </form>
  );
}

function TrainingFacts({ name, type, location, category, courses, startDate, endDate, startTime, endTime, invitees, costPerEmployee, totalCost }: {
  name?: string; type: string; location: string; category?: string; courses: Array<{ title: string; facilitator: string }>; startDate: string; endDate: string; startTime: string; endTime: string; invitees: string[]; costPerEmployee: number | null; totalCost: number | null;
}) {
  const dash = (v: string) => v || "N/A";
  return (
    <div className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
      {name !== undefined && <Shown label="Training Name">{dash(name)}</Shown>}
      <Shown label="Training Type">{dash(type)}</Shown>
      <Shown label="Course Title">{courses.map(c => c.title).filter(Boolean).join(", ") || "N/A"}</Shown>
      {type === "LMS" ? <Shown label="Course Category">{dash(category ?? "")}</Shown> : <Shown label="Training Location / URL">{dash(location)}</Shown>}
      <Shown label="Facilitator">{courses.map(c => c.facilitator).filter(Boolean).join(", ") || "N/A"}</Shown>
      <div className="grid grid-cols-2 gap-4">
        <Shown label="Date">{startDate ? `${ldDate(startDate)} - ${ldDate(endDate)}` : "N/A"}</Shown>
        <Shown label="Time">{startTime ? `${ldTime(startTime)} - ${ldTime(endTime)}` : "N/A"}</Shown>
      </div>
      <Shown label="Invitees">{invitees.length ? <span className="flex flex-wrap gap-1.5">{invitees.map(n => <Chip key={n} name={n} />)}</span> : "N/A"}</Shown>
      <div className="grid grid-cols-2 gap-4">
        <Shown label="Cost Per Employee">{naira(costPerEmployee)}</Shown>
        <Shown label="Total Cost">{naira(totalCost)}</Shown>
      </div>
    </div>
  );
}
const num = (v: string) => (v ? Number(v) : null);

// ─── Feedback ─────────────────────────────────────────────────────────────────
function FeedbackHeader({ name, course, cost, back, actions }: { name: string; course: string; cost: number | null; back?: () => void; actions?: React.ReactNode }) {
  return (
    <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-border pb-3 pr-8 text-left">
      <div className="flex items-center gap-2">
        {back && <button type="button" aria-label="Back" className={`rounded p-1 ${FOCUS}`} style={{ color: TEXT }} onClick={back}><ChevronLeft className="size-4" /></button>}
        <DialogTitle className="text-base font-medium" style={{ color: TEXT }}>{name} Training</DialogTitle>
        <DialogDescription className="sr-only">Feedback for {name}</DialogDescription>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-[12px]" style={{ color: TEXT }}>
        <div><p className="text-[13px] font-medium">Course Title</p><p>{course || "N/A"}</p></div>
        <div className="border-l border-border pl-4"><p className="text-[13px] font-medium">Training Cost</p><p>{naira(cost)}</p></div>
        {actions}
      </div>
    </DialogHeader>
  );
}

function RequestFeedbackForm({ trainingId, initial, setDialog }: { trainingId: string; initial?: FeedbackDraft; setDialog: SetDialog }) {
  const { customQuestions } = useLd();
  const all = [...FEEDBACK_QUESTIONS, ...customQuestions];
  const [d, setD] = useState<FeedbackDraft>(initial ?? { questions: [], note: "", certificate: false });
  const [custom, setCustom] = useState<{ title: string; description: string } | null>(null);
  const [error, setError] = useState("");
  const allSelected = all.every(q => d.questions.includes(q));
  const toggle = (q: string, on: boolean) => setD({ ...d, questions: on ? [...d.questions, q] : d.questions.filter(x => x !== q) });
  const addCustom = () => {
    const title = custom?.title.trim(); if (!title) return;
    ldActions.addCustomQuestion(title); setD({ ...d, questions: [...d.questions, title] }); setCustom(null);
  };
  return (
    <form className="grid gap-6 md:grid-cols-2" onSubmit={e => { e.preventDefault(); if (!d.questions.length) { setError("Choose at least one feedback question."); return; } setDialog({ kind: "feedback-preview", trainingId, draft: d }); }}>
      <fieldset className="grid content-start gap-2">
        <legend className="sr-only">Feedback Questions</legend>
        <label className="flex items-center gap-2 border-b border-border pb-2 text-[13px]" style={{ color: TEXT }}><Checkbox checked={allSelected} onCheckedChange={on => setD({ ...d, questions: on === true ? all : [] })} aria-label="Select all feedback questions" />Feedback Questions</label>
        {all.map(q => <label key={q} className="flex items-start gap-2 text-[12px]" style={{ color: TEXT }}><Checkbox className="mt-0.5" checked={d.questions.includes(q)} onCheckedChange={on => toggle(q, on === true)} />{q}</label>)}
        {custom ? (
          <div className="grid gap-2 rounded-md border border-border p-3">
            <Input value={custom.title} onChange={e => setCustom({ ...custom, title: e.target.value })} placeholder="Enter Question Title" aria-label="Question Title" className="h-8 text-xs" autoFocus />
            <Input value={custom.description} onChange={e => setCustom({ ...custom, description: e.target.value })} placeholder="Enter Description (Optional)" aria-label="Description (Optional)" className="h-8 text-xs" />
            <div className="flex gap-2"><Button type="button" size="sm" className="h-7 text-xs" disabled={!custom.title.trim()} onClick={addCustom}>Add Question</Button><Button type="button" size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setCustom(null)}>Cancel</Button></div>
          </div>
        ) : <button type="button" className={`flex items-center gap-1 justify-self-start rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => setCustom({ title: "", description: "" })}><CirclePlus className="size-4" />Create Custom Question</button>}
        {error && <p className="text-[11px] text-[var(--s-error)]" role="alert">{error}</p>}
      </fieldset>
      <div className="grid content-start gap-4">
        <Field label="Special Note" id="ld-fb-note" optional><Textarea id="ld-fb-note" value={d.note} onChange={e => setD({ ...d, note: e.target.value })} className="min-h-36 text-xs" /></Field>
        <div className="grid gap-1.5"><p className="text-[13px]" style={{ color: TEXT }}>Other Requirements <em className="not-italic opacity-80">(Optional)</em></p><label className="flex items-center gap-2 text-[12px]" style={{ color: TEXT }}><Checkbox checked={d.certificate} onCheckedChange={on => setD({ ...d, certificate: on === true })} />Upload Certificate Obtained</label></div>
      </div>
      <div className="md:col-span-2"><Button type="submit" size="sm">Save and Preview</Button></div>
    </form>
  );
}

function ViewFeedback({ trainingId, back, setDialog }: { trainingId: string; back?: LdDialog; setDialog: SetDialog }) {
  const { trainings, feedbackRequests } = useLd();
  const training = trainings.find(t => t.id === trainingId);
  const [index, setIndex] = useState(0);
  if (!training) return null;
  const drawn = hasDrawnFeedback(trainingId);
  const requested = feedbackRequests.find(f => f.trainingId === trainingId);
  const submitter = SUBMITTERS[index];
  return (
    <>
      <FeedbackHeader name={training.name} course={training.course} cost={training.cost} back={back ? () => setDialog(back) : undefined}
        actions={<Button type="button" size="sm" onClick={() => setDialog({ kind: "create-training", draft: draftFromTraining(training) })}>Reschedule Training</Button>} />
      <div className="grid gap-6 md:grid-cols-2">
        <section aria-label="Comments and Reviews">
          <h3 className="mb-3 border-b border-border pb-2 text-[13px] font-medium" style={{ color: TEXT }}>Comments and Reviews</h3>
          {drawn ? (
            <ul className="grid gap-4">{REVIEWS.map(r => (
              <li key={r.name} className="grid gap-1" style={{ color: TEXT }}>
                <span className="flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-full text-[10px] font-semibold text-white" style={{ background: PURPLE }} aria-hidden="true">{r.name.split(" ").map(p => p[0]).join("")}</span><strong className="text-[13px] font-medium">{r.name}</strong></span>
                <span className="flex items-center gap-2 text-[12px]"><Stars value={r.stars} label={r.name} />{r.comment}</span>
              </li>
            ))}</ul>
          ) : <p className="text-[12px]" style={{ color: TEXT }}>There are no reviews yet.</p>}
        </section>
        <section aria-label="Feedback submission">
          <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
            <h3 className="text-[13px] font-medium" style={{ color: TEXT }}>{drawn ? `${submitter} Feedback Submission` : "Feedback Submissions"}</h3>
            {drawn && <div className="flex gap-1">
              <button type="button" aria-label="Previous submission" disabled={index === 0} className={`rounded p-1 disabled:opacity-40 ${FOCUS}`} style={{ color: TEXT }} onClick={() => setIndex(index - 1)}><ChevronLeft className="size-4" /></button>
              <button type="button" aria-label="Next submission" disabled={index === SUBMITTERS.length - 1} className={`rounded p-1 disabled:opacity-40 ${FOCUS}`} style={{ color: TEXT }} onClick={() => setIndex(index + 1)}><ChevronRight className="size-4" /></button>
            </div>}
          </div>
          {drawn ? (
            <ol className="grid gap-3" aria-label={`Answers from ${submitter}`}>
              {Object.entries(SUBMISSION).map(([question, answer]) => (
                <li key={question} className="grid gap-1 text-[12px]" style={{ color: TEXT }}>
                  <span className="flex items-start gap-2"><Checkbox checked disabled aria-hidden="true" className="mt-0.5" />{question}</span>
                  {RATING_QUESTIONS.has(question) ? <span className="pl-6"><Stars value={Number(answer)} label={question} /></span> : <span className="whitespace-pre-line rounded-md border border-border px-3 py-2 italic">{String(answer)}</span>}
                </li>
              ))}
            </ol>
          ) : (
            <div className="grid gap-2 text-[12px]" style={{ color: TEXT }}>
              <p role="status">There are no submissions yet.</p>
              {requested && <p>Feedback was requested on {new Date(requested.createdAt).toLocaleDateString("en-GB")} with {requested.questions.length} question{requested.questions.length === 1 ? "" : "s"}.</p>}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

// ─── Budgets and courses ──────────────────────────────────────────────────────
function BudgetForm({ initial, setDialog }: { initial?: BudgetDraft; setDialog: SetDialog }) {
  const [d, setD] = useState<BudgetDraft>(initial ?? emptyBudgetDraft());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<BudgetDraft>) => setD(prev => ({ ...prev, ...patch }));
  return (
    <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); const er = budgetErrors(d); setErrors(er); if (!Object.keys(er).length) setDialog({ kind: "preview-budget", draft: d }); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Budget Name" id="ld-b-name" error={errors.name}><Input id="ld-b-name" value={d.name} onChange={e => set({ name: e.target.value })} placeholder="Business Solutions" className="h-9 text-xs" /></Field>
        <Field label="Department" id="ld-b-dep" error={errors.department}><SimpleSelect label="Department" placeholder="Select Department" value={d.department} options={BUDGET_DEPARTMENTS} onChange={department => set({ department })} className="w-full h-9" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Amount To Allocate (₦)" id="ld-b-amt" error={errors.amount}><Input id="ld-b-amt" inputMode="numeric" value={d.amount} onChange={e => set({ amount: e.target.value.replace(/[^\d]/g, "") })} placeholder="₦7409330" className="h-9 text-xs" /></Field>
        <Field label="Start Date" id="ld-b-sd" error={errors.startDate}><Input id="ld-b-sd" type="date" value={d.startDate} onChange={e => set({ startDate: e.target.value })} className="h-9 text-xs" /></Field>
        <Field label="End Date" id="ld-b-ed" error={errors.endDate}><Input id="ld-b-ed" type="date" value={d.endDate} onChange={e => set({ endDate: e.target.value })} className="h-9 text-xs" /></Field>
      </div>
      <div><Button type="submit" size="sm">Save and Preview</Button></div>
    </form>
  );
}
function CourseForm({ initial, setDialog }: { initial?: CourseDraft; setDialog: SetDialog }) {
  const [d, setD] = useState<CourseDraft>(initial ?? emptyCourseDraft());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const setSkill = (i: number, patch: Partial<CourseDraft["skills"][number]>) => setD({ ...d, skills: d.skills.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  return (
    <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); const er = courseErrors(d); setErrors(er); if (!Object.keys(er).length) setDialog({ kind: "preview-course", draft: d }); }}>
      <Field label="Course Category" id="ld-c-cat" error={errors.category}><SimpleSelect label="Course Category" placeholder="Select Course Type" value={d.category} options={[...COURSE_TYPES]} onChange={category => setD({ ...d, category })} className="w-full h-9" /></Field>
      <Field label="Course Title" id="ld-c-title" error={errors.title}><Input id="ld-c-title" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} placeholder="Business Solution For Multinationals" className="h-9 text-xs" /></Field>
      {d.skills.map((s, i) => (
        <div key={i} className="grid gap-4 sm:grid-cols-2">
          <Field label="Skill" id={`ld-c-skill-${i}`}><Input id={`ld-c-skill-${i}`} value={s.skill} onChange={e => setSkill(i, { skill: e.target.value })} placeholder={i === 0 ? "Sales" : "Add a Skill"} className="h-9 text-xs" /></Field>
          <Field label="Rating (1 - Lowest, 10-Highest)" id={`ld-c-rating-${i}`} error={errors[`rating${i}`]}><Input id={`ld-c-rating-${i}`} inputMode="numeric" value={s.rating} onChange={e => setSkill(i, { rating: e.target.value.replace(/[^\d]/g, "").slice(0, 2) })} placeholder={i === 0 ? "7" : "Add Rating"} className="h-9 text-xs" /></Field>
          {i > 0 && <button type="button" className={`flex items-center gap-1 justify-self-start rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => setD({ ...d, skills: d.skills.filter((_, j) => j !== i) })}><CircleMinus className="size-4" />Remove Skill</button>}
        </div>
      ))}
      <button type="button" className={`flex items-center gap-1 justify-self-end rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => setD({ ...d, skills: [...d.skills, { skill: "", rating: "" }] })}><CirclePlus className="size-4" />Add New Skill</button>
      <div><Button type="submit" size="sm">Save and Preview</Button></div>
    </form>
  );
}

/** Create Cost: drawn in Figma with a Save and Preview link to Preview Training, but nothing in the design opens it. */
function CreateCostForm({ setDialog }: { setDialog: SetDialog }) {
  const [f, setF] = useState({ business: "", department: "", cadre: "", type: "", program: "", location: "", name: "", facilitator: "", startDate: "", endDate: "", startTime: "", endTime: "" });
  const set = (patch: Partial<typeof f>) => setF(prev => ({ ...prev, ...patch }));
  const toTraining = (): TrainingDraft => ({ ...emptyTrainingDraft(), name: f.name, type: f.type as TrainingDraft["type"], location: f.location, courses: [{ title: f.name, facilitator: f.facilitator }], startDate: f.startDate, endDate: f.endDate, startTime: f.startTime, endTime: f.endTime });
  return (
    <form className="grid gap-4" onSubmit={e => { e.preventDefault(); setDialog({ kind: "preview-training", draft: toTraining() }); }}>
      <div className="flex flex-wrap items-center gap-2"><span className="text-[13px]" style={{ color: TEXT }}>Create Budget For</span>
        <SimpleSelect label="Business / Vertical" value={f.business} options={["All", "MyXalary", "Notch", "X3 Leasing"]} onChange={business => set({ business })} className="w-40" />
        <SimpleSelect label="Department" value={f.department} options={["All", "Marketing", "Sales", "Networking"]} onChange={department => set({ department })} className="w-36" />
        <SimpleSelect label="Cadre" value={f.cadre} options={["All", "Executive", "HOD’s", "Managers"]} onChange={cadre => set({ cadre })} className="w-32" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Training Type" id="ld-cc-type"><SimpleSelect label="Training Type" placeholder="Select training type" value={f.type} options={TRAINING_TYPES} onChange={type => set({ type })} className="w-full h-9" /></Field>
        <Field label="Program Type" id="ld-cc-prog"><SimpleSelect label="Program Type" placeholder="Select program type" value={f.program} options={["Behavioural", "Technical"]} onChange={program => set({ program })} className="w-full h-9" /></Field>
        <Field label="Training Location" id="ld-cc-loc"><Input id="ld-cc-loc" value={f.location} onChange={e => set({ location: e.target.value })} placeholder="ATB Techsoft Solutions Limited" className="h-9 text-xs" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Program Name" id="ld-cc-name"><Input id="ld-cc-name" value={f.name} onChange={e => set({ name: e.target.value })} placeholder="Business Solutions For Multinationals" className="h-9 text-xs" /></Field>
        <Field label="Facilitator" id="ld-cc-fac"><Input id="ld-cc-fac" value={f.facilitator} onChange={e => set({ facilitator: e.target.value })} placeholder="Albert Einstein" className="h-9 text-xs" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Start Date" id="ld-cc-sd"><Input id="ld-cc-sd" type="date" value={f.startDate} onChange={e => set({ startDate: e.target.value })} className="h-9 text-xs" /></Field>
        <Field label="End Date" id="ld-cc-ed"><Input id="ld-cc-ed" type="date" value={f.endDate} onChange={e => set({ endDate: e.target.value })} className="h-9 text-xs" /></Field>
        <Field label="Start Time" id="ld-cc-st"><Input id="ld-cc-st" type="time" value={f.startTime} onChange={e => set({ startTime: e.target.value })} className="h-9 text-xs" /></Field>
        <Field label="End Time" id="ld-cc-et"><Input id="ld-cc-et" type="time" value={f.endTime} onChange={e => set({ endTime: e.target.value })} className="h-9 text-xs" /></Field>
      </div>
      <div><Button type="submit" size="sm">Save and Preview</Button></div>
    </form>
  );
}

// ─── All dialogs ──────────────────────────────────────────────────────────────
export function LdDialogs({ dialog, setDialog, onNavigate, concept = false }: { dialog: LdDialog; setDialog: SetDialog; onNavigate: (page: LdPage) => void; concept?: boolean }) {
  const { trainings, budgets, courses, requests } = useLd();
  const close = () => setDialog(null);
  const kind = dialog?.kind;
  const scope = concept ? "[--c-tertiary400:#5e5873]" : "";
  const shell = (open: boolean, size: string, children: React.ReactNode, label?: string) => (
    <Dialog open={open} onOpenChange={o => !o && close()}><DialogContent className={`${size} ${scope}`} aria-label={label}>{children}</DialogContent></Dialog>
  );
  // Keep the last training draft so the preview's Edit Training returns to the filled form.
  const [lastTraining, setLastTraining] = useState<TrainingDraft | undefined>();
  useEffect(() => { if (dialog?.kind === "preview-training") setLastTraining(dialog.draft); }, [dialog]);

  const training = dialog && "id" in dialog && (kind === "training-created" || kind === "training-details") ? trainings.find(t => t.id === dialog.id) : undefined;
  const fbTraining = dialog && "trainingId" in dialog ? trainings.find(t => t.id === dialog.trainingId) : undefined;
  const budget = dialog && "id" in dialog && (kind === "budget-created" || kind === "view-budget") ? budgets.find(b => b.id === dialog.id) : undefined;
  const course = dialog && "id" in dialog && (kind === "course-created" || kind === "view-course") ? courses.find(c => c.id === dialog.id) : undefined;
  const request = dialog && "id" in dialog && (kind === "request-details" || kind === "request-decided") ? requests.find(r => r.id === dialog.id) : undefined;

  return (
    <>
      {/* Trainings */}
      {shell(kind === "create-training", WIDE, <>
        <Head title={dialog?.kind === "create-training" && dialog.draft?.id ? "Reschedule Training" : "Create Training"} />
        {dialog?.kind === "create-training" && <TrainingForm key={JSON.stringify(dialog.draft ?? null)} initial={dialog.draft} setDialog={setDialog} />}
      </>)}
      {shell(kind === "preview-training", WIDE, dialog?.kind === "preview-training" && <>
        <Head title={<span className="flex items-center gap-2">{dialog.draft.id ? "Reschedule Training Preview" : "Create Training Preview"}<button type="button" aria-label="Edit training" className={`rounded p-1 ${FOCUS}`} onClick={() => setDialog({ kind: "create-training", draft: dialog.draft })}><Pencil className="size-3.5" /></button></span>} />
        <TrainingFacts name={dialog.draft.name} type={dialog.draft.type} location={dialog.draft.location} category={dialog.draft.category} courses={dialog.draft.courses} startDate={dialog.draft.startDate} endDate={dialog.draft.endDate} startTime={dialog.draft.startTime} endTime={dialog.draft.endTime} invitees={dialog.draft.invitees} costPerEmployee={num(dialog.draft.costPerEmployee)} totalCost={num(dialog.draft.totalCost)} />
        <div className="flex gap-2">
          <Button type="button" size="sm" {...softPink} onClick={() => setDialog({ kind: "create-training", draft: lastTraining ?? dialog.draft })}>Edit Training</Button>
          <Button type="button" size="sm" onClick={() => { const t = ldActions.saveTraining(dialog.draft); setDialog({ kind: "training-created", id: t.id }); }}>{dialog.draft.id ? "Save Training" : "Create Training"}</Button>
        </div>
      </>)}
      <Created open={kind === "training-created"} title={training && !training.created ? "Training Saved" : "Training Created"} onClose={close} onView={() => training && setDialog({ kind: "training-details", id: training.id })} onAll={() => { close(); onNavigate("trainings"); }} allLabel="View All Trainings" />
      {shell(kind === "training-details", WIDE, training && <>
        <Head title={`${training.name} Training`} actions={<>
          <Button type="button" size="sm" {...softPink} onClick={() => setDialog({ kind: "create-training", draft: draftFromTraining(training) })}>Reschedule Training</Button>
          <Button type="button" size="sm" {...pink} onClick={() => setDialog({ kind: "view-feedback", trainingId: training.id, back: { kind: "training-details", id: training.id } })}>View Feedback</Button>
          <Button type="button" size="sm" onClick={() => setDialog({ kind: "request-feedback", trainingId: training.id })}>Request Feedback</Button>
        </>} />
        <TrainingFacts type={training.type ?? ""} location={training.details?.location ?? ""} category={training.details?.category} courses={[{ title: training.course, facilitator: training.facilitator }, ...(training.extraCourses ?? [])]}
          startDate={training.details?.startDate ?? ""} endDate={training.details?.endDate ?? ""} startTime={training.details?.startTime ?? ""} endTime={training.details?.endTime ?? ""}
          invitees={training.details?.invitees ?? []} costPerEmployee={training.details?.costPerEmployee ?? null} totalCost={training.details?.totalCost ?? null} />
        {!training.details && <p className="text-[11px]" style={{ color: TEXT }}>Location, date, time and invitees are not in the sample for this training.</p>}
      </>)}

      {/* Feedback */}
      {shell(kind === "request-feedback", WIDE, fbTraining && dialog?.kind === "request-feedback" && <>
        <FeedbackHeader name={fbTraining.name} course={fbTraining.course} cost={fbTraining.cost} />
        <RequestFeedbackForm trainingId={fbTraining.id} initial={dialog.draft} setDialog={setDialog} />
      </>)}
      {shell(kind === "feedback-preview", WIDE, fbTraining && dialog?.kind === "feedback-preview" && <>
        <FeedbackHeader name={fbTraining.name} course={fbTraining.course} cost={fbTraining.cost} />
        <div className="grid gap-6 md:grid-cols-2">
          <section><h3 className="mb-2 border-b border-border pb-2 text-[13px]" style={{ color: TEXT }}>Feedback Questions</h3><ul className="grid gap-2">{dialog.draft.questions.map(q => <li key={q} className="flex items-start gap-2 text-[12px]" style={{ color: TEXT }}><Checkbox checked disabled className="mt-0.5" aria-hidden="true" />{q}</li>)}</ul></section>
          <section className="grid content-start gap-4">
            <Shown label="Special Note">{dialog.draft.note || "None"}</Shown>
            <Shown label="Other Requirements">{dialog.draft.certificate ? "Upload Certificate Obtained" : "None"}</Shown>
          </section>
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" {...softPink} onClick={() => setDialog({ kind: "request-feedback", trainingId: fbTraining.id, draft: dialog.draft })}>Edit Request Form</Button>
          <Button type="button" size="sm" onClick={() => { ldActions.createFeedbackRequest({ trainingId: fbTraining.id, ...dialog.draft }); setDialog({ kind: "feedback-created", trainingId: fbTraining.id }); }}>Create Request</Button>
        </div>
      </>)}
      <Created open={kind === "feedback-created"} title="Feedback Created" onClose={close} onView={() => fbTraining && setDialog({ kind: "view-feedback", trainingId: fbTraining.id })} onAll={() => { close(); onNavigate("feedback"); }} allLabel="View All Feedbacks" />
      {shell(kind === "view-feedback", WIDE, dialog?.kind === "view-feedback" && <ViewFeedback key={dialog.trainingId} trainingId={dialog.trainingId} back={dialog.back} setDialog={setDialog} />)}

      {/* Budgets */}
      {shell(kind === "create-budget", WIDE, <><Head title={dialog?.kind === "create-budget" && dialog.draft?.id ? "Edit Budget" : "Create Budget"} />{dialog?.kind === "create-budget" && <BudgetForm key={JSON.stringify(dialog.draft ?? null)} initial={dialog.draft} setDialog={setDialog} />}</>)}
      {shell(kind === "preview-budget", WIDE, dialog?.kind === "preview-budget" && <>
        <Head title={<span className="flex items-center gap-2">{dialog.draft.id ? "Edit Budget Preview" : "Create Budget Preview"}<button type="button" aria-label="Edit budget" className={`rounded p-1 ${FOCUS}`} onClick={() => setDialog({ kind: "create-budget", draft: dialog.draft })}><Pencil className="size-3.5" /></button></span>} />
        <div className="grid gap-4 sm:max-w-md">
          <Shown label="Budget Name">{dialog.draft.name}</Shown><Shown label="Department">{dialog.draft.department}</Shown><Shown label="Allocation">{naira(Number(dialog.draft.amount))}</Shown>
          <div className="grid grid-cols-2 gap-4"><Shown label="Start Date">{ldDate(dialog.draft.startDate)}</Shown><Shown label="End Date">{ldDate(dialog.draft.endDate)}</Shown></div>
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" {...softPink} onClick={() => setDialog({ kind: "create-budget", draft: dialog.draft })}>Edit Budget</Button>
          <Button type="button" size="sm" onClick={() => { const b = ldActions.saveBudget(dialog.draft); setDialog({ kind: "budget-created", id: b.id }); }}>{dialog.draft.id ? "Save Budget" : "Create Budget"}</Button>
        </div>
      </>)}
      <Created open={kind === "budget-created"} title={budget && !budget.created ? "Budget Saved" : "Budget Created"} onClose={close} onView={() => budget && setDialog({ kind: "view-budget", id: budget.id })} onAll={() => { close(); onNavigate("budget"); }} allLabel="View All Budgets" />
      {shell(kind === "view-budget", WIDE, budget && <>
        <Head title={`${budget.name} Budget`} actions={<>
          <Button type="button" size="sm" {...softPink} onClick={() => setDialog({ kind: "create-budget", draft: budgetDraftFrom(budget) })}>Edit Budget</Button>
          <Button type="button" size="sm" onClick={() => setDialog({ kind: "create-training" })}>Create Training</Button>
        </>} />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="grid content-start gap-4">
            <Shown label="Department">{budget.department}</Shown><Shown label="Allocation">{naira(budget.allocation)}</Shown><Shown label="Expenditure">{budget.expenditure === null ? "₦0" : naira(budget.expenditure)}</Shown>
            <div className="grid grid-cols-2 gap-4"><Shown label="Start Date">{ldDate(budget.startDate)}</Shown><Shown label="End Date">{ldDate(budget.endDate)}</Shown></div>
          </div>
          <section aria-label="Expenditure Report"><h3 className="mb-3 text-[13px]" style={{ color: TEXT }}>Expenditure Report</h3><AllocationBars allocation={budget.allocation} expenditure={budget.expenditure ?? 0} /></section>
        </div>
      </>)}

      {/* Courses */}
      {shell(kind === "create-course", WIDE, <><Head title={dialog?.kind === "create-course" && dialog.draft?.id ? "Edit Course" : "Create Course"} />{dialog?.kind === "create-course" && <CourseForm key={JSON.stringify(dialog.draft ?? null)} initial={dialog.draft} setDialog={setDialog} />}</>)}
      {shell(kind === "preview-course", WIDE, dialog?.kind === "preview-course" && <>
        <Head title={<span className="flex items-center gap-2">{dialog.draft.id ? "Edit Course Preview" : "Create Course Preview"}<button type="button" aria-label="Edit course" className={`rounded p-1 ${FOCUS}`} onClick={() => setDialog({ kind: "create-course", draft: dialog.draft })}><Pencil className="size-3.5" /></button></span>} />
        <div className="grid gap-4">
          <Shown label="Course Category">{dialog.draft.category}</Shown><Shown label="Course Title">{dialog.draft.title}</Shown>
          <Shown label="Skills Gained and Rating">{dialog.draft.skills.filter(s => s.skill.trim()).map(s => `${s.skill.trim()}${s.rating ? ` - ${s.rating}/10` : ""}`).join(",  ") || "None"}</Shown>
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" {...softPink} onClick={() => setDialog({ kind: "create-course", draft: dialog.draft })}>Edit Course</Button>
          <Button type="button" size="sm" onClick={() => { const c = ldActions.saveCourse(dialog.draft); setDialog({ kind: "course-created", id: c.id }); }}>{dialog.draft.id ? "Save Course" : "Create Course"}</Button>
        </div>
      </>)}
      <Created open={kind === "course-created"} title={course && !course.created ? "Course Saved" : "Course Created"} onClose={close} onView={() => course && setDialog({ kind: "view-course", id: course.id })} onAll={() => { close(); onNavigate("courses"); }} allLabel="View All Courses" />
      {shell(kind === "view-course", WIDE, course && <>
        <Head title={course.title} actions={<>
          <Button type="button" size="sm" {...softPink} onClick={() => setDialog({ kind: "create-course", draft: courseDraftFrom(course) })}>Edit Course</Button>
          <Button type="button" size="sm" onClick={() => setDialog({ kind: "create-training" })}>Create Training</Button>
        </>} />
        <div className="grid gap-4 sm:grid-cols-2"><Shown label="Course Category">{course.category}</Shown><Shown label="Skills Gained">{course.skills.map(s => s.skill).join(", ") || "N/A"}</Shown></div>
        <section aria-label="Comments and Reviews">
          <h3 className="mb-3 border-b border-border pb-2 text-[13px] font-medium" style={{ color: TEXT }}>Comments and Reviews</h3>
          {hasDrawnReviews(course.id) ? <ul className="grid gap-3">{COURSE_REVIEWS.map(r => (
            <li key={r.name} className="grid gap-1" style={{ color: TEXT }}><strong className="text-[13px] font-medium">{r.name}</strong><span className="flex items-center gap-2 text-[12px]"><Stars value={r.stars} label={r.name} />{r.comment}</span></li>
          ))}</ul> : <p className="text-[12px]" style={{ color: TEXT }}>There are no reviews yet.</p>}
        </section>
      </>)}

      {shell(kind === "create-cost", WIDE, <><Head title="Create Cost" /><CreateCostForm setDialog={setDialog} /></>)}

      {/* Requests */}
      {shell(kind === "request-details", WIDE, request && <>
        <Head title={`${request.employee} Training Request`} actions={request.status === "Pending" ? <>
          <Button type="button" size="sm" {...pink} onClick={() => { ldActions.decideRequest(request.id, "Rejected"); setDialog({ kind: "request-decided", id: request.id, status: "Rejected" }); }}>Reject</Button>
          <Button type="button" size="sm" onClick={() => { ldActions.decideRequest(request.id, "Approved"); setDialog({ kind: "request-decided", id: request.id, status: "Approved" }); }}>Approve</Button>
        </> : <span className="rounded px-2 py-1 text-[12px] font-medium" style={{ background: request.status === "Approved" ? "#e5f8ed" : "#fde8e8", color: request.status === "Approved" ? "#28c76f" : "#ea5455" }}>{request.status}</span>} />
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div className="grid gap-4"><Shown label="Request Date">{ldDate(request.requestDate)}</Shown><Shown label="Course Title">{request.course}</Shown><Shown label="Start Date">{ldDate(request.startDate)}</Shown></div>
          <img src={requestArt} alt="" className="mx-auto hidden w-full max-w-sm md:block" />
        </div>
      </>)}
      <Created open={kind === "request-decided"} title={dialog?.kind === "request-decided" && dialog.status === "Rejected" ? "Request Denied" : "Request Granted"} onClose={close} onView={() => request && setDialog({ kind: "request-details", id: request.id })} onAll={() => { close(); onNavigate("requests"); }} allLabel="View All Requests" />
    </>
  );
}
