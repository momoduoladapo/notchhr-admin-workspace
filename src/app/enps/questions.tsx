// eNPS survey questions: how a question looks to respondents, and the editor with Figma's five measuring types.
import { useState } from "react";
import { CirclePlus, CircleX, Pencil } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { C } from "../tokens";
import { MEASURING_TYPES, OTHERS, newQuestion, type Question } from "./enpsData";

const TEXT = C.tertiary400;
export const PINK = "var(--c-magenta)";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const pill = `rounded-full border px-3 py-1 text-[11px] font-medium leading-tight ${FOCUS}`;
const on = { background: PINK, borderColor: PINK, color: "#fff" };

/** A select with Figma's red ⊗ to clear it. */
export function Pick({ value, onChange, options, label, placeholder = "Select", className = "w-44" }: { value: string; onChange: (value: string) => void; options: Array<string | { value: string; label: string }>; label: string; placeholder?: string; className?: string }) {
  return (
    <div className={`flex min-w-0 items-center gap-1 ${className}`}>
      {value && <button type="button" aria-label={`Clear ${label}`} className={`flex-shrink-0 rounded-full text-[var(--s-error)] ${FOCUS}`} onClick={() => onChange("")}><CircleX className="size-4" /></button>}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger size="sm" className="min-w-0 flex-1 text-xs" aria-label={label}><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>{options.map(option => { const o = typeof option === "string" ? { value: option, label: option } : option; return <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>; })}</SelectContent>
      </Select>
    </div>
  );
}

/** A plain select that always has a value. */
function Choice({ value, onChange, options, label }: { value: number; onChange: (value: number) => void; options: number[]; label: string }) {
  return (
    <Select value={String(value)} onValueChange={next => onChange(Number(next))}>
      <SelectTrigger size="sm" className="w-28 text-xs" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(option => <SelectItem key={option} value={String(option)} className="text-xs">{option}</SelectItem>)}</SelectContent>
    </Select>
  );
}

// ─── As respondents see it (a preview: nothing is recorded) ───────────────────
function Choices({ options, many, name }: { options: string[]; many: boolean; name: string }) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (option: string) => setPicked(many ? (picked.includes(option) ? picked.filter(p => p !== option) : [...picked, option]) : [option]);
  return (
    <div className="grid gap-2" role="group" aria-label={name}>
      {options.map((option, index) => (
        <div key={`${option}-${index}`}>
          <label className="flex w-fit items-center gap-2 text-xs" style={{ color: TEXT }}>
            {many ? <Checkbox checked={picked.includes(option)} onCheckedChange={() => toggle(option)} /> : <input type="radio" className="size-4 accent-[var(--c-magenta)]" name={name} checked={picked.includes(option)} onChange={() => toggle(option)} />}
            {option}
          </label>
          {option === OTHERS && picked.includes(option) && <Input className="mt-1.5 h-9 max-w-md text-xs" placeholder="Please specify" aria-label="Please specify" />}
        </div>
      ))}
    </div>
  );
}

export function QuestionView({ question, onEdit }: { question: Question; onEdit?: () => void }) {
  const [value, setValue] = useState("");
  const followUp = question.type === "Numerical Scale" && value !== "" ? question.followUps?.find(f => Number(value) >= f.from && Number(value) <= f.to) : undefined;
  const scale = Array.from({ length: question.to - question.from + 1 }, (_, i) => String(question.from + i));
  return (
    <div className="grid min-w-0 gap-3 border-b border-border py-4 first:pt-0">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-medium leading-relaxed" style={{ color: TEXT }}>{question.text}{question.required && <span className="text-destructive"> *</span>}</p>
        {onEdit && <button type="button" aria-label={`Edit question: ${question.text}`} className={`rounded p-0.5 ${FOCUS}`} style={{ color: PINK }} onClick={onEdit}><Pencil className="size-4" /></button>}
      </div>
      {question.type === "Numerical Scale" && (
        <div>
          <div className="flex flex-wrap justify-between gap-1.5" role="group" aria-label={question.text}>
            {scale.map(n => <button key={n} type="button" aria-pressed={value === n} className={`flex size-7 items-center justify-center rounded-full border text-[11px] font-semibold ${FOCUS}`} style={value === n ? on : { borderColor: PINK, color: PINK }} onClick={() => setValue(n)}>{n}</button>)}
          </div>
          {(question.fromLabel || question.toLabel) && <div className="mt-1 flex justify-between gap-4 text-[10px]" style={{ color: TEXT }}><span>{question.fromLabel}</span><span>{question.toLabel}</span></div>}
        </div>
      )}
      {question.type === "Likert Scale" && <div className="flex flex-wrap gap-2" role="group" aria-label={question.text}>{question.options.map((option, i) => <button key={i} type="button" aria-pressed={value === option} className={pill} style={value === option ? on : { borderColor: "currentColor", color: TEXT }} onClick={() => setValue(option)}>{option}</button>)}</div>}
      {(question.type === "Checkbox" || question.type === "Radio Button") && <Choices options={question.options} many={question.type === "Checkbox"} name={question.text} />}
      {question.type === "Input Box" && <Input className="h-9 text-xs" aria-label={question.label || question.text} placeholder={question.label || undefined} />}
      {followUp && <div className="grid gap-2" key={followUp.text}><p className="text-[12px] font-medium" style={{ color: TEXT }}>{followUp.text}</p><Choices options={followUp.options} many name={followUp.text} /></div>}
      {question.related && <div className="border-l border-border pl-4"><QuestionView question={question.related} /></div>}
    </div>
  );
}

// ─── Editor ───────────────────────────────────────────────────────────────────
export const AddLink = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <button type="button" className={`flex w-fit items-center gap-1.5 rounded text-xs font-medium ${FOCUS}`} style={{ color: PINK }} onClick={onClick}><CirclePlus className="size-4" /> {children}</button>
);
function Describe({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const [open, setOpen] = useState(Boolean(value));
  return open ? <Input autoFocus={!value} value={value} onChange={e => onChange(e.target.value)} placeholder="Add Description" aria-label={label} className="mt-1.5 h-8 w-32 text-xs" />
    : <button type="button" className={`mt-1.5 block rounded text-[11px] font-medium hover:underline ${FOCUS}`} style={{ color: TEXT }} aria-label={label} onClick={() => setOpen(true)}>Add Description</button>;
}
function TypeFields({ question: q, set }: { question: Question; set: (next: Partial<Question>) => void }) {
  if (q.type === "Numerical Scale") return (
    <div>
      <p className="mb-2 text-xs font-medium" style={{ color: TEXT }}>Select scale range</p>
      <div className="flex flex-wrap items-start gap-3">
        <div><Choice label="Scale from" value={q.from} onChange={from => set({ from })} options={[0, 1]} /><Describe value={q.fromLabel} onChange={fromLabel => set({ fromLabel })} label="Add Description for the lowest score" /></div>
        <span className="pt-2 text-xs" style={{ color: TEXT }}>to</span>
        <div><Choice label="Scale to" value={q.to} onChange={to => set({ to })} options={[2, 3, 4, 5, 6, 7, 8, 9, 10]} /><Describe value={q.toLabel} onChange={toLabel => set({ toLabel })} label="Add Description for the highest score" /></div>
      </div>
    </div>
  );
  if (q.type === "Input Box") return <div className="grid gap-1.5"><Label htmlFor={`label-${q.id}`} className="text-xs" style={{ color: TEXT }}>Create Label</Label><Input id={`label-${q.id}`} value={q.label} onChange={e => set({ label: e.target.value })} placeholder="Enter Label Description" className="h-9 text-xs" /></div>;
  if (!q.type) return null;
  return (
    <div className="grid gap-2">
      {q.options.map((option, index) => (
        <div key={index} className="flex items-center gap-2">
          {q.type !== "Likert Scale" && <span aria-hidden="true" className={`size-4 flex-shrink-0 border border-[var(--c-tertiary300)] ${q.type === "Checkbox" ? "rounded-[3px]" : "rounded-full"}`} />}
          <Input value={option} onChange={e => set({ options: q.options.map((o, i) => (i === index ? e.target.value : o)) })} placeholder="Create Option" aria-label={`Option ${index + 1}`} className="h-8 max-w-xs text-xs" />
          <button type="button" aria-label={`Remove option ${index + 1}`} className={`rounded-full text-[var(--s-error)] ${FOCUS}`} onClick={() => set({ options: q.options.filter((_, i) => i !== index) })}><CircleX className="size-4" /></button>
        </div>
      ))}
      <AddLink onClick={() => set({ options: [...q.options, ""] })}>Add Option</AddLink>
    </div>
  );
}

function Body({ question: q, set, nested, editing }: { question: Question; set: (next: Partial<Question>) => void; nested?: boolean; editing?: boolean }) {
  const id = `q-${q.id}`;
  return (
    <div className={`grid gap-3 ${nested ? "ml-2 sm:ml-4" : "border-l border-[var(--c-tertiary300)] pl-3 sm:pl-4"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id} className="text-xs" style={{ color: TEXT }}>Question</Label>
        {!nested && !editing && <span className="flex items-center gap-2"><Checkbox id={`${id}-related`} checked={Boolean(q.related)} onCheckedChange={checked => set({ related: checked === true ? newQuestion() : undefined })} /><Label htmlFor={`${id}-related`} className="text-xs font-normal" style={{ color: TEXT }}>Has Related Question</Label></span>}
      </div>
      <Input id={id} value={q.text} onChange={e => set({ text: e.target.value })} placeholder="Enter Question" className="h-10 text-xs" />
      {!editing && <>
        <p className="text-xs font-medium" style={{ color: TEXT }}>Select measuring type</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={nested ? "Measuring type of the related question" : "Select measuring type"}>
          {MEASURING_TYPES.map(type => <button key={type} type="button" aria-pressed={q.type === type} className={pill} style={q.type === type ? on : { borderColor: "currentColor", color: TEXT }} onClick={() => set({ type, options: q.options.length ? q.options : ["", "", ""] })}>{type}</button>)}
        </div>
      </>}
      <TypeFields question={q} set={set} />
      {q.related && !nested && !editing && <Body nested question={q.related} set={next => set({ related: { ...q.related!, ...next } })} />}
    </div>
  );
}

export function QuestionEditor({ question, onChange, onRemove, onDone, editing }: { question: Question; onChange: (question: Question) => void; onRemove?: () => void; onDone?: () => void; editing?: boolean }) {
  const set = (next: Partial<Question>) => onChange({ ...question, ...next });
  const title = editing ? "Edit Question" : "Create a new question";
  return (
    <div className="grid gap-1.5">
      {onRemove && <button type="button" aria-label="Remove question" className={`ml-auto rounded-full text-[var(--s-error)] ${FOCUS}`} onClick={onRemove}><CircleX className="size-5" /></button>}
      <section className="grid gap-3 rounded-lg border border-border p-3 sm:p-4" aria-label={title}>
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
          <span className="text-xs font-semibold" style={{ color: TEXT }}>{title}</span>
          <span className="flex items-center gap-2"><Label htmlFor={`req-${question.id}`} className="text-xs font-normal" style={{ color: TEXT }}>required</Label><Switch id={`req-${question.id}`} checked={question.required} onCheckedChange={required => set({ required })} /></span>
        </div>
        <Body question={question} set={set} editing={editing} />
        {onDone && <Button type="button" className="w-32" disabled={!question.text.trim()} onClick={onDone}>Done</Button>}
      </section>
    </div>
  );
}
