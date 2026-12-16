// eNPS dialogs with the content of the Figma captures: create a survey (blank or from a template), view a survey and
// its responses, score explanation, respondents, advanced filters and actionable insights. The eNPS Concept uses the
// same dialogs; `concept` sets its text colour, adds a bar to each answer's count and limits View Respondents to name
// and department.
import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, CircleCheckBig, Pencil } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
import { Switch } from "../components/ui/switch";
import { toast } from "../lib/toast";
import { C } from "../tokens";
import { KIND_VALUES, RESPONDENTS, RESPONDENT_KINDS, answersFor, enpsActions, individualsFor, newQuestion, questionComplete, responsesCsv, useEnps, type EnpsFilters, type RespondentKind, type Survey, type SurveyDraft, type SurveyTemplate } from "./enpsData";
import { AddLink, PINK, Pick, QuestionEditor, QuestionView } from "./questions";

const TEXT = C.tertiary400;
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const WIDE = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-5xl";
const SMALL = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-xl";
const phoneArt = new URL("./art/survey-phone.png", import.meta.url).href;
const blankArt = new URL("./art/blank-survey.png", import.meta.url).href;
const insightArt = new URL("./art/insight.png", import.meta.url).href;
export type EnpsDialog = null | { kind: "options" } | { kind: "builder"; template: SurveyTemplate | null } | { kind: "created"; id: string } | { kind: "view"; id: string; tab?: "questions" | "responses" }
  | { kind: "score" } | { kind: "respondents" } | { kind: "filters" } | { kind: "add-insight" } | { kind: "insight-added" } | { kind: "delete-insight"; id: string };
type SetDialog = (dialog: EnpsDialog) => void;
const Art = () => <img src={phoneArt} alt="" className="mx-auto hidden w-full max-w-sm self-start lg:block" />;
const pink = { className: "text-white hover:opacity-90", style: { background: PINK } };

/** Figma's "No Data" clipboards. */
export function NoData({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center text-xs font-medium" style={{ color: TEXT }}>
      <svg width="104" height="116" viewBox="0 0 152 176" fill="none" aria-hidden="true">
        <g stroke="#1e192e" fill="#fff"><path d="M1 33 96 5q4-1 5 3l38 140-97 26q-4 1-5-3Z" /><rect x="50" y="31" width="101" height="144" rx="4" /><path d="M83 80h23l11 11v34H83Z" /><path d="M106 80v11h11" /></g>
        <g fill="#1e192e"><rect x="81" y="25" width="41" height="11" rx="3" /><rect x="30" y="10" width="41" height="11" rx="3" transform="rotate(-15 50 15)" /><circle cx="94" cy="105" r="2" /><circle cx="107" cy="105" r="2" /><text x="100" y="146" fontSize="9" fontWeight="700" textAnchor="middle">No Data</text></g>
        <g stroke="#1e192e" strokeWidth="2" fill="#fff"><circle cx="102" cy="21" r="5" /><circle cx="48" cy="7" r="5" /></g><path d="M93 115q8-7 16 0" stroke="#1e192e" />
      </svg>
      {children}
    </div>
  );
}

/** Underlined tabs spanning the dialog, as drawn. */
export function WideTabs<T extends string>({ tabs, value, onChange, label }: { tabs: Array<{ id: T; label: string; count?: number }>; value: T; onChange: (value: T) => void; label: string }) {
  return (
    <div className="flex" role="tablist" aria-label={label}>
      {tabs.map(tab => {
        const selected = value === tab.id;
        return (
          <button key={tab.id} type="button" role="tab" aria-selected={selected} className={`flex-1 border-b-2 px-2 pb-2 text-xs font-medium ${FOCUS}`} style={selected ? { borderColor: PINK, color: PINK, fontWeight: 700 } : { borderColor: "var(--c-border-solid)", color: TEXT }} onClick={() => onChange(tab.id)}>
            {tab.label}{tab.count !== undefined && <span className="ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-white" style={{ background: selected ? PINK : "#5e5873" }}>{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ─── Create a survey ──────────────────────────────────────────────────────────
function Options({ setDialog }: { setDialog: SetDialog }) {
  const { templates } = useEnps();
  return (
    <>
      <DialogHeader className="border-b border-border pb-3"><DialogTitle className="text-base">Create Survey - Select Survey Option</DialogTitle><DialogDescription className="sr-only">Start from a blank survey or a template.</DialogDescription></DialogHeader>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="grid content-start gap-3 rounded-lg border border-border p-4">
          <img src={blankArt} alt="" className="aspect-[480/279] w-full rounded object-cover" />
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-medium" style={{ color: TEXT }}>Create from a Blank Template</h3><Button type="button" size="sm" onClick={() => setDialog({ kind: "builder", template: null })}>Create Blank Survey</Button></div>
        </section>
        <section className="flex max-h-80 min-h-0 flex-col rounded-lg border border-border p-4">
          <h3 className="mb-2 text-sm font-medium" style={{ color: TEXT }}>Choose From Templates</h3>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {templates.map(template => <li key={template.id}><button type="button" className={`flex w-full items-center justify-between gap-2 border-b border-border py-2.5 text-left text-xs hover:bg-muted/60 focus-visible:ring-inset ${FOCUS}`} style={{ color: TEXT }} onClick={() => setDialog({ kind: "builder", template })}>{template.title}<ChevronRight className="size-4 flex-shrink-0" /></button></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}

const draftKey = (template: SurveyTemplate | null) => `notchhr-enps-draft-${template?.id ?? "blank"}`;
const startDraft = (template: SurveyTemplate | null): SurveyDraft => {
  try { const saved = sessionStorage.getItem(draftKey(template)); if (saved) return JSON.parse(saved); } catch { /* start afresh */ }
  return { title: template?.title ?? "Untitled Survey", questions: template?.questions.length ? template.questions : [newQuestion()], respondents: { kind: null, value: "" }, anonymous: false };
};

function Builder({ template, setDialog }: { template: SurveyTemplate | null; setDialog: SetDialog }) {
  const [draft, setDraft] = useState(() => startDraft(template));
  const [saving, setSaving] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const opened = useRef(draft);
  const fixed = Boolean(template?.questions.length);
  // Changes are kept for the session as they are made ("saving…"), so closing the window loses nothing.
  useEffect(() => {
    if (opened.current === draft) return;
    setSaving(true);
    try { sessionStorage.setItem(draftKey(template), JSON.stringify(draft)); } catch { /* not kept */ }
    const timer = setTimeout(() => setSaving(false), 900);
    return () => clearTimeout(timer);
  }, [draft]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (next: Partial<SurveyDraft>) => setDraft(current => ({ ...current, ...next }));
  const setQuestions = (questions: SurveyDraft["questions"]) => set({ questions });
  const replace = (next: SurveyDraft["questions"][number]) => setQuestions(draft.questions.map(q => (q.id === next.id ? next : q)));
  const { kind, value } = draft.respondents;
  const titled = draft.title.trim() !== "";
  const complete = draft.questions.every(questionComplete);
  const ready = titled && complete && (!kind || Boolean(value));
  const missing = !titled ? "Enter the survey title." : !complete ? "Give every question its wording, a measuring type and, where it has options, at least two of them." : kind && !value ? `Choose the ${kind.toLowerCase()}, or clear it to send to everyone.` : "";
  const create = () => {
    const survey = enpsActions.createSurvey(draft);
    try { sessionStorage.removeItem(draftKey(template)); } catch { /* nothing kept */ }
    setDialog({ kind: "created", id: survey.id });
  };
  return (
    <>
      <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-border pb-3 pr-6 text-left">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <DialogTitle className={`text-base ${renaming ? "sr-only" : ""}`}>Create Survey - {draft.title}</DialogTitle>
          {renaming && <span className="flex items-center gap-2 text-base font-medium" style={{ color: TEXT }}><span className="hidden sm:inline">Create Survey -</span><Input autoFocus value={draft.title} onChange={e => set({ title: e.target.value })} onKeyDown={e => { if (e.key === "Enter" && titled) setRenaming(false); }} aria-label="Survey title" className="h-8 w-56 text-sm" /></span>}
          <button type="button" className={`rounded p-1 disabled:opacity-40 ${FOCUS}`} style={{ color: PINK }} disabled={renaming && !titled} aria-label={renaming ? "Save survey title" : "Edit survey title"} onClick={() => setRenaming(!renaming)}>{renaming ? <Check className="size-4" /> : <Pencil className="size-4" />}</button>
          <span role="status" className="text-[11px] italic" style={{ color: TEXT }}>{saving ? "saving…" : ""}</span>
          <DialogDescription className="sr-only">Choose who receives the survey and set its questions.</DialogDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          {!template && <Button type="button" size="sm" {...pink} disabled={!titled || !complete} onClick={() => { enpsActions.saveTemplate(draft.title, draft.questions); toast.success("Saved as template"); }}>Save as Template</Button>}
          <Button type="button" size="sm" disabled={!ready} onClick={create}>Create Survey</Button>
        </div>
      </DialogHeader>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid min-w-0 content-start gap-4">
          <div className="grid gap-3 border-b border-border pb-4">
            <div className="flex flex-wrap gap-3">
              <div className="grid gap-1.5"><span className="text-xs font-medium" style={{ color: TEXT }}>Select Respondents</span><Pick label="Select Respondents" value={kind ?? ""} options={[...RESPONDENT_KINDS]} onChange={next => set({ respondents: { kind: (next || null) as RespondentKind | null, value: "" } })} /></div>
              {kind && <div className="grid gap-1.5"><span className="text-xs font-medium" style={{ color: TEXT }}>Filter By {kind}</span><Pick key={kind} label={`Filter By ${kind}`} value={value} options={KIND_VALUES[kind]} onChange={next => set({ respondents: { kind, value: next } })} /></div>}
            </div>
            <span className="flex items-center gap-2"><Checkbox id="enps-anonymous" checked={draft.anonymous} onCheckedChange={checked => set({ anonymous: checked === true })} /><Label htmlFor="enps-anonymous" className="text-xs font-normal" style={{ color: TEXT }}>Allow Anonymous Responses</Label></span>
          </div>
          {fixed ? draft.questions.map(q => editing === q.id
            ? <QuestionEditor key={q.id} editing question={q} onChange={replace} onDone={() => setEditing(null)} />
            : <QuestionView key={q.id} question={q} onEdit={() => setEditing(q.id)} />) : (
            <>
              <h3 className="text-sm font-medium" style={{ color: TEXT }}>Create a Question</h3>
              {draft.questions.map(q => <QuestionEditor key={q.id} question={q} onChange={replace} onRemove={draft.questions.length > 1 ? () => setQuestions(draft.questions.filter(o => o.id !== q.id)) : undefined} />)}
              <AddLink onClick={() => setQuestions([...draft.questions, newQuestion()])}>Add a new question</AddLink>
            </>
          )}
          {missing && <p className="text-[11px]" style={{ color: TEXT }}>{missing}</p>}
        </div>
        <Art />
      </div>
    </>
  );
}

function Created({ id, setDialog }: { id: string; setDialog: SetDialog }) {
  return (
    <>
      <DialogHeader><DialogTitle className="text-base">Survey Created</DialogTitle><DialogDescription className="sr-only">The survey has been created.</DialogDescription></DialogHeader>
      <div className="flex flex-col items-center gap-4 py-4">
        <CircleCheckBig className="size-28 text-[#3aa64c]" strokeWidth={1.2} aria-hidden="true" />
        <p className="text-sm font-medium" style={{ color: TEXT }}>Survey Created</p>
        <div className="flex flex-wrap justify-center gap-2"><Button type="button" size="sm" {...pink} onClick={() => setDialog({ kind: "view", id, tab: "questions" })}>View</Button><Button type="button" size="sm" onClick={() => setDialog({ kind: "view", id, tab: "responses" })}>View All Feedbacks</Button></div>
      </div>
    </>
  );
}

// ─── View a survey ────────────────────────────────────────────────────────────
export function ByQuestion({ survey, concept }: { survey: Survey; concept?: boolean }) {
  const list = answersFor(survey);
  const [picked, setPicked] = useState<number | null>(null);
  const pane = useRef<HTMLDivElement>(null);
  const answers = picked === null ? [] : list[picked].answers;
  // On a phone the answers are below the questions, so bring them into view.
  const choose = (index: number) => { setPicked(index); if (window.innerWidth < 768) requestAnimationFrame(() => pane.current?.scrollIntoView({ block: "start", behavior: "smooth" })); };
  const most = Math.max(...answers.map(a => a.count), 1);
  if (!list.length) return <NoData>There are no questions in this survey.</NoData>;
  return (
    <div className="grid md:min-h-96 md:grid-cols-2">
      <ul className="min-w-0 border-border md:border-r">
        {list.map((q, index) => <li key={index}><button type="button" aria-pressed={picked === index} className={`w-full border-b border-border px-3 py-4 text-left text-xs font-medium leading-relaxed hover:bg-muted/60 focus-visible:ring-inset ${FOCUS} ${picked === index ? "bg-muted" : ""}`} style={{ color: TEXT }} onClick={() => choose(index)}>{q.text}</button></li>)}
      </ul>
      <div ref={pane} className="min-w-0 bg-muted/50" aria-live="polite">
        {picked === null ? <NoData>Click on a question to see it response</NoData> : answers.length === 0 ? <NoData>There are no submissions yet.</NoData> : (
          <ul aria-label="Responses to the question">
            {answers.map(a => (
              <li key={a.label} className="border-b border-border px-3 py-3 text-xs" style={{ color: TEXT }}>
                <span className="flex items-center justify-between gap-3"><span className="font-medium">{a.label}</span><span className="flex-shrink-0 font-medium" style={{ color: PINK }}>{a.count} Responses</span></span>
                {concept && <span className="mt-1.5 block h-1.5 rounded-full bg-border" aria-hidden="true"><span className="block h-full rounded-full" style={{ width: `${(a.count / most) * 100}%`, background: PINK }} /></span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
function ByEmployee({ survey }: { survey: Survey }) {
  const people = individualsFor(survey);
  const [index, setIndex] = useState(0);
  if (!people.length) return <NoData>There are no submissions yet.</NoData>;
  const person = people[index];
  const arrow = `rounded p-1 disabled:opacity-30 ${FOCUS}`;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="grid content-start gap-4">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <h3 className="text-sm font-medium" style={{ color: TEXT }} aria-live="polite">{person.name}</h3>
          <span className="flex gap-1" style={{ color: TEXT }}>
            <button type="button" className={arrow} aria-label="Previous employee" disabled={index === 0} onClick={() => setIndex(index - 1)}><ChevronLeft className="size-5" /></button>
            <button type="button" className={arrow} aria-label="Next employee" disabled={index === people.length - 1} onClick={() => setIndex(index + 1)}><ChevronRight className="size-5" /></button>
          </span>
        </div>
        {person.answers.map((a, i) => <div key={a.text} className="grid gap-1.5"><Label htmlFor={`answer-${i}`} className="text-[11px] font-normal leading-relaxed" style={{ color: TEXT }}>{a.text}</Label><Input id={`answer-${i}`} readOnly value={a.answer} className="h-9 text-xs italic" /></div>)}
      </div>
      <Art />
    </div>
  );
}
function ViewSurvey({ survey, tab: startTab, setDialog, concept }: { survey: Survey; tab?: "questions" | "responses"; setDialog: SetDialog; concept?: boolean }) {
  const [tab, setTab] = useState<"questions" | "responses">(startTab ?? "questions");
  const [view, setView] = useState<"question" | "individual">("question");
  const [downloading, setDownloading] = useState(false);
  const download = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["﻿", responsesCsv(survey)], { type: "text/csv" }));
    link.download = `${survey.title.replace(/[^\w -]/g, "").trim() || "Survey"} responses.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    setDownloading(false);
  };
  return (
    <>
      <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-border pb-3 pr-6 text-left">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" aria-label="Back" className={`rounded p-1 ${FOCUS}`} style={{ color: TEXT }} onClick={() => setDialog(null)}><ChevronLeft className="size-5" /></button>
          <DialogTitle className="text-base leading-snug">{survey.title}{tab === "responses" && <span className="font-medium" style={{ color: PINK }}> - {survey.responses} Responses</span>}</DialogTitle>
          <DialogDescription className="sr-only">The survey's questions and responses.</DialogDescription>
        </div>
        {tab === "responses" && (
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-2"><Label htmlFor="enps-accepting" className="text-xs font-normal" style={{ color: TEXT }}>Accepting Responses</Label><Switch id="enps-accepting" checked={survey.accepting} onCheckedChange={accepting => enpsActions.setAccepting(survey.id, accepting)} /></span>
            <Button type="button" size="sm" onClick={() => setDownloading(true)}>Download Response</Button>
          </div>
        )}
      </DialogHeader>
      <WideTabs label="Survey" value={tab} onChange={setTab} tabs={[{ id: "questions", label: "Questions" }, { id: "responses", label: "Responses", count: survey.responses }]} />
      {tab === "questions" ? (survey.questions.length
        ? <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"><div className="min-w-0">{survey.questions.map(q => <QuestionView key={q.id} question={q} />)}</div><Art /></div>
        : <NoData>There are no questions in this survey.</NoData>) : (
        <>
          <WideTabs label="Responses" value={view} onChange={setView} tabs={[{ id: "question", label: "Question" }, { id: "individual", label: "Individual" }]} />
          {view === "question" ? <ByQuestion survey={survey} concept={concept} /> : <ByEmployee survey={survey} />}
        </>
      )}
      <ProgressDialog open={downloading} title="Downloading Survey Response" onDone={download} />
    </>
  );
}

export function ProgressDialog({ open, title, onDone }: { open: boolean; title: string; onDone: () => void }) {
  const [value, setValue] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!open) return;
    setValue(5);
    const step = setTimeout(() => setValue(100), 80);
    const end = setTimeout(() => done.current(), 900);
    return () => { clearTimeout(step); clearTimeout(end); };
  }, [open]);
  return <Dialog open={open}><DialogContent className={`${SMALL} [&>button]:hidden`}><DialogHeader><DialogTitle className="text-sm">{title}</DialogTitle><DialogDescription className="sr-only">Please wait.</DialogDescription></DialogHeader><Progress value={value} aria-label={title} /></DialogContent></Dialog>;
}

// ─── Score, respondents, filters and insights ─────────────────────────────────
function Score() {
  return (
    <>
      <DialogHeader><DialogTitle className="text-sm">How ENPS Score is calculated</DialogTitle><DialogDescription className="text-xs">eNPS = (% Promoters - % Detractors)</DialogDescription></DialogHeader>
      <div className="grid gap-1.5 text-xs leading-relaxed" style={{ color: TEXT }}>
        <p className="font-bold">Here’s how each component is calculated:</p>
        <ul className="grid list-disc gap-1.5 pl-4"><li>% Promoters: The percentage of employees who responded with a score of 9 or 10.</li><li>% Detractors: The percentage of employees who responded with a score of 0 to 6.</li><li>Passives (7-8): These responses are not included in the calculation, but they are still valuable for qualitative analysis.</li></ul>
      </div>
    </>
  );
}
// The Concept shows only who took part (name and department), never answers, as agreed for eNPS anonymity.
// The Test module keeps the Figma columns.
function Respondents({ concept }: { concept?: boolean }) {
  const heads = concept ? ["#", "Employee Name", "Department"] : ["#", "Employee Name", "Department", "Job Role", "Cadre", "Branch"];
  const cells = (r: (typeof RESPONDENTS)[number], i: number) => concept ? [i + 1, r.name, r.department] : [i + 1, r.name, r.department, r.jobRole, r.cadre, r.branch];
  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-sm">View Respondents</DialogTitle>
        <DialogDescription className={concept ? "text-[12px]" : "sr-only"} style={concept ? { color: TEXT } : undefined}>
          {concept ? "Who took part in the sample survey. Answers are anonymous and never shown here." : "People who answered."}
        </DialogDescription>
      </DialogHeader>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className={`w-full ${concept ? "min-w-[360px]" : "min-w-[720px]"} border-collapse text-left text-xs`} style={{ color: TEXT }}>
          <thead className="border-b border-border bg-muted/40"><tr>{heads.map(h => <th key={h} scope="col" className="px-3 py-2.5 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">{RESPONDENTS.map((r, i) => <tr key={r.name}>{cells(r, i).map((cell, c) => <td key={c} className="px-3 py-2">{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
function Filters({ onApply }: { onApply: (filters: Partial<EnpsFilters>) => void }) {
  const [kind, setKind] = useState<RespondentKind | "">("");
  const [value, setValue] = useState("");
  return (
    <>
      <DialogHeader><DialogTitle className="text-sm">Advanced Filters</DialogTitle><DialogDescription className="sr-only">Narrow the results.</DialogDescription></DialogHeader>
      <div className="flex flex-wrap gap-4">
        <div className="grid gap-1.5"><span className="text-xs font-medium" style={{ color: TEXT }}>Filter by</span><Pick label="Filter by" value={kind} options={[...RESPONDENT_KINDS]} onChange={next => { setKind(next as RespondentKind | ""); setValue(""); }} /></div>
        {kind && <div className="grid gap-1.5"><span className="text-xs font-medium" style={{ color: TEXT }}>Select {kind}</span><Pick key={kind} label={`Select ${kind}`} value={value} options={KIND_VALUES[kind]} onChange={setValue} /></div>}
      </div>
      <DialogFooter className="sm:justify-start"><Button type="button" size="sm" disabled={!kind || !value} onClick={() => kind && onApply({ [kind]: value })}>Display Results</Button></DialogFooter>
    </>
  );
}
function AddInsight({ setDialog }: { setDialog: SetDialog }) {
  const [text, setText] = useState("");
  return (
    <form className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_200px]" onSubmit={event => { event.preventDefault(); if (!text.trim()) return; enpsActions.addInsight(text); setDialog({ kind: "insight-added" }); }}>
      <div className="grid gap-4">
        <DialogHeader><DialogTitle className="text-sm">Add Actionable Insights</DialogTitle><DialogDescription className="sr-only">Add a step to act on.</DialogDescription></DialogHeader>
        <Input autoFocus value={text} onChange={e => setText(e.target.value)} placeholder="Enter Actionable Insights" aria-label="Enter Actionable Insights" className="h-10 text-xs" />
        <Button type="submit" size="sm" className="w-fit" disabled={!text.trim()}>Save</Button>
      </div>
      <img src={insightArt} alt="" className="hidden w-full sm:block" />
    </form>
  );
}
function InsightAdded({ setDialog }: { setDialog: SetDialog }) {
  return (
    <>
      <DialogHeader><DialogTitle className="text-sm">Actionable Insight Added</DialogTitle><DialogDescription className="sr-only">The insight has been added.</DialogDescription></DialogHeader>
      <CircleCheckBig className="mx-auto size-20 text-[#3aa64c]" strokeWidth={1.2} aria-hidden="true" />
      <DialogFooter className="sm:justify-start"><Button type="button" size="sm" onClick={() => setDialog(null)}>Close</Button></DialogFooter>
    </>
  );
}
function DeleteInsight({ id, setDialog }: { id: string; setDialog: SetDialog }) {
  const [deleting, setDeleting] = useState(false);
  return (
    <>
      <DialogHeader><DialogTitle className="text-sm">Delete Actionable Step</DialogTitle><DialogDescription className="sr-only">Delete this step?</DialogDescription></DialogHeader>
      <DialogFooter className="sm:justify-start"><Button type="button" size="sm" {...pink} onClick={() => setDeleting(true)}>Yes, Delete</Button><Button type="button" size="sm" onClick={() => setDialog(null)}>No, Don't</Button></DialogFooter>
      <ProgressDialog open={deleting} title="Deleting Actionable Step" onDone={() => { enpsActions.deleteInsight(id); setDialog(null); }} />
    </>
  );
}

export function EnpsDialogs({ dialog, setDialog, onFilter, concept }: { dialog: EnpsDialog; setDialog: SetDialog; onFilter: (filters: Partial<EnpsFilters>) => void; concept?: boolean }) {
  const { surveys } = useEnps();
  const survey = dialog?.kind === "view" ? surveys.find(s => s.id === dialog.id) : undefined;
  const wide = dialog?.kind === "options" || dialog?.kind === "builder" || dialog?.kind === "view" || dialog?.kind === "respondents";
  return (
    <Dialog open={dialog !== null && (dialog.kind !== "view" || Boolean(survey))} onOpenChange={open => { if (!open) setDialog(null); }}>
      <DialogContent className={`${wide ? WIDE : SMALL} grid-cols-[minmax(0,1fr)] ${concept ? "[--c-tertiary400:#5e5873]" : ""}`}>
        {dialog?.kind === "options" && <Options setDialog={setDialog} />}
        {dialog?.kind === "builder" && <Builder key={dialog.template?.id ?? "blank"} template={dialog.template} setDialog={setDialog} />}
        {dialog?.kind === "created" && <Created id={dialog.id} setDialog={setDialog} />}
        {dialog?.kind === "view" && survey && <ViewSurvey key={survey.id} survey={survey} tab={dialog.tab} setDialog={setDialog} concept={concept} />}
        {dialog?.kind === "score" && <Score />}
        {dialog?.kind === "respondents" && <Respondents concept={concept} />}
        {dialog?.kind === "filters" && <Filters onApply={filters => { onFilter(filters); setDialog(null); }} />}
        {dialog?.kind === "add-insight" && <AddInsight setDialog={setDialog} />}
        {dialog?.kind === "insight-added" && <InsightAdded setDialog={setDialog} />}
        {dialog?.kind === "delete-insight" && <DeleteInsight id={dialog.id} setDialog={setDialog} />}
      </DialogContent>
    </Dialog>
  );
}
