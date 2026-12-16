// Confirmation dialogs, with the fields, labels and buttons of the Figma captures: "Create Evaluation Policy",
// "Create Confirmation Evaluation Question" and "Check eligibility for confirmation". Form conventions follow the other
// modules. `concept` (the Confirmation Concept) keeps the same fields and only groups and explains them better.
import { useEffect, useState, type FormEvent } from "react";
import { CirclePlus, CircleX } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useEmployees } from "../employeeStore";
import { toast } from "../lib/toast";
import { C } from "../tokens";
import { fullName, type Employee } from "../workforce";
import { StatusPill } from "../attendance/attendanceUi";
import { eligibilityLabel, eligibilityOptions, formatDate, newId } from "../volunteering/volunteeringData";
import { Field } from "../volunteering/volunteeringDialogs";
import { confirmationActions, isActive, isDue, matches, questionSetValid, totalWeight, type Policy, type PolicyValues, type Question, type QuestionSet, type YesNo } from "./confirmationData";

const TEXT = C.tertiary400;
const CONTENT = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-2xl";
export type ConfirmationDialog = null | { kind: "policy" } | { kind: "question" } | { kind: "eligibility" } | { kind: "view-policy"; policy: Policy } | { kind: "view-question"; set: QuestionSet };

// ─── Create Evaluation Policy ─────────────────────────────────────────────────
const EMPTY_POLICY: PolicyValues = {
  appliesTo: "", minimumScore: "", length: "", lengthUnit: "", lengthEnforce: "No", onConfirmation: "", onConfirmationEnforce: "No",
  onFail: "", onFailEnforce: "No", nextReviewDate: "", uploadEvidence: "",
};
const inRange = (value: string, min: number, max: number) => value.trim() !== "" && Number(value) >= min && Number(value) <= max;
const policyValid = (v: PolicyValues) => Boolean(v.appliesTo && inRange(v.minimumScore, 0, 100) && Number.isInteger(Number(v.length)) && inRange(v.length, 1, 999) && v.lengthUnit && v.onConfirmation.trim() && v.onFail.trim() && v.nextReviewDate && v.uploadEvidence.trim());

/** Figma's pair of Yes / No boxes; exactly one is ticked. */
function Enforce({ id, label, value, onChange }: { id: string; label: string; value: YesNo; onChange: (value: YesNo) => void }) {
  return (
    <div className="grid content-start gap-1.5" role="group" aria-label={`Enforce: ${label}`}>
      <span className="pt-0.5 text-xs font-medium leading-none" style={{ color: C.tertiary800 }}>Enforce<span className="text-destructive"> *</span></span>
      <div className="flex h-9 items-center gap-3">
        {(["Yes", "No"] as const).map(option => (
          <span key={option} className="flex items-center gap-1.5">
            <Checkbox id={`${id}-${option}`} checked={value === option} onCheckedChange={() => onChange(option)} />
            <Label htmlFor={`${id}-${option}`} className="text-xs" style={{ color: TEXT }}>{option}</Label>
          </span>
        ))}
      </div>
    </div>
  );
}

function PolicyDialog({ open, onClose, onSaved, concept }: { open: boolean; onClose: () => void; onSaved: (policy: Policy) => void; concept?: boolean }) {
  const employees = useEmployees();
  const [values, setValues] = useState(EMPTY_POLICY);
  useEffect(() => { if (open) setValues(EMPTY_POLICY); }, [open]);
  const set = (next: Partial<PolicyValues>) => setValues(current => ({ ...current, ...next }));
  const valid = policyValid(values);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    const policy = confirmationActions.addPolicy(values);
    toast.success("Evaluation policy created");
    onSaved(policy);
  };
  const group = concept ? "grid gap-3 rounded-lg border border-border p-3" : "grid gap-3";
  const heading = (text: string) => concept && <h3 className="text-[12px] font-semibold" style={{ color: TEXT }}>{text}</h3>;
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader>
          <DialogTitle className="text-base">Create Evaluation Policy</DialogTitle>
          <DialogDescription className="text-xs">Fields marked * are required.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <div className={group}>
            {heading("Who it applies to")}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="policy-applies" label="Applies to" required>
                <Select value={values.appliesTo} onValueChange={appliesTo => set({ appliesTo })}>
                  <SelectTrigger id="policy-applies" className="w-full text-xs"><SelectValue placeholder={concept ? "Choose who" : ""} /></SelectTrigger>
                  <SelectContent className="max-h-72">{eligibilityOptions(employees).map(option => <SelectItem key={option.value} value={option.value} className="text-xs">{option.label}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field id="policy-score" label="Minimum score required (%)" required><Input id="policy-score" type="number" min={0} max={100} value={values.minimumScore} onChange={e => set({ minimumScore: e.target.value })} className="text-xs" /></Field>
            </div>
          </div>
          <div className={group}>
            <p className={concept ? "text-[12px] font-semibold" : "text-xs"} style={{ color: TEXT }}>Length of employment time before confirmation</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <Field id="policy-length" label="Length" required><Input id="policy-length" type="number" min={1} max={999} value={values.length} onChange={e => set({ length: e.target.value })} className="text-xs" /></Field>
              <Field id="policy-unit" label="DD/MM/YY" required>
                <Select value={values.lengthUnit} onValueChange={lengthUnit => set({ lengthUnit })}>
                  <SelectTrigger id="policy-unit" className="w-full text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{["Days", "Months", "Years"].map(unit => <SelectItem key={unit} value={unit} className="text-xs">{unit}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Enforce id="policy-length-enforce" label="length of employment" value={values.lengthEnforce} onChange={lengthEnforce => set({ lengthEnforce })} />
            </div>
          </div>
          <div className={group}>
            {heading("What happens next")}
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <Field id="policy-confirm" label="On Confirmation" required><Input id="policy-confirm" value={values.onConfirmation} onChange={e => set({ onConfirmation: e.target.value })} className="text-xs" /></Field>
              <Enforce id="policy-confirm-enforce" label="on confirmation" value={values.onConfirmationEnforce} onChange={onConfirmationEnforce => set({ onConfirmationEnforce })} />
              <Field id="policy-fail" label="What happens when employee Fails a confirmation" required><Input id="policy-fail" value={values.onFail} onChange={e => set({ onFail: e.target.value })} className="text-xs" /></Field>
              <Enforce id="policy-fail-enforce" label="failed confirmation" value={values.onFailEnforce} onChange={onFailEnforce => set({ onFailEnforce })} />
            </div>
          </div>
          <div className={group}>
            {heading("Review")}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="policy-review" label="Next Policy Review Date" required><Input id="policy-review" type="date" value={values.nextReviewDate} onChange={e => set({ nextReviewDate: e.target.value })} className="text-xs" /></Field>
              <Field id="policy-evidence" label="Upload Evidence" required><Input id="policy-evidence" value={values.uploadEvidence} onChange={e => set({ uploadEvidence: e.target.value })} className="text-xs" /></Field>
            </div>
          </div>
          <DialogFooter className={concept ? "" : "sm:justify-start"}>
            {concept && <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>}
            <Button type="submit" disabled={!valid}>Save and Preview</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 border-b border-border py-2 text-xs last:border-0" style={{ color: TEXT }}><dt>{label}</dt><dd className="min-w-0 break-words text-right font-semibold">{children}</dd></div>
);
function PolicyPreview({ policy, onClose }: { policy: Policy | null; onClose: () => void }) {
  return (
    <Dialog open={Boolean(policy)} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader><DialogTitle className="text-base">Evaluation Policy</DialogTitle><DialogDescription className="text-xs">{policy ? `Created ${formatDate(policy.createdAt)}` : ""}</DialogDescription></DialogHeader>
        {policy && (
          <dl>
            <Row label="Applies to">{eligibilityLabel(policy.appliesTo)}</Row>
            <Row label="Minimum score required (%)">{policy.minimumScore}%</Row>
            <Row label="Length of employment time before confirmation">{policy.length} {Number(policy.length) === 1 ? policy.lengthUnit.slice(0, -1) : policy.lengthUnit} · Enforce: {policy.lengthEnforce}</Row>
            <Row label="On Confirmation">{policy.onConfirmation} · Enforce: {policy.onConfirmationEnforce}</Row>
            <Row label="What happens when employee Fails a confirmation">{policy.onFail} · Enforce: {policy.onFailEnforce}</Row>
            <Row label="Next Policy Review Date">{formatDate(policy.nextReviewDate)}</Row>
            <Row label="Upload Evidence">{policy.uploadEvidence}</Row>
          </dl>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Create Confirmation Evaluation Question ──────────────────────────────────
const blankQuestion = (): Question => ({ id: newId("cq"), text: "", weight: "" });

function QuestionDialog({ open, onClose, onSaved, concept }: { open: boolean; onClose: () => void; onSaved: () => void; concept?: boolean }) {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  useEffect(() => { if (open) { setTitle(""); setQuestions(concept ? [blankQuestion()] : []); } }, [open, concept]);
  const update = (id: string, next: Partial<Question>) => setQuestions(current => current.map(item => item.id === id ? { ...item, ...next } : item));
  const total = totalWeight(questions);
  const valid = questionSetValid(title, questions);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    confirmationActions.addQuestionSet(title.trim(), questions.map(item => ({ ...item, text: item.text.trim() })));
    toast.success("Evaluation question created");
    onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader className="pr-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <DialogTitle className="text-base">Create Confirmation Evaluation Question</DialogTitle>
            <DialogDescription className="mt-1 text-xs">Fields marked * are required.</DialogDescription>
          </div>
          <div className="flex items-center gap-2" aria-live="polite" data-total-weight>
            <span className="text-xs" style={{ color: TEXT }}>Total Weight<span className="block text-[10px]" style={{ color: total === 100 ? "var(--s-success)" : "var(--s-error)" }}>must be 100</span></span>
            <span className="min-w-12 rounded border border-border px-2 py-1.5 text-center text-xs tabular-nums" style={{ color: C.tertiary800 }}>{total}</span>
          </div>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-4">
          {concept && (
            <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Total weight" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, total)}>
              <div className="h-full rounded-full" style={{ width: `${Math.min(100, total)}%`, background: total > 100 ? "var(--s-error)" : "var(--ov-lead, var(--c-purple))" }} />
            </div>
          )}
          <Field id="question-title" label="Question Title" required className={concept ? "" : "sm:max-w-xs"}><Input id="question-title" value={title} onChange={e => setTitle(e.target.value)} className="text-xs" /></Field>
          {questions.map((question, index) => (
            <div key={question.id} className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold" style={{ color: TEXT }}>{concept ? `Question ${index + 1}` : ""}</span>
                <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" aria-label={`Remove question ${index + 1}`} onClick={() => setQuestions(current => current.filter(item => item.id !== question.id))}><CircleX className="text-destructive" /> Remove question</Button>
              </div>
              <div className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-[1fr_7rem]">
                <Field id={`${question.id}-text`} label="Question" required><Input id={`${question.id}-text`} value={question.text} onChange={e => update(question.id, { text: e.target.value })} placeholder="Enter Question" className="text-xs" /></Field>
                <Field id={`${question.id}-weight`} label="Weight(%)" required><Input id={`${question.id}-weight`} type="number" min={1} max={100} value={question.weight} onChange={e => update(question.id, { weight: e.target.value })} className="text-xs" /></Field>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button type="button" variant="ghost" size="sm" className="px-1 text-xs font-semibold" style={{ color: C.magenta }} onClick={() => setQuestions(current => [...current, blankQuestion()])}><CirclePlus /> Add a new question</Button>
            <Button type="submit" disabled={!valid}>Save and Continue</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function QuestionPreview({ set, onClose }: { set: QuestionSet | null; onClose: () => void }) {
  return (
    <Dialog open={Boolean(set)} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader><DialogTitle className="text-base">{set?.title}</DialogTitle><DialogDescription className="text-xs">{set ? `Created ${formatDate(set.createdAt)}` : ""}</DialogDescription></DialogHeader>
        {set && <dl>{set.questions.map((question, index) => <Row key={question.id} label={`${index + 1}. ${question.text}`}>{question.weight}%</Row>)}<Row label="Total Weight">{totalWeight(set.questions)}%</Row></dl>}
      </DialogContent>
    </Dialog>
  );
}

// ─── Check eligibility for confirmation ───────────────────────────────────────
function EligibilityDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const employees = useEmployees();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Employee | null>(null);
  useEffect(() => { if (open) { setQuery(""); setSelected(null); } }, [open]);
  const found = query.trim() && !selected ? employees.filter(employee => isActive(employee) && matches(query, fullName(employee), employee.staffId)).slice(0, 6) : [];
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader><DialogTitle className="text-base">Check eligibility for confirmation</DialogTitle><DialogDescription className="sr-only">Find an employee to see if they can be confirmed.</DialogDescription></DialogHeader>
        <div className="grid min-h-24 content-start gap-3">
          <Input value={query} onChange={e => { setQuery(e.target.value); setSelected(null); }} aria-label="Employee name" className="text-xs sm:max-w-xs" autoComplete="off" />
          {found.length > 0 && (
            <ul className="grid gap-1" aria-label="Matching employees">
              {found.map(employee => <li key={employee.id}><Button type="button" variant="ghost" size="sm" className="h-auto w-full justify-start py-1.5 text-left text-xs" onClick={() => { setSelected(employee); setQuery(fullName(employee)); }}><span><span className="block font-semibold">{fullName(employee)}</span><span className="block text-[10px] font-normal">{employee.department} · {employee.jobRole}</span></span></Button></li>)}
            </ul>
          )}
          {query.trim() && !selected && found.length === 0 && <p className="text-xs" style={{ color: TEXT }}>No employee found.</p>}
          {selected && (
            <dl data-eligibility>
              <Row label="Department">{selected.department}</Row>
              <Row label="Job Role">{selected.jobRole}</Row>
              <Row label="Probation ends">{selected.probationEnd ? formatDate(selected.probationEnd) : "No date recorded"}</Row>
              <Row label="Eligible for confirmation"><StatusPill tone={isDue(selected) ? "success" : "warning"}>{isDue(selected) ? "Yes" : selected.probationEnd ? "Not yet" : "No probation date"}</StatusPill></Row>
            </dl>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Every Confirmation dialog; `dialog` says which one is open. */
export function ConfirmationDialogs({ dialog, setDialog, onQuestionSaved, concept }: { dialog: ConfirmationDialog; setDialog: (dialog: ConfirmationDialog) => void; onQuestionSaved: () => void; concept?: boolean }) {
  const close = () => setDialog(null);
  return (
    <>
      <PolicyDialog open={dialog?.kind === "policy"} onClose={close} onSaved={policy => setDialog({ kind: "view-policy", policy })} concept={concept} />
      <QuestionDialog open={dialog?.kind === "question"} onClose={close} onSaved={() => { close(); onQuestionSaved(); }} concept={concept} />
      <EligibilityDialog open={dialog?.kind === "eligibility"} onClose={close} />
      <PolicyPreview policy={dialog?.kind === "view-policy" ? dialog.policy : null} onClose={close} />
      <QuestionPreview set={dialog?.kind === "view-question" ? dialog.set : null} onClose={close} />
    </>
  );
}
