// Disciplinary & Grievances dialogs, as drawn in Figma: create → preview → created flows for policies, grievance
// types, disciplinary types, disciplinary penalties, categories, cases, queries, interviews, evidence requests,
// follow ups and recommendations; view dialogs; confirm → timed progress dialogs (delete, acknowledge, assign, push,
// escalate, dismiss, resolve, create case from query); the acceptance list with Send Reminder; findings.
// Nothing is sent to anyone: the session sample data is updated where the design defines the effect.
import { useEffect, useState } from "react";
import { ChevronDown, CircleCheckBig, FileImage, FileVideo, Pencil } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
import { Textarea } from "../components/ui/textarea";
import {
  ACCEPTANCE, ACCEPTANCE_LIST, CASE_TYPES, COMMENT_BODY, DISCIPLINARY_OPTIONS, DRAWN_FINDINGS_TOTAL, EVIDENCE_COUNTS, EVIDENCES, FOLLOW_UP_QUESTIONS, GRIEVANCE_OPTIONS, INTERVIEW_COUNTS,
  INVESTIGATORS, MULTI_OFFENDERS, OFFENDERS, POLICY_CATEGORIES, POLICY_COMMENTS, QUERY_EMPLOYEES, RECIPIENTS, REPORTERS, SAMPLE, STATEMENTS,
  dgActions, findCase, getDg, isoToDrawn, useDg, type AcceptanceRow, type Case, type Decision, type DgState, type Query,
} from "./dgData";
import type { DgRoute, PolicyTab } from "./dgRoutes";
import { Labelled, MAGENTA, PURPLE, PURPLE_LIGHT, Pill, SimpleSelect, TEXT, TextLink, magentaBtn, magentaLightBtn, purpleBtn, InertButton } from "./dgUi";

export type Entity = "policy" | "grievance" | "disciplinary" | "penalty" | "category";
export type DgDialog = null
  | { kind: "form"; entity: Entity; editId?: string } | { kind: "view"; entity: Entity; id: string } | { kind: "delete"; entity: Entity; id: string }
  | { kind: "acceptance" } | { kind: "comment"; row: AcceptanceRow } | { kind: "comments" }
  | { kind: "incident"; id: string } | { kind: "acknowledge"; id: string } | { kind: "escalate-incident"; id: string } | { kind: "dismiss-incident"; id: string }
  | { kind: "create-case" } | { kind: "assign"; caseId: string } | { kind: "push"; caseId: string } | { kind: "investigation"; caseId: string }
  | { kind: "request-evidence"; caseId: string } | { kind: "create-interview"; caseId: string } | { kind: "interview"; caseId: string; interviewId: string }
  | { kind: "evidence"; caseId: string; index: number } | { kind: "take-action"; caseId: string }
  | { kind: "follow-up"; caseId: string } | { kind: "follow-ups"; caseId: string } | { kind: "follow-up-view"; caseId: string; followUpId: string }
  | { kind: "findings"; caseId: string } | { kind: "add-findings"; caseId: string }
  | { kind: "issue-query" } | { kind: "query"; id: string } | { kind: "query-confirm"; id: string; action: "create-case" | "dismiss" | "resolve" };
type SetDialog = (dialog: DgDialog) => void;
type Go = (route: DgRoute) => void;

const BOX = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md";
const WIDE = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-3xl";
const TWO = "grid gap-4 sm:grid-cols-2";

function Shell({ title, description, wide = true, onClose, children, actions, status, closable = true }: {
  title: string; description?: string; wide?: boolean; onClose: () => void; children: React.ReactNode; actions?: React.ReactNode; status?: string; closable?: boolean;
}) {
  return (
    <Dialog open onOpenChange={o => !o && closable && onClose()}>
      <DialogContent className={wide ? WIDE : BOX}>
        <DialogHeader className="border-b border-border pb-3 pr-8 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {status && <Pill value={status} />}
              <DialogTitle className="text-base font-medium" style={{ color: TEXT }}>{title}</DialogTitle>
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>
          <DialogDescription className={description ? "text-xs" : "sr-only"} style={{ color: TEXT }}>{description ?? title}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label htmlFor={id} className="text-[12px] font-normal" style={{ color: TEXT }}>{label}</Label>
      {children}
      {error && <p className="text-[11px] text-[var(--s-error)]" role="alert">{error}</p>}
    </div>
  );
}
const Note = ({ children }: { children: React.ReactNode }) => <p className="rounded bg-muted px-2 py-1.5 text-[10px]" style={{ color: TEXT }}>{children}</p>;

function useProgress(running: boolean, onDone?: () => void, ms = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!running) { setValue(0); return; }
    const started = Date.now();
    const timer = window.setInterval(() => {
      const v = Math.min(100, Math.round(((Date.now() - started) / ms) * 100));
      setValue(v);
      if (v >= 100) { window.clearInterval(timer); onDone?.(); }
    }, 60);
    return () => window.clearInterval(timer);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps
  return value;
}
function ProgressBlock({ value, active, done }: { value: number; active: string; done: string }) {
  return (
    <div className="grid gap-2" role="status" aria-live="polite">
      <div className="flex justify-between text-[12px]" style={{ color: TEXT }}><span>{value >= 100 ? done : active}</span><span>{value}%</span></div>
      <Progress value={value} aria-label={value >= 100 ? done : active} />
    </div>
  );
}

/** Confirm ("Yes, ..." | "No, Don't") → timed progress → effect → onDone (default: close). */
function ConfirmFlow({ title, detail, yes, activeTitle, active, done, onConfirm, onClose, onDone, children }: {
  title: string; detail?: string; yes: string; activeTitle: string; active: string; done: string; onConfirm: () => boolean | void; onClose: () => void; onDone?: () => void; children?: React.ReactNode;
}) {
  const [running, setRunning] = useState(false);
  const value = useProgress(running, () => window.setTimeout(() => (onDone ?? onClose)(), 500));
  return (
    <Shell title={running ? activeTitle : title} wide={false} onClose={onClose} closable={!running}>
      {running ? <ProgressBlock value={value} active={active} done={done} /> : (
        <div className="grid gap-4">
          {detail && <p className="text-[12px]" style={{ color: TEXT }}>{detail}</p>}
          {children}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" size="sm" {...magentaBtn} onClick={() => { if (onConfirm() !== false) setRunning(true); }}>{yes}</Button>
            <Button type="button" size="sm" {...purpleBtn} onClick={onClose}>No, Don’t</Button>
          </div>
        </div>
      )}
    </Shell>
  );
}

function Created({ title, onClose, view, all }: { title: string; onClose: () => void; view?: [string, () => void] | null; all?: [string, () => void] | null }) {
  return (
    <Shell title={title} wide={false} onClose={onClose}>
      <div className="grid justify-items-center gap-3 py-4 text-center">
        <CircleCheckBig className="size-12 text-[var(--s-success)]" aria-hidden="true" />
        <p className="text-[15px] font-semibold" style={{ color: TEXT }} role="status">{title}</p>
        <div className="flex flex-wrap justify-center gap-2">
          {view && <Button type="button" size="sm" {...purpleBtn} onClick={view[1]}>{view[0]}</Button>}
          {all && <Button type="button" size="sm" {...magentaLightBtn} onClick={all[1]}>{all[0]}</Button>}
        </div>
      </div>
    </Shell>
  );
}

/** A drawn "edit" link on preview dialogs. */
const EditLink = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-1 text-[12px] underline-offset-2 hover:underline" style={{ color: MAGENTA }}><Pencil className="size-3" aria-hidden="true" />edit</button>
);

function Chips({ options, value, onChange, label }: { options: string[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map(o => {
        const on = value.includes(o);
        return <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter(x => x !== o) : [...value, o])}
          className="rounded-full border px-2.5 py-1 text-[11px]" style={on ? { background: PURPLE, color: "#fff", borderColor: PURPLE } : { color: TEXT, borderColor: "var(--c-border-solid)" }}>{o}</button>;
      })}
    </div>
  );
}

function Doughnut({ a, b, labels, colors = [PURPLE, MAGENTA] }: { a: number; b: number; labels: [string, string]; colors?: [string, string] }) {
  return (
    <div className="h-36 w-36" role="img" aria-label={`${labels[0]} ${a}, ${labels[1]} ${b}`}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart><Pie data={[{ v: a }, { v: b }]} dataKey="v" innerRadius={42} outerRadius={64} startAngle={90} endAngle={-270} isAnimationActive={false} stroke="none">
          <Cell fill={colors[0]} /><Cell fill={colors[1]} />
        </Pie></PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Entity create / view / delete ────────────────────────────────────────────
const ENTITY: Record<Entity, { noun: string; key: keyof Pick<DgState, "policies" | "grievanceTypes" | "disciplinaryTypes" | "penalties" | "categories">; tab: PolicyTab; all: string }> = {
  policy: { noun: "Policy", key: "policies", tab: "policies", all: "View All Policies" },
  grievance: { noun: "Grievance Type", key: "grievanceTypes", tab: "grievance-type", all: "View All Grievance Types" },
  disciplinary: { noun: "Disciplinary Type", key: "disciplinaryTypes", tab: "disciplinary-type", all: "View All Disciplinary Types" },
  penalty: { noun: "Disciplinary Penalty", key: "penalties", tab: "penalties", all: "View All Disciplinary Penalties" },
  category: { noun: "Category", key: "categories", tab: "categories", all: "View All Categories" },
};
const CATEGORY_GRIEVANCES = ["Late Coming", "Absenteeism", "Stealing", "Gossiping", "Impersonation", "Bullying", "Harassments", "Fighting"];
type Draft = { name: string; category: string; penalty: string; values: string; mission: string; description: string; policy: string; grievances: string[] };
const emptyDraft = (): Draft => ({ name: "", category: "", penalty: "", values: "", mission: "", description: "", policy: "", grievances: [] });
function draftFrom(entity: Entity, id?: string): Draft {
  const d = emptyDraft(); if (!id) return d; const s = getDg();
  if (entity === "policy") { const p = s.policies.find(x => x.id === id); if (p) return { ...d, name: p.name, category: `${p.category} Policy`, penalty: p.penalty ?? "", values: p.values ?? "", mission: p.mission ?? "" }; }
  if (entity === "grievance") { const g = s.grievanceTypes.find(x => x.id === id); if (g) return { ...d, name: g.name, description: g.description ?? "", policy: GRIEVANCE_OPTIONS.includes(g.policy) ? g.policy : "" }; }
  if (entity === "disciplinary") { const t = s.disciplinaryTypes.find(x => x.id === id); if (t) return { ...d, name: t.name, description: t.description ?? "", policy: DISCIPLINARY_OPTIONS.includes(t.policy) ? t.policy : "" }; }
  if (entity === "penalty") { const p = s.penalties.find(x => x.id === id); if (p) return { ...d, name: p.name, description: p.description }; }
  if (entity === "category") { const c = s.categories.find(x => x.id === id); if (c) return { ...d, name: c.name, description: c.description ?? "", grievances: c.grievanceTypes.filter(g => CATEGORY_GRIEVANCES.includes(g)) }; }
  return d;
}

function EntityForm({ entity, editId, setDialog, go }: { entity: Entity; editId?: string; setDialog: SetDialog; go: Go }) {
  const cfg = ENTITY[entity];
  const [draft, setDraft] = useState<Draft>(() => draftFrom(entity, editId));
  const [step, setStep] = useState<"form" | "preview" | "done">("form");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | undefined>(editId);
  const close = () => setDialog(null);
  const set = (patch: Partial<Draft>) => setDraft(d => ({ ...d, ...patch }));
  const disciplinaryPolicy = draft.category === "Disciplinary Policy";
  const nameLabel = entity === "policy" ? "Policy Name" : entity === "grievance" ? "Name for Grievance Type" : entity === "disciplinary" ? "Name for Disciplinary Type" : entity === "penalty" ? "Name for Penalty" : "Category Name";
  const validate = () => {
    const e: Record<string, string> = {};
    if (!draft.name.trim()) e.name = `Enter the ${nameLabel.toLowerCase().replace("name for ", "")} name.`;
    if (entity === "policy" && !draft.category) e.category = "Select a policy category.";
    if (entity === "policy" && disciplinaryPolicy && !draft.penalty) e.penalty = "Select a disciplinary penalty.";
    if ((entity === "grievance" || entity === "disciplinary") && !draft.policy) e.policy = entity === "grievance" ? "Select a grievance policy." : "Select a disciplinary policy.";
    if ((entity === "penalty") && !draft.description.trim()) e.description = "Enter a description.";
    if (entity === "category" && draft.grievances.length === 0) e.grievances = "Select at least one grievance type.";
    setErrors(e); return Object.keys(e).length === 0;
  };
  const save = () => {
    const name = draft.name.trim();
    let id: string | undefined;
    if (entity === "policy") {
      const prev = editId ? getDg().policies.find(p => p.id === editId) : undefined;
      id = dgActions.save("policies", { name, category: disciplinaryPolicy ? "Disciplinary" : "Grievance", accepted: prev?.accepted ?? 0, rejected: prev?.rejected ?? 0, penalty: disciplinaryPolicy ? draft.penalty : undefined, values: draft.values.trim() || undefined, mission: draft.mission.trim() || undefined }, editId);
    } else if (entity === "grievance") id = dgActions.save("grievanceTypes", { name, policy: draft.policy, description: draft.description.trim() || undefined }, editId);
    else if (entity === "disciplinary") id = dgActions.save("disciplinaryTypes", { name, policy: draft.policy, description: draft.description.trim() || undefined }, editId);
    else if (entity === "penalty") id = dgActions.save("penalties", { name, description: draft.description.trim() }, editId);
    else id = dgActions.save("categories", { name, grievanceTypes: draft.grievances, description: draft.description.trim() || undefined }, editId);
    setSavedId(id); setStep("done");
  };
  if (step === "done") {
    return <Created title={editId ? `${cfg.noun} Updated` : `${cfg.noun} Created`} onClose={close}
      view={savedId ? ["View", () => setDialog({ kind: "view", entity, id: savedId })] : null}
      all={[cfg.all, () => { close(); go({ page: "policies", tab: cfg.tab }); }]} />;
  }
  const createTitle = entity === "category" ? "Create a Category" : entity === "policy" ? "Create a Policy" : `Create a ${cfg.noun}`;
  if (step === "preview") {
    const previewTitle = entity === "policy" ? "Create Policy Preview" : entity === "grievance" ? "Create a Grievance Type Preview" : entity === "disciplinary" ? "Create Disciplinary Type Preview" : entity === "penalty" ? "Create a Disciplinary Penalty Preview" : "Create Category Preview";
    return (
      <Shell title={editId ? `Edit ${cfg.noun} Preview` : previewTitle} onClose={close} actions={<EditLink onClick={() => setStep("form")} />}>
        <div className="grid gap-4">
          <Labelled label={nameLabel}>{draft.name}</Labelled>
          {entity === "policy" && <Labelled label="Policy Category">{draft.category}</Labelled>}
          {entity === "policy" && disciplinaryPolicy && <Labelled label="Disciplinary Penalty">{draft.penalty}</Labelled>}
          {entity === "policy" && <Labelled label="Company Values">{draft.values || "N/A"}</Labelled>}
          {entity === "policy" && <Labelled label="Company Mission">{draft.mission || "N/A"}</Labelled>}
          {entity !== "policy" && <Labelled label={entity === "category" ? "Category Description" : "Description"}>{draft.description || "N/A"}</Labelled>}
          {entity === "grievance" && <Labelled label="Selected Grievance Policy">{draft.policy}</Labelled>}
          {entity === "disciplinary" && <Labelled label="Selected Disciplinary Policy">{draft.policy}</Labelled>}
          {entity === "category" && <Labelled label="Selected Grievance Types">{draft.grievances.join(" | ")}</Labelled>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" size="sm" {...magentaLightBtn} onClick={() => setStep("form")}>Edit {cfg.noun}</Button>
            <Button type="button" size="sm" {...purpleBtn} onClick={save}>{editId ? `Save ${cfg.noun}` : `Create ${cfg.noun}`}</Button>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell title={editId ? `Edit ${cfg.noun}` : createTitle} onClose={close}>
      <form className="grid gap-4" onSubmit={e => { e.preventDefault(); if (validate()) setStep("preview"); }} noValidate>
        <Field label={nameLabel} id="dg-name" error={errors.name}><Input id="dg-name" value={draft.name} onChange={e => set({ name: e.target.value })} placeholder={entity === "policy" || entity === "grievance" ? "Bullying" : entity === "disciplinary" ? "Deduction" : entity === "penalty" ? "Suspension" : "Etiqutte"} className="h-9 text-xs" aria-invalid={!!errors.name} /></Field>
        {entity === "policy" && (
          <Field label="Select a Policy Category" id="dg-category" error={errors.category}>
            <SimpleSelect id="dg-category" label="Select a Policy Category" value={draft.category} options={POLICY_CATEGORIES} onChange={v => set({ category: v })} className="w-full" invalid={!!errors.category} />
          </Field>
        )}
        {entity === "policy" && disciplinaryPolicy && (
          <Field label="Select Disciplinary Penalty" id="dg-penalty" error={errors.penalty}>
            <SimpleSelect id="dg-penalty" label="Select a Disciplinary Penalty" value={draft.penalty} options={DISCIPLINARY_OPTIONS} onChange={v => set({ penalty: v })} className="w-full" invalid={!!errors.penalty} />
          </Field>
        )}
        {entity === "policy" && <Field label="Company Values" id="dg-values"><Textarea id="dg-values" value={draft.values} onChange={e => set({ values: e.target.value })} placeholder={SAMPLE.values} className="min-h-20 text-xs" /></Field>}
        {entity === "policy" && <Field label="Company Mission" id="dg-mission"><Textarea id="dg-mission" value={draft.mission} onChange={e => set({ mission: e.target.value })} placeholder={SAMPLE.mission} className="min-h-20 text-xs" /></Field>}
        {entity === "category" && (
          <Field label="Select a Grievance Type" id="dg-grievances" error={errors.grievances}><Chips label="Select a Grievance Type" options={CATEGORY_GRIEVANCES} value={draft.grievances} onChange={v => set({ grievances: v })} /></Field>
        )}
        {entity !== "policy" && (
          <Field label={entity === "category" ? "Category Description" : "Description"} id="dg-description" error={errors.description}>
            <Textarea id="dg-description" value={draft.description} onChange={e => set({ description: e.target.value })} placeholder={entity === "category" ? SAMPLE.etiquette : entity === "penalty" ? SAMPLE.penalty : SAMPLE.accusation} className="min-h-20 text-xs" aria-invalid={!!errors.description} />
          </Field>
        )}
        {(entity === "grievance" || entity === "disciplinary") && (
          <Field label={entity === "grievance" ? "Select a Grievance Policy" : "Select Disciplinary Policy"} id="dg-policy" error={errors.policy}>
            <SimpleSelect id="dg-policy" label={entity === "grievance" ? "Select a Grievance Policy" : "Select a Disciplinary Policy"} value={draft.policy} options={entity === "grievance" ? GRIEVANCE_OPTIONS : DISCIPLINARY_OPTIONS} onChange={v => set({ policy: v })} className="w-full" invalid={!!errors.policy} />
          </Field>
        )}
        <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Save and Preview</Button></div>
      </form>
    </Shell>
  );
}

function EntityView({ entity, id, setDialog }: { entity: Entity; id: string; setDialog: SetDialog }) {
  const s = useDg(); const cfg = ENTITY[entity];
  const [year, setYear] = useState("2023");
  const close = () => setDialog(null);
  const row = (s[cfg.key] as Array<{ id: string; name: string }>).find(r => r.id === id);
  if (!row) return <Shell title={`${cfg.noun} not found`} wide={false} onClose={close}><Note>This {cfg.noun.toLowerCase()} is no longer in the list.</Note></Shell>;
  const actions = (
    <>
      {entity === "policy" && <Button type="button" size="sm" {...magentaLightBtn} onClick={() => setDialog({ kind: "acceptance" })}>View Acceptance & Rejections List</Button>}
      <Button type="button" size="sm" {...magentaBtn} onClick={() => setDialog({ kind: "delete", entity, id })}>Delete {cfg.noun}</Button>
      <Button type="button" size="sm" {...purpleBtn} onClick={() => setDialog({ kind: "form", entity, editId: id })}>Edit {cfg.noun}</Button>
    </>
  );
  // Titles as drawn: "View Grievance Type", "Deduction Disciplinary Type", "View Disciplinary Penalty"; a policy and a
  // category show their own name (the prototype titles every one "Policy against Bullying").
  const title = entity === "grievance" ? "View Grievance Type" : entity === "disciplinary" ? `${row.name} Disciplinary Type` : entity === "penalty" ? "View Disciplinary Penalty" : row.name;
  if (entity === "policy") {
    const p = s.policies.find(r => r.id === id)!;
    const a = ACCEPTANCE[year];
    return (
      <Shell title={title} onClose={close} actions={actions}>
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-4">
            <Labelled label="Policy Name">{p.name}</Labelled>
            <Labelled label="Policy Category">{p.category} Policy</Labelled>
            {p.penalty && <Labelled label="Disciplinary Penalty">{p.penalty}</Labelled>}
            <Labelled label="Company Values">{p.values ?? SAMPLE.values}</Labelled>
            <Labelled label="Company Mission">{p.mission ?? SAMPLE.mission}</Labelled>
          </div>
          <section aria-label="Acceptance Ratio" className="grid content-start gap-3 rounded-md border border-border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold" style={{ color: TEXT }}>Acceptance Ratio</h3>
              <div className="flex items-center gap-2">
                <TextLink onClick={() => setDialog({ kind: "acceptance" })}>View Full List</TextLink>
                <SimpleSelect label="Acceptance ratio year" value={year} options={["2023", "2022"]} onChange={setYear} className="w-24" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Doughnut a={a.accepted} b={a.rejected} labels={["Accepted", "Rejected"]} />
              <div className="grid gap-1 text-[11px]" style={{ color: TEXT }}>
                <span>{a.employees} Total Employees</span><span data-ratio="accepted">{a.acceptedPct} · {a.accepted} Total Acknowledgements</span><span data-ratio="rejected">{a.rejectedPct} · {a.rejected} Total Rejections</span>
                <span className="flex items-center gap-2">Key : <i className="inline-block size-2 rounded-full" style={{ background: PURPLE }} />Accepted <i className="inline-block size-2 rounded-full" style={{ background: MAGENTA }} />Rejected</span>
              </div>
            </div>
            <p className="text-[10px]" style={{ color: TEXT }}>Sample figures from the design; they are the same for every policy.</p>
          </section>
        </div>
        <section aria-label="Employee Comments on Policy" className="grid gap-2">
          <div className="flex items-center justify-between"><h3 className="text-[13px] font-semibold" style={{ color: TEXT }}>Employee Comments on Policy</h3><TextLink onClick={() => setDialog({ kind: "comments" })}>View all</TextLink></div>
          {POLICY_COMMENTS.slice(0, 2).map(c => <Comment key={c.name} name={c.name} status={c.status} title={c.title} />)}
        </section>
      </Shell>
    );
  }
  return (
    <Shell title={title} onClose={close} actions={actions}>
      <div className="grid gap-4">
        {entity === "grievance" && (() => { const g = s.grievanceTypes.find(r => r.id === id)!; return <><Labelled label="Grievance type">{g.name}</Labelled><Labelled label="Grievance Policy">{g.policy}</Labelled>{g.description && <Labelled label="Description">{g.description}</Labelled>}</>; })()}
        {entity === "disciplinary" && (() => { const t = s.disciplinaryTypes.find(r => r.id === id)!; return <><Labelled label="Name">{t.name}</Labelled><Labelled label="Disciplinary Policy">{t.policy}</Labelled>{t.description && <Labelled label="Description">{t.description}</Labelled>}</>; })()}
        {entity === "penalty" && (() => { const p = s.penalties.find(r => r.id === id)!; return <><Labelled label="Name">{p.name}</Labelled><Labelled label="Description">{p.description}</Labelled></>; })()}
        {entity === "category" && (() => { const c = s.categories.find(r => r.id === id)!; return <><Labelled label="Category Name">{c.name}</Labelled><Labelled label="Category Description">{c.description ?? SAMPLE.etiquette}</Labelled><Labelled label="Selected Grievance Types">{c.grievanceTypes.join(" | ")}</Labelled></>; })()}
      </div>
    </Shell>
  );
}

function Comment({ name, status, title, body = COMMENT_BODY }: { name: string; status: string; title: string; body?: string }) {
  return (
    <article className="grid gap-1 rounded-md border border-border p-3" data-comment={name}>
      <div className="flex flex-wrap items-center gap-2"><Pill value={status} /><span className="text-[12px] font-medium" style={{ color: TEXT }}>{name}</span></div>
      <p className="text-[12px] font-semibold" style={{ color: TEXT }}>{title}</p>
      <p className="text-[11px]" style={{ color: TEXT }}>{body}</p>
    </article>
  );
}

function SendReminder() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  useEffect(() => { if (state !== "sending") return; const t = window.setTimeout(() => setState("sent"), 1000); return () => window.clearTimeout(t); }, [state]);
  return <Button type="button" size="sm" {...magentaBtn} disabled={state !== "idle"} onClick={() => setState("sending")} aria-live="polite">{state === "idle" ? "Send Reminder" : state === "sending" ? "Sending Reminder..." : "Sent Reminder"}</Button>;
}

function DeleteEntity({ entity, id, setDialog }: { entity: Entity; id: string; setDialog: SetDialog }) {
  const noun = ENTITY[entity].noun;
  return <ConfirmFlow title={`Delete ${noun}`} detail={`Delete this ${noun.toLowerCase()} from the list?`} yes="Yes, Delete" activeTitle={`Deleting ${noun}`} active="Deleting" done="Deleted"
    onConfirm={() => undefined} onClose={() => setDialog(null)} onDone={() => { dgActions.remove(ENTITY[entity].key, id); setDialog(null); }} />;
}

// ─── Incident reports ─────────────────────────────────────────────────────────
function IncidentView({ id, setDialog }: { id: string; setDialog: SetDialog }) {
  const s = useDg(); const r = s.incidents.find(x => x.id === id);
  const [requesting, setRequesting] = useState(false);
  useEffect(() => { if (!requesting) return; const t = window.setTimeout(() => { dgActions.setIncident(id, { responseRequested: true }); setRequesting(false); }, 1000); return () => window.clearTimeout(t); }, [requesting, id]);
  const close = () => setDialog(null);
  if (!r) return <Shell title="Incident Report" wide={false} onClose={close}><Note>This report is no longer in the list.</Note></Shell>;
  const status = r.responded && r.status === "Acknowledged" ? "Responded" : r.status === "Pending" ? "Pending Acknowledgment" : r.status;
  const actions = r.status === "Acknowledged" && r.responded ? (
    <><Button type="button" size="sm" {...magentaBtn} onClick={() => setDialog({ kind: "escalate-incident", id })}>Escalate</Button><Button type="button" size="sm" {...purpleBtn} onClick={() => setDialog({ kind: "dismiss-incident", id })}>Dismiss</Button></>
  ) : r.status === "Acknowledged" ? (
    <Button type="button" size="sm" {...purpleBtn} disabled={requesting || r.responseRequested} onClick={() => setRequesting(true)}>{requesting ? "Requesting Response..." : r.responseRequested ? "Requested Response" : "Request Response"}</Button>
  ) : null;
  return (
    <Shell title="Incident Report" status={status} onClose={close} actions={actions}>
      <div className="grid gap-4">
        <div className={TWO}><Labelled label="Employee Name">{r.employee}</Labelled><Labelled label="Offender">{r.offender}</Labelled></div>
        {r.responded && <Labelled label="Response Entered">{SAMPLE.lorem}</Labelled>}
        <Labelled label="Grievance Type">{r.grievanceType}</Labelled>
        <Labelled label="Description">{SAMPLE.bullying}</Labelled>
        <div className={TWO}>
          <Labelled label="Date">{r.date}</Labelled>
          <Labelled label="Status">
            {r.status === "Pending"
              ? <SimpleSelect label="Acknowledgement status" value="Pending Acknowledgment" options={["Pending Acknowledgment", "Acknowledged"]} onChange={v => { if (v === "Acknowledged") setDialog({ kind: "acknowledge", id }); }} className="w-52" />
              : <Pill value={r.status} />}
          </Labelled>
        </div>
        {r.status === "Acknowledged" && r.responseRequested && !r.responded && (
          <div className="flex flex-wrap items-center gap-2">
            <Note>The prototype shows a drawn response once a response has been requested.</Note>
            <Button type="button" size="sm" variant="outline" className="h-8 text-xs" onClick={() => dgActions.setIncident(id, { responded: true })}>View Response</Button>
          </div>
        )}
      </div>
    </Shell>
  );
}

// ─── Cases ────────────────────────────────────────────────────────────────────
function CreateCase({ setDialog, go }: { setDialog: SetDialog; go: Go }) {
  const [d, setD] = useState({ caseType: "", reporter: "", offender: "", offenders: [] as string[], investigator: "", grievanceType: "" });
  const [step, setStep] = useState<"form" | "preview" | "done">("form");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState("");
  const multi = d.caseType === "Multi Party";
  const offenders = multi ? d.offenders : d.offender ? [d.offender] : [];
  const close = () => setDialog(null);
  const validate = () => {
    const e: Record<string, string> = {};
    if (!d.caseType) e.caseType = "Select a case type."; if (!d.reporter) e.reporter = "Select a reporter.";
    if (offenders.length === 0) e.offender = multi ? "Select the offenders." : "Select an offender.";
    if (!d.investigator) e.investigator = "Select an investigator."; if (!d.grievanceType) e.grievanceType = "Select a grievance type.";
    setErrors(e); return Object.keys(e).length === 0;
  };
  if (step === "done") return <Created title="Case Created" onClose={close} view={["View", () => { close(); go({ page: "case", caseId: created }); }]} all={["View All Cases", () => { close(); go({ page: "cases" }); }]} />;
  if (step === "preview") {
    return (
      <Shell title="Create a Case" description="Preview" onClose={close} actions={<EditLink onClick={() => setStep("form")} />}>
        <div className="grid gap-4">
          <Labelled label="Case Type">{d.caseType}</Labelled><Labelled label="Reporter">{d.reporter}</Labelled><Labelled label={multi ? "Offenders" : "Offender"}>{offenders.join(", ")}</Labelled>
          <Labelled label="Investigator Selected">{d.investigator}</Labelled><Labelled label="Grievance Type">{d.grievanceType}</Labelled>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" size="sm" {...magentaLightBtn} onClick={() => setStep("form")}>Edit Case</Button>
            <Button type="button" size="sm" {...purpleBtn} onClick={() => { setCreated(dgActions.createCase({ caseType: d.caseType, reporter: d.reporter, offenders, investigator: d.investigator, grievanceType: d.grievanceType })); setStep("done"); }}>Create Case</Button>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell title="Create a Case" onClose={close}>
      <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); if (validate()) setStep("preview"); }}>
        <Field label="Select Case Type" id="cc-type" error={errors.caseType}><SimpleSelect id="cc-type" label="Select Case Type" value={d.caseType} options={CASE_TYPES} onChange={v => setD({ ...d, caseType: v })} className="w-full" invalid={!!errors.caseType} /></Field>
        <Field label="Select Reporter" id="cc-reporter" error={errors.reporter}><SimpleSelect id="cc-reporter" label="Select Reporter" value={d.reporter} options={REPORTERS} onChange={v => setD({ ...d, reporter: v })} className="w-full" invalid={!!errors.reporter} /></Field>
        {multi
          ? <Field label="Select Offender(s)" id="cc-offenders" error={errors.offender}><Chips label="Select Offenders" options={MULTI_OFFENDERS} value={d.offenders} onChange={v => setD({ ...d, offenders: v })} /></Field>
          : <Field label="Select Offender" id="cc-offender" error={errors.offender}><SimpleSelect id="cc-offender" label="Select Offender" value={d.offender} options={OFFENDERS} onChange={v => setD({ ...d, offender: v })} className="w-full" invalid={!!errors.offender} /></Field>}
        <Field label="Select Investigator" id="cc-investigator" error={errors.investigator}><SimpleSelect id="cc-investigator" label="Select Investigator" value={d.investigator} options={INVESTIGATORS} onChange={v => setD({ ...d, investigator: v })} className="w-full" invalid={!!errors.investigator} /></Field>
        <Field label="Select Grievance Type" id="cc-grievance" error={errors.grievanceType}><SimpleSelect id="cc-grievance" label="Select a Grievance Type" value={d.grievanceType} options={GRIEVANCE_OPTIONS} onChange={v => setD({ ...d, grievanceType: v })} className="w-full" invalid={!!errors.grievanceType} /></Field>
        <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Save and Preview</Button></div>
      </form>
    </Shell>
  );
}

function AssignCase({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  const c = findCase(caseId); const [who, setWho] = useState(""); const [error, setError] = useState("");
  return (
    <ConfirmFlow title="Assign Case To An Investigator" detail={`Case Number - ${c?.number ?? caseId}`} yes="Yes, Assign Case" activeTitle="Assigning Case To An Investigator" active="Assigning case" done="Assigned case"
      onConfirm={() => { if (!who) { setError("Select an investigator."); return false; } return undefined; }} onClose={() => setDialog(null)} onDone={() => { dgActions.assign(caseId, who); setDialog(null); }}>
      <Field label="Select Investigator" id="as-investigator" error={error}><SimpleSelect id="as-investigator" label="Select Investigator" value={who} options={INVESTIGATORS} onChange={v => { setWho(v); setError(""); }} className="w-full" invalid={!!error} /></Field>
    </ConfirmFlow>
  );
}

function CaseFacts({ c }: { c: Case }) {
  return (
    <>
      <div className={TWO}><Labelled label="Case Number">{c.number}</Labelled><Labelled label="Investigator">{c.investigator}</Labelled></div>
      <div className={TWO}><Labelled label="Employee Name">{c.employee}</Labelled><Labelled label="Offender">{c.offender}</Labelled></div>
    </>
  );
}

/** "View case" opened from Investigations & Resolutions (193:50981): the investigator's working view. */
function Investigation({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  useDg(); const c = findCase(caseId); const close = () => setDialog(null);
  if (!c) return <Shell title="View Case" wide={false} onClose={close}><Note>This case is no longer in the list.</Note></Shell>;
  const interviews = c.interviews;
  return (
    <Shell title={`View Case - ${c.number}`} status={c.active ? "Active" : "Inactive"} onClose={close} actions={<>
      <Button type="button" size="sm" {...magentaLightBtn} onClick={() => setDialog({ kind: "create-interview", caseId })}>Create Interview</Button>
      <Button type="button" size="sm" {...magentaBtn} onClick={() => setDialog({ kind: "request-evidence", caseId })}>Request Evidence</Button>
      <Button type="button" size="sm" {...purpleBtn} onClick={() => setDialog({ kind: "take-action", caseId })}>Make Decision</Button>
    </>}>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <CaseFacts c={c} />
          <div className={TWO}><Labelled label="Grievance Type">{c.grievanceType}</Labelled><Labelled label="Related Policies">{c.sample ? "Harassments" : "N/A"}</Labelled></div>
          <div className={TWO}>
            <Labelled label="Evidences">{c.sample ? <ul className="grid gap-1">{EVIDENCES.map((e, i) => <li key={i}><TextLink onClick={() => setDialog({ kind: "evidence", caseId, index: i })}>{e}</TextLink></li>)}</ul> : "None"}</Labelled>
            <Labelled label="Evidence Requests">{(c.sample ? EVIDENCE_COUNTS.requests : 0) + c.evidenceRequests.length}<span className="mt-2 block font-medium">Pending Evidences</span>{(c.sample ? EVIDENCE_COUNTS.pending : 0) + c.evidenceRequests.length}</Labelled>
          </div>
          <Labelled label="Investigator Decision">{c.decision ? decisionSummary(c.decision) : c.sample ? SAMPLE.bullying : "No decision yet"}</Labelled>
          <div className={TWO}>
            <Labelled label="Date">{c.date}</Labelled>
            <Labelled label="Status"><SimpleSelect label="Case status" value={c.active ? "Active" : "Inactive"} options={["Active", "Inactive"]} onChange={v => dgActions.setActive(caseId, v === "Active")} className="w-32" /></Labelled>
          </div>
        </div>
        <div className="grid content-start gap-4">
          <div className={TWO}>
            <Labelled label="Interview History">{interviews.length ? <ul className="grid gap-1">{interviews.map(iv => <li key={iv.id}><TextLink onClick={() => setDialog({ kind: "interview", caseId, interviewId: iv.id })}>{iv.title}</TextLink></li>)}</ul> : "None"}</Labelled>
            <Labelled label="Interviews Created">{(c.sample ? INTERVIEW_COUNTS.created - 5 : 0) + interviews.length}<span className="mt-2 block font-medium">Pending Interviews</span>{c.sample ? INTERVIEW_COUNTS.pending : 0}</Labelled>
          </div>
          <Labelled label="Statements">{c.sample ? <ul className="grid gap-2">{STATEMENTS.map(t => <li key={t}>{t}</li>)}</ul> : "None"}</Labelled>
        </div>
      </div>
    </Shell>
  );
}
export const decisionSummary = (d: Decision) => d.guilty === "Yes" ? `Guilty. Disciplinary penalty: ${d.penalty}.` : d.otherOffence === "Yes" ? `Guilty of another offence (${d.otherGrievance}). Disciplinary penalty: ${d.otherPenalty}.` : "Not guilty.";

function RequestEvidence({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  const c = findCase(caseId); const [recipient, setRecipient] = useState(""); const [message, setMessage] = useState("");
  const [step, setStep] = useState<"form" | "preview" | "done">("form"); const [error, setError] = useState("");
  const close = () => setDialog(null);
  if (!c) return null;
  if (step === "done") return <Created title="Evidence Request Created" onClose={close} view={["View", () => setDialog({ kind: "investigation", caseId })]} all={["View All Evidence Request", () => setDialog({ kind: "investigation", caseId })]} />;
  const head = <div className={TWO}><Labelled label="Case Number">{c.number}</Labelled><Labelled label="Investigator">{c.investigator}</Labelled></div>;
  if (step === "preview") return (
    <Shell title="Request Evidence Preview" onClose={close} actions={<EditLink onClick={() => setStep("form")} />}>
      <div className="grid gap-4">{head}<Labelled label="Selected Recipient">{recipient}</Labelled><Labelled label="Message">{message || "N/A"}</Labelled>
        <div className="flex flex-wrap justify-end gap-2"><Button type="button" size="sm" {...magentaLightBtn} onClick={() => setStep("form")}>Edit Evidence Request</Button><Button type="button" size="sm" {...purpleBtn} onClick={() => { dgActions.addEvidenceRequest(caseId, recipient, message.trim()); setStep("done"); }}>Request Evidence</Button></div>
      </div>
    </Shell>
  );
  return (
    <Shell title="Request Evidence" status={c.active ? "Active" : "Inactive"} onClose={close}>
      <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); if (!recipient) { setError("Select a recipient."); return; } setStep("preview"); }}>
        {head}
        <Field label="Select Recipient" id="re-recipient" error={error}><SimpleSelect id="re-recipient" label="Select Recipient" value={recipient} options={RECIPIENTS} onChange={v => { setRecipient(v); setError(""); }} className="w-full" invalid={!!error} /></Field>
        <Field label="Add Message" id="re-message"><Textarea id="re-message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Enter Message" className="min-h-20 text-xs" /></Field>
        <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Request Evidence</Button></div>
      </form>
    </Shell>
  );
}

function CreateInterview({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  const c = findCase(caseId);
  const [d, setD] = useState({ title: "", startDate: "", endDate: "", startTime: "", endTime: "", type: "" as "" | "Online" | "Offline", location: "", description: "" });
  const [step, setStep] = useState<"form" | "preview" | "done">("form"); const [errors, setErrors] = useState<Record<string, string>>({}); const [newId, setNewId] = useState("");
  const close = () => setDialog(null);
  if (!c) return null;
  const validate = () => {
    const e: Record<string, string> = {};
    if (!d.title.trim()) e.title = "Enter the interview title."; if (!d.startDate) e.startDate = "Select a start date."; if (!d.endDate) e.endDate = "Select an end date.";
    else if (d.startDate && d.endDate < d.startDate) e.endDate = "The end date cannot be before the start date.";
    if (!d.startTime) e.startTime = "Select a start time."; if (!d.endTime) e.endTime = "Select an end time."; if (!d.type) e.type = "Select an interview type."; if (d.type && !d.location.trim()) e.location = d.type === "Online" ? "Enter the interview URL." : "Enter the interview location.";
    setErrors(e); return Object.keys(e).length === 0;
  };
  const fmtTime = (t: string) => { if (!/^\d{2}:\d{2}$/.test(t)) return t; const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
  if (step === "done") return <Created title="Interview Created" onClose={close} view={["View", () => setDialog({ kind: "interview", caseId, interviewId: newId })]} all={["View All Interviews", () => setDialog({ kind: "investigation", caseId })]} />;
  if (step === "preview") return (
    <Shell title="Create Interview Preview" onClose={close} actions={<EditLink onClick={() => setStep("form")} />}>
      <div className="grid gap-4">
        <Labelled label="Interview Title">{d.title}</Labelled>
        <div className={TWO}><Labelled label="Case Number">{c.number}</Labelled><Labelled label="Investigator">{c.investigator}</Labelled></div>
        <div className={TWO}><Labelled label="Start Date">{isoToDrawn(d.startDate)}</Labelled><Labelled label="End Date">{isoToDrawn(d.endDate)}</Labelled></div>
        <div className={TWO}><Labelled label="Start Time">{fmtTime(d.startTime)}</Labelled><Labelled label="End Time">{fmtTime(d.endTime)}</Labelled></div>
        <div className={TWO}><Labelled label="Interview Type">{d.type}</Labelled><Labelled label={d.type === "Online" ? "Interview URL" : "Interview Location"}>{d.location}</Labelled></div>
        <Labelled label="Interview Description">{d.description || "N/A"}</Labelled>
        <div className="flex flex-wrap justify-end gap-2"><Button type="button" size="sm" {...magentaLightBtn} onClick={() => setStep("form")}>Edit Interview</Button>
          <Button type="button" size="sm" {...purpleBtn} onClick={() => {
            dgActions.addInterview(caseId, { title: d.title.trim(), type: d.type as "Online" | "Offline", location: d.location.trim(), startDate: isoToDrawn(d.startDate), endDate: isoToDrawn(d.endDate), startTime: fmtTime(d.startTime), endTime: fmtTime(d.endTime), description: d.description.trim() || undefined });
            setNewId(findCase(caseId)?.interviews.slice(-1)[0]?.id ?? ""); setStep("done");
          }}>Create Interview</Button></div>
      </div>
    </Shell>
  );
  return (
    <Shell title="Create Interview" onClose={close}>
      <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); if (validate()) setStep("preview"); }}>
        <Field label="Interview Title" id="iv-title" error={errors.title}><Input id="iv-title" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} placeholder="Arbitration" className="h-9 text-xs" aria-invalid={!!errors.title} /></Field>
        <div className={TWO}>
          <Field label="Start Date" id="iv-start" error={errors.startDate}><Input id="iv-start" type="date" value={d.startDate} onChange={e => setD({ ...d, startDate: e.target.value })} className="h-9 text-xs" /></Field>
          <Field label="End Date" id="iv-end" error={errors.endDate}><Input id="iv-end" type="date" value={d.endDate} onChange={e => setD({ ...d, endDate: e.target.value })} className="h-9 text-xs" /></Field>
        </div>
        <div className={TWO}>
          <Field label="Start Time" id="iv-st" error={errors.startTime}><Input id="iv-st" type="time" value={d.startTime} onChange={e => setD({ ...d, startTime: e.target.value })} className="h-9 text-xs" /></Field>
          <Field label="End Time" id="iv-et" error={errors.endTime}><Input id="iv-et" type="time" value={d.endTime} onChange={e => setD({ ...d, endTime: e.target.value })} className="h-9 text-xs" /></Field>
        </div>
        <Field label="Interview Type" id="iv-type" error={errors.type}><SimpleSelect id="iv-type" label="Select Interview type" value={d.type} options={["Online", "Offline"]} onChange={v => setD({ ...d, type: v as "Online" | "Offline" })} className="w-full" invalid={!!errors.type} /></Field>
        <Field label="Interview Location / URL" id="iv-location" error={errors.location}>
          <Input id="iv-location" value={d.location} disabled={!d.type} onChange={e => setD({ ...d, location: e.target.value })} placeholder={!d.type ? "Please select an Interview type first" : d.type === "Online" ? SAMPLE.online : SAMPLE.offline} className="h-9 text-xs" aria-invalid={!!errors.location} />
        </Field>
        <Field label="Interview Description" id="iv-description"><Textarea id="iv-description" value={d.description} onChange={e => setD({ ...d, description: e.target.value })} placeholder="Enter Message" className="min-h-20 text-xs" /></Field>
        <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Create interview</Button></div>
      </form>
    </Shell>
  );
}

function InterviewView({ caseId, interviewId, setDialog }: { caseId: string; interviewId: string; setDialog: SetDialog }) {
  useDg(); const c = findCase(caseId); const iv = c?.interviews.find(x => x.id === interviewId); const close = () => setDialog(null);
  if (!c || !iv) return <Shell title="View Interview" wide={false} onClose={close}><Note>This interview is not available.</Note></Shell>;
  return (
    <Shell title="View Interview" onClose={close}>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid content-start gap-4">
          <Labelled label="Interview Title">{iv.title}</Labelled>
          <div className={TWO}><Labelled label="Case Number">{c.number}</Labelled><Labelled label="Investigator">{c.investigator}</Labelled></div>
          <div className={TWO}><Labelled label="Start Date">{iv.startDate}</Labelled><Labelled label="End Date">{iv.endDate}</Labelled></div>
          <div className={TWO}><Labelled label="Start Time">{iv.startTime}</Labelled><Labelled label="End Time">{iv.endTime}</Labelled></div>
          <div className={TWO}><Labelled label="Interview Type">{iv.type}</Labelled><Labelled label={iv.type === "Online" ? "Interview URL" : "Interview Location"}>{iv.location}</Labelled></div>
          <Labelled label="Interview Description">{iv.description ?? "N/A"}</Labelled>
        </div>
        {iv.drawn && (
          <section aria-label="Attendance Ratio" className="grid content-start justify-items-center gap-2 rounded-md border border-border p-3">
            <h3 className="text-[13px] font-semibold" style={{ color: TEXT }}>Attendance Ratio</h3>
            <Doughnut a={6} b={4} labels={["Reporter", "Offender"]} />
            <div className="grid gap-1 text-[11px]" style={{ color: TEXT }}><span>60% · 6 Reporter</span><span>40% · 4 Offender</span><span>2 Both were absent</span></div>
          </section>
        )}
      </div>
    </Shell>
  );
}

function EvidenceView({ caseId, index, setDialog }: { caseId: string; index: number; setDialog: SetDialog }) {
  const name = EVIDENCES[index] ?? EVIDENCES[0]; const video = name.endsWith(".mp4"); const Icon = video ? FileVideo : FileImage;
  const label = name.replace(/^image/, "Image");
  return (
    <Shell title={`Evidence - ${label}`} onClose={() => setDialog(null)}>
      <div className="grid justify-items-center gap-3 rounded-md border border-dashed border-border p-10 text-center" style={{ color: TEXT }}>
        <Icon className="size-12" aria-hidden="true" /><p className="text-[12px]">{name}</p>
        <p className="text-[10px]">The evidence file itself is not included in this prototype.</p>
      </div>
      {index < EVIDENCES.length - 1 && <div className="flex justify-end"><Button type="button" size="sm" {...purpleBtn} onClick={() => setDialog({ kind: "evidence", caseId, index: index + 1 })}>Next Evidence</Button></div>}
    </Shell>
  );
}

function RadioRow({ name, value, onChange, options, label }: { name: string; value: string; onChange: (v: string) => void; options: string[]; label: string }) {
  return (
    <fieldset className="grid gap-1.5"><legend className="mb-1 text-[12px]" style={{ color: TEXT }}>{label}</legend>
      <div className="flex flex-wrap gap-4">{options.map(o => (
        <label key={o} className="inline-flex items-center gap-1.5 text-[12px]" style={{ color: TEXT }}><input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="accent-[#440F7C]" />{o}</label>
      ))}</div>
    </fieldset>
  );
}

function TakeAction({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  const c = findCase(caseId);
  const [d, setD] = useState<{ guilty: string; penalty: string; other: string; otherGrievance: string; otherPenalty: string; rec: string; title: string }>({ guilty: "", penalty: "", other: "", otherGrievance: "", otherPenalty: "", rec: "", title: "" });
  const [step, setStep] = useState<"form" | "preview" | "done">("form"); const [errors, setErrors] = useState<Record<string, string>>({});
  const close = () => setDialog(null);
  if (!c) return null;
  const decision = (): Decision => ({ guilty: d.guilty as "Yes" | "No", penalty: d.guilty === "Yes" ? d.penalty : undefined, otherOffence: d.guilty === "No" ? (d.other as "Yes" | "No") : undefined,
    otherGrievance: d.guilty === "No" && d.other === "Yes" ? d.otherGrievance : undefined, otherPenalty: d.guilty === "No" && d.other === "Yes" ? d.otherPenalty : undefined, recommendation: (d.rec || undefined) as Decision["recommendation"], title: d.title.trim() || undefined });
  const validate = () => {
    const e: Record<string, string> = {};
    if (!d.guilty) e.guilty = "Choose whether the offender is guilty.";
    if (d.guilty === "Yes" && !d.penalty) e.penalty = "Select a disciplinary penalty.";
    if (d.guilty === "No" && !d.other) e.other = "Choose whether the offender is guilty of another offence.";
    if (d.guilty === "No" && d.other === "Yes") { if (!d.otherGrievance) e.otherGrievance = "Select a grievance type."; if (!d.otherPenalty) e.otherPenalty = "Select a disciplinary penalty."; }
    setErrors(e); return Object.keys(e).length === 0;
  };
  if (step === "done") return (
    <Shell title="Recommendations Complete" wide={false} onClose={close}>
      <div className="grid justify-items-center gap-3 py-4 text-center">
        <CircleCheckBig className="size-12 text-[var(--s-success)]" aria-hidden="true" /><p className="text-[15px] font-semibold" style={{ color: TEXT }} role="status">Recommendations Complete</p>
        <InertButton hint="No destination in the design" className="h-8 text-xs text-white" style={{ background: PURPLE }}>View Recommendation</InertButton>
      </div>
    </Shell>
  );
  if (step === "preview") { const x = decision(); return (
    <Shell title="Recommendations" description="Preview" onClose={close}>
      <div className="grid gap-4">
        <div className={TWO}><Labelled label="Grievance Type">{c.grievanceType}</Labelled><Labelled label="Is The Offender Guilty?">{x.guilty}</Labelled></div>
        {x.guilty === "Yes" && <Labelled label="Disciplinary Penalty">{x.penalty}</Labelled>}
        {x.guilty === "No" && <Labelled label="Guilty Of Another Offence?">{x.otherOffence}</Labelled>}
        {x.otherOffence === "Yes" && <div className={TWO}><Labelled label="Grievance Type">{x.otherGrievance}</Labelled><Labelled label="Disciplinary Penalty">{x.otherPenalty}</Labelled></div>}
        <Labelled label="Further Recommendations">{x.recommendation ? `${x.recommendation}${x.title ? `: ${x.title}` : ""}` : "None"}</Labelled>
        <div className="flex flex-wrap justify-end gap-2"><Button type="button" size="sm" {...magentaLightBtn} onClick={() => setStep("form")}>Edit Recommendation</Button><Button type="button" size="sm" {...purpleBtn} onClick={() => { dgActions.decide(caseId, x); setStep("done"); }}>Continue</Button></div>
      </div>
    </Shell>
  ); }
  return (
    <Shell title="Recommendations" onClose={close}>
      <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); if (validate()) setStep("preview"); }}>
        <div className={TWO}>
          <Labelled label="Grievance Type">{c.grievanceType}</Labelled>
          <div><RadioRow name="guilty" label="Is The Offender Guilty?" value={d.guilty} options={["Yes", "No"]} onChange={v => setD({ ...d, guilty: v })} />{errors.guilty && <p className="text-[11px] text-[var(--s-error)]" role="alert">{errors.guilty}</p>}</div>
        </div>
        {d.guilty === "Yes" && <Field label="Select Disciplinary Penalty" id="ta-penalty" error={errors.penalty}><SimpleSelect id="ta-penalty" label="Select a Disciplinary Penalty" value={d.penalty} options={DISCIPLINARY_OPTIONS} onChange={v => setD({ ...d, penalty: v })} className="w-full" invalid={!!errors.penalty} /></Field>}
        {d.guilty === "No" && <div><RadioRow name="other" label="Guilty Of Another Offence?" value={d.other} options={["Yes", "No"]} onChange={v => setD({ ...d, other: v })} />{errors.other && <p className="text-[11px] text-[var(--s-error)]" role="alert">{errors.other}</p>}</div>}
        {d.guilty === "No" && d.other === "Yes" && (
          <div className={TWO}>
            <Field label="Select Grievance Type" id="ta-og" error={errors.otherGrievance}><SimpleSelect id="ta-og" label="Select a Grievance Type" value={d.otherGrievance} options={GRIEVANCE_OPTIONS} onChange={v => setD({ ...d, otherGrievance: v })} className="w-full" invalid={!!errors.otherGrievance} /></Field>
            <Field label="Select Disciplinary Penalty" id="ta-op" error={errors.otherPenalty}><SimpleSelect id="ta-op" label="Select a Disciplinary Penalty" value={d.otherPenalty} options={DISCIPLINARY_OPTIONS} onChange={v => setD({ ...d, otherPenalty: v })} className="w-full" invalid={!!errors.otherPenalty} /></Field>
          </div>
        )}
        <RadioRow name="rec" label="Further Recommendations" value={d.rec} options={["Training", "Counselling"]} onChange={v => setD({ ...d, rec: v })} />
        {d.rec && <Field label="Title" id="ta-title"><Input id="ta-title" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} placeholder={`Enter ${d.rec} Title`} className="h-9 text-xs" /></Field>}
        <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Continue</Button></div>
      </form>
    </Shell>
  );
}

// ─── Follow ups and findings ──────────────────────────────────────────────────
function CreateFollowUp({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  const [d, setD] = useState({ question: "", description: "", employee: "" }); const [step, setStep] = useState<"form" | "preview" | "done">("form"); const [errors, setErrors] = useState<Record<string, string>>({});
  const close = () => setDialog(null);
  if (step === "done") { const last = findCase(caseId)?.followUps.slice(-1)[0]; return <Created title="Follow Up Created" onClose={close} view={last ? ["View", () => setDialog({ kind: "follow-up-view", caseId, followUpId: last.id })] : null} all={["View All Follow Ups", () => setDialog({ kind: "follow-ups", caseId })]} />; }
  if (step === "preview") return (
    <Shell title="Follow Up Preview" onClose={close}>
      <div className="grid gap-4"><Labelled label="Follow Up Question">{d.question}</Labelled><Labelled label="Follow Up Description">{d.description || "N/A"}</Labelled><Labelled label="Selected Employee">{d.employee}</Labelled>
        <div className="flex flex-wrap justify-end gap-2"><Button type="button" size="sm" {...magentaLightBtn} onClick={() => setStep("form")}>Edit Follow Up</Button><Button type="button" size="sm" {...purpleBtn} onClick={() => { dgActions.addFollowUp(caseId, { question: d.question.trim(), description: d.description.trim(), employee: d.employee }); setStep("done"); }}>Follow Up</Button></div>
      </div>
    </Shell>
  );
  return (
    <Shell title="Follow Up" onClose={close}>
      <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); const er: Record<string, string> = {}; if (!d.question.trim()) er.question = "Enter the follow up question."; if (!d.employee) er.employee = "Select an employee."; setErrors(er); if (!Object.keys(er).length) setStep("preview"); }}>
        <Field label="Follow Up Question" id="fu-q" error={errors.question}><Input id="fu-q" value={d.question} onChange={e => setD({ ...d, question: e.target.value })} placeholder="Why did you assault your colleague of the 15th of 2023?" className="h-9 text-xs" aria-invalid={!!errors.question} /></Field>
        <Field label="Follow Up Description" id="fu-d"><Textarea id="fu-d" value={d.description} onChange={e => setD({ ...d, description: e.target.value })} placeholder={SAMPLE.accusation} className="min-h-20 text-xs" /></Field>
        <Field label="Select Employee" id="fu-e" error={errors.employee}><SimpleSelect id="fu-e" label="Select Employee" value={d.employee} options={QUERY_EMPLOYEES} onChange={v => setD({ ...d, employee: v })} className="w-full" invalid={!!errors.employee} /></Field>
        <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Follow Up</Button></div>
      </form>
    </Shell>
  );
}

function FollowUpBody({ question, drawn, description, employee, findings }: { question: string; drawn?: boolean; description?: string; employee?: string; findings: string[] }) {
  return (
    <div className="grid gap-3">
      {drawn ? <>
        <Labelled label="Offender Response">{SAMPLE.lorem}</Labelled>
        <div className={TWO}><Labelled label="Submitted on">21/06/2023</Labelled><Labelled label="Time">3:50 pm</Labelled></div>
      </> : <>
        {description && <Labelled label="Follow Up Description">{description}</Labelled>}
        {employee && <Labelled label="Selected Employee">{employee}</Labelled>}
        <Labelled label="Response">No response has been submitted.</Labelled>
      </>}
      <Labelled label="Findings">{findings.length ? <ul className="grid gap-1">{findings.map((f, i) => <li key={i}>{f}</li>)}</ul> : "No findings yet"}</Labelled>
      <span className="sr-only">{question}</span>
    </div>
  );
}
const drawnFindings = [SAMPLE.findings, SAMPLE.typesetting];

function FollowUps({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  useDg(); const c = findCase(caseId); const [open, setOpen] = useState<string | null>(null);
  if (!c) return null;
  const items = [...(c.sample ? FOLLOW_UP_QUESTIONS.map((q, i) => ({ id: `q${i}`, question: q, drawn: true as boolean, description: undefined as string | undefined, employee: undefined as string | undefined })) : []),
    ...c.followUps.filter(f => !f.drawn).map(f => ({ id: f.id, question: f.question, drawn: false, description: f.description, employee: f.employee }))];
  return (
    <Shell title="Follow Ups" onClose={() => setDialog(null)} actions={<Button type="button" size="sm" {...purpleBtn} onClick={() => setDialog({ kind: "follow-up", caseId })}>Follow Up</Button>}>
      <div className="grid gap-2">
        {items.length === 0 && <Note>No follow ups yet.</Note>}
        {items.map(it => (
          <div key={it.id} className="rounded-md border border-border">
            <button type="button" aria-expanded={open === it.id} onClick={() => setOpen(open === it.id ? null : it.id)} className="flex w-full items-center justify-between gap-2 p-3 text-left text-[12px] font-medium" style={{ color: TEXT }}>
              {it.question}<ChevronDown className={`size-4 flex-shrink-0 transition-transform ${open === it.id ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {open === it.id && <div className="border-t border-border p-3"><FollowUpBody question={it.question} drawn={it.drawn} description={it.description} employee={it.employee} findings={it.drawn ? [...drawnFindings, ...c.findings] : c.findings} /></div>}
          </div>
        ))}
      </div>
    </Shell>
  );
}

function FollowUpView({ caseId, followUpId, setDialog }: { caseId: string; followUpId: string; setDialog: SetDialog }) {
  useDg(); const c = findCase(caseId); if (!c) return null;
  const f = c.followUps.find(x => x.id === followUpId);
  const question = f?.question ?? FOLLOW_UP_QUESTIONS[0]; const drawn = !f || !!f.drawn;
  return (
    <Shell title={f ? `${f.title} · ${f.by}` : "Follow Up"} description={question} onClose={() => setDialog(null)} actions={<Button type="button" size="sm" {...purpleBtn} onClick={() => setDialog({ kind: "add-findings", caseId })}>Add Findings</Button>}>
      <h3 className="text-[13px] font-semibold" style={{ color: TEXT }}>{question}</h3>
      <FollowUpBody question={question} drawn={drawn} description={f?.description} employee={f?.employee} findings={drawn ? [...drawnFindings, ...c.findings] : c.findings} />
    </Shell>
  );
}

function Findings({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  useDg(); const c = findCase(caseId); if (!c) return null;
  const list = [...(c.sample ? drawnFindings : []), ...c.findings];
  return (
    <Shell title="Findings" onClose={() => setDialog(null)} actions={<Button type="button" size="sm" {...purpleBtn} onClick={() => setDialog({ kind: "add-findings", caseId })}>Add Findings</Button>}>
      {list.length ? <ul className="grid gap-2">{list.map((f, i) => <li key={i} className="rounded-md border border-border p-3 text-[12px]" style={{ color: TEXT }}>{f}</li>)}</ul> : <Note>No findings yet.</Note>}
      {c.sample && <p className="text-[10px]" style={{ color: TEXT }}>Total findings drawn for this case: {DRAWN_FINDINGS_TOTAL}; two are shown in the design.</p>}
    </Shell>
  );
}

function AddFindings({ caseId, setDialog }: { caseId: string; setDialog: SetDialog }) {
  const [text, setText] = useState(""); const [error, setError] = useState(""); const [done, setDone] = useState(false);
  if (done) return <Created title="Findings Added" onClose={() => setDialog(null)} view={["Close", () => setDialog(null)]} />;
  return (
    <Shell title="Add Findings" onClose={() => setDialog(null)}>
      <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); if (!text.trim()) { setError("Enter the findings."); return; } dgActions.addFinding(caseId, text.trim()); setDone(true); }}>
        <Field label="Enter Findings" id="fi-text" error={error}><Textarea id="fi-text" value={text} onChange={e => { setText(e.target.value); setError(""); }} placeholder={`${SAMPLE.findings}.`} className="min-h-24 text-xs" aria-invalid={!!error} /></Field>
        <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Save</Button></div>
      </form>
    </Shell>
  );
}

// ─── Queries ──────────────────────────────────────────────────────────────────
export const QUERY_GRIEVANCES = ["Late Coming", "Absenteeism", "Stealing", "Gossiping", "Impersonation", "Bullying", "Harassments", "Fighting"];
function IssueQuery({ setDialog, go }: { setDialog: SetDialog; go: Go }) {
  const [d, setD] = useState({ title: "", description: "", employee: "", grievances: [] as string[], deadline: "", time: "" });
  const [step, setStep] = useState<"form" | "preview" | "done">("form"); const [errors, setErrors] = useState<Record<string, string>>({}); const [newId, setNewId] = useState("");
  const close = () => setDialog(null);
  const fmtTime = (t: string) => { if (!/^\d{2}:\d{2}$/.test(t)) return t; const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
  if (step === "done") return <Created title="Query Issued" onClose={close} view={["View", () => setDialog({ kind: "query", id: newId })]} all={["View All Queries", () => { close(); go({ page: "queries" }); }]} />;
  if (step === "preview") return (
    <Shell title="Issue Query" description="Preview" onClose={close}>
      <div className="grid gap-4">
        <Labelled label="Query Title">{d.title}</Labelled><Labelled label="Query Description">{d.description || "N/A"}</Labelled><Labelled label="Selected Employee">{d.employee}</Labelled>
        <Labelled label="Selected Grievance Types">{d.grievances.join(" | ")}</Labelled>
        <div className={TWO}><Labelled label="Response Deadline Date">{isoToDrawn(d.deadline)}</Labelled><Labelled label="Time">{fmtTime(d.time)}</Labelled></div>
        <div className="flex flex-wrap justify-end gap-2"><Button type="button" size="sm" {...magentaLightBtn} onClick={() => setStep("form")}>Edit Query</Button>
          <Button type="button" size="sm" {...purpleBtn} onClick={() => { setNewId(dgActions.issueQuery({ offender: d.employee, title: d.title.trim(), description: d.description.trim(), grievanceTypes: d.grievances, deadline: isoToDrawn(d.deadline), time: fmtTime(d.time) })); setStep("done"); }}>Issue Query</Button></div>
      </div>
    </Shell>
  );
  return (
    <Shell title="Issue Query" onClose={close}>
      <form className="grid gap-4" noValidate onSubmit={e => {
        e.preventDefault(); const er: Record<string, string> = {};
        if (!d.title.trim()) er.title = "Enter the query title."; if (!d.employee) er.employee = "Select an employee."; if (!d.grievances.length) er.grievances = "Select at least one grievance type."; if (!d.deadline) er.deadline = "Select the response deadline date."; if (!d.time) er.time = "Select the time.";
        setErrors(er); if (!Object.keys(er).length) setStep("preview");
      }}>
        <Field label="Query Title" id="iq-title" error={errors.title}><Input id="iq-title" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} placeholder="Bullying" className="h-9 text-xs" aria-invalid={!!errors.title} /></Field>
        <Field label="Query Description" id="iq-desc"><Textarea id="iq-desc" value={d.description} onChange={e => setD({ ...d, description: e.target.value })} placeholder={SAMPLE.accusation} className="min-h-20 text-xs" /></Field>
        <Field label="Select Employee" id="iq-emp" error={errors.employee}><SimpleSelect id="iq-emp" label="Select Employee" value={d.employee} options={QUERY_EMPLOYEES} onChange={v => setD({ ...d, employee: v })} className="w-full" invalid={!!errors.employee} /></Field>
        <Field label="Select Grievance Type" id="iq-gt" error={errors.grievances}><Chips label="Select a Grievance Type" options={QUERY_GRIEVANCES} value={d.grievances} onChange={v => setD({ ...d, grievances: v })} /></Field>
        <div className={TWO}>
          <Field label="Response Deadline Date" id="iq-date" error={errors.deadline}><Input id="iq-date" type="date" value={d.deadline} onChange={e => setD({ ...d, deadline: e.target.value })} className="h-9 text-xs" /></Field>
          <Field label="Time" id="iq-time" error={errors.time}><Input id="iq-time" type="time" value={d.time} onChange={e => setD({ ...d, time: e.target.value })} className="h-9 text-xs" /></Field>
        </div>
        <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Issue Query</Button></div>
      </form>
    </Shell>
  );
}

function QueryView({ id, setDialog, go }: { id: string; setDialog: SetDialog; go: Go }) {
  const s = useDg(); const q = s.queries.find(x => x.id === id); const close = () => setDialog(null);
  if (!q) return <Shell title="View Query" wide={false} onClose={close}><Note>This query is no longer in the list.</Note></Shell>;
  const responded = q.status === "Responded" || q.status === "Dismissed" || q.status === "Escalated" || q.status === "Resolved";
  const linked = q.caseNumber ? s.cases.find(c => c.number === q.caseNumber) : undefined;
  const saveHint = "Save Query To Employee has no destination in the design";
  const actions = q.status === "Acknowledged" ? <>
    <Button type="button" size="sm" {...magentaLightBtn} onClick={() => setDialog({ kind: "query-confirm", id, action: "create-case" })}>Create Case From Query</Button>
    <Button type="button" size="sm" {...purpleBtn} onClick={() => setDialog({ kind: "query-confirm", id, action: "resolve" })}>Resolve</Button>
  </> : q.status === "Responded" ? <>
    <InertButton hint={saveHint} className="h-8 text-xs" style={{ background: PURPLE_LIGHT, color: PURPLE }}>Save Query To Employee</InertButton>
    <Button type="button" size="sm" {...magentaLightBtn} onClick={() => setDialog({ kind: "query-confirm", id, action: "create-case" })}>Create Case From Query</Button>
    <Button type="button" size="sm" {...magentaBtn} onClick={() => setDialog({ kind: "query-confirm", id, action: "dismiss" })}>Dismiss Query</Button>
  </> : q.status === "Escalated" ? <>
    <InertButton hint={saveHint} className="h-8 text-xs" style={{ background: PURPLE_LIGHT, color: PURPLE }}>Save Query To Employee</InertButton>
    {linked ? <Button type="button" size="sm" {...purpleBtn} onClick={() => { close(); go({ page: "case", caseId: linked.id }); }}>View Case</Button> : <InertButton hint="No case is linked to this query" className="h-8 text-xs text-white" style={{ background: PURPLE }}>View Case</InertButton>}
  </> : null;
  return (
    <Shell title="View Query" status={q.status} onClose={close} actions={actions}>
      <div className="grid gap-4">
        <div className={TWO}><Labelled label="Employee Name">{q.offender}</Labelled>{responded ? <Labelled label="Response">{SAMPLE.lorem}</Labelled> : <Labelled label="Response">No Response</Labelled>}</div>
        <Labelled label="Query Title">{q.title}</Labelled>
        <Labelled label="Query Description">{q.description || SAMPLE.accusation}</Labelled>
        <Labelled label="Selected Grievance Types">{(q.grievanceTypes ?? [q.grievanceType]).join(" | ")}</Labelled>
        <div className={TWO}><Labelled label="Response Deadline Date">{q.deadline ?? "26/02/2023"}</Labelled><Labelled label="Time">{q.time ?? "5:30 pm"}</Labelled></div>
        {responded && <div className={TWO}><Labelled label="Submitted on">21/02/2023</Labelled><Labelled label="Time">3:50 pm</Labelled></div>}
        {q.caseNumber && <Labelled label="Case Number">{q.caseNumber}</Labelled>}
      </div>
    </Shell>
  );
}

function QueryConfirm({ id, action, setDialog }: { id: string; action: "create-case" | "dismiss" | "resolve"; setDialog: SetDialog }) {
  const back = () => setDialog({ kind: "query", id });
  if (action === "create-case") return <ConfirmFlow title="Create Case From Query" yes="Yes, Create Case" activeTitle="Creating Case From Query" active="Creating Case From Query" done="Created Case From Query" onConfirm={() => undefined} onClose={back} onDone={() => { dgActions.caseFromQuery(id); back(); }} />;
  if (action === "dismiss") return <ConfirmFlow title="Dismiss Query" yes="Yes, Dismiss Query" activeTitle="Dismissing Query" active="Dismissing Query" done="Dismissed Query" onConfirm={() => undefined} onClose={back} onDone={() => { dgActions.setQuery(id, { status: "Dismissed" }); back(); }} />;
  return <ConfirmFlow title="Resolve Query" yes="Yes, Resolve Query" activeTitle="Resolving Query" active="Resolving Query" done="Resolved Query" onConfirm={() => undefined} onClose={back} onDone={() => { dgActions.setQuery(id, { status: "Resolved" }); back(); }} />;
}

// ─── Dialog switch ────────────────────────────────────────────────────────────
export function DgDialogs({ dialog, setDialog, go }: { dialog: DgDialog; setDialog: SetDialog; go: Go }) {
  if (!dialog) return null;
  const close = () => setDialog(null);
  switch (dialog.kind) {
    case "form": return <EntityForm key={`${dialog.entity}-${dialog.editId ?? "new"}`} entity={dialog.entity} editId={dialog.editId} setDialog={setDialog} go={go} />;
    case "view": return <EntityView entity={dialog.entity} id={dialog.id} setDialog={setDialog} />;
    case "delete": return <DeleteEntity entity={dialog.entity} id={dialog.id} setDialog={setDialog} />;
    case "acceptance": return (
      <Shell title="Policy Acceptance and Rejection List" onClose={close} actions={<SendReminder />}>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full min-w-[560px] text-left text-[11px]" style={{ color: TEXT }} aria-label="Policy acceptance and rejection list">
            <thead><tr className="border-b border-border">{["Employee Name", "Comments", "Status", "Date"].map(h => <th key={h} className="p-2 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{ACCEPTANCE_LIST.map(r => (
              <tr key={r.id} className="border-b border-border last:border-0"><td className="p-2">{r.name}</td><td className="p-2"><TextLink onClick={() => setDialog({ kind: "comment", row: r })} label={`View comment from ${r.name}`}>{r.comment}</TextLink></td><td className="p-2"><Pill value={r.status} /></td><td className="p-2">{r.date}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <Note>Sample list from the design: the same for every policy. Send Reminder sends nothing.</Note>
      </Shell>
    );
    case "comment": return (
      <Shell title="Comment on Bullying Policy" wide={false} onClose={() => setDialog({ kind: "acceptance" })} actions={dialog.row.status === "Pending" ? <SendReminder /> : undefined}>
        {dialog.row.status === "Pending" ? <Comment name={dialog.row.name} status="Pending" title="No Comment" body="" /> : <Comment name={dialog.row.name} status={dialog.row.status} title={dialog.row.comment} />}
      </Shell>
    );
    case "comments": return <Shell title="Employee Comments on Policy" onClose={close}><div className="grid gap-2">{POLICY_COMMENTS.map(c => <Comment key={c.name} name={c.name} status={c.status} title={c.title} />)}</div></Shell>;
    case "incident": return <IncidentView id={dialog.id} setDialog={setDialog} />;
    case "acknowledge": return <ConfirmFlow title="Acknowledge Incident Report" yes="Yes, Acknowledge" activeTitle="Acknowledging Incident Report" active="Acknowledging" done="Acknowledged" onConfirm={() => undefined} onClose={close} onDone={() => { dgActions.setIncident(dialog.id, { status: "Acknowledged" }); setDialog({ kind: "incident", id: dialog.id }); }} />;
    case "escalate-incident": return <ConfirmFlow title="Escalate Incident Report" yes="Yes, Escalate" activeTitle="Escalating Incident Report" active="Escalating Incident Report" done="Escalated Incident Report" onConfirm={() => undefined} onClose={() => setDialog({ kind: "incident", id: dialog.id })} onDone={() => { dgActions.setIncident(dialog.id, { status: "Escalated" }); close(); }} />;
    case "dismiss-incident": return <ConfirmFlow title="Dismiss Incident Report" yes="Yes, Dismiss" activeTitle="Dismissing Incident Report" active="Dismissing Incident Report" done="Dismissed Incident Report" onConfirm={() => undefined} onClose={() => setDialog({ kind: "incident", id: dialog.id })} onDone={() => { dgActions.setIncident(dialog.id, { status: "Dismissed" }); close(); }} />;
    case "create-case": return <CreateCase setDialog={setDialog} go={go} />;
    case "assign": return <AssignCase caseId={dialog.caseId} setDialog={setDialog} />;
    case "push": { const c = findCase(dialog.caseId); return <ConfirmFlow title="Push Case To Employee Record" detail={`Case Number - ${c?.number ?? dialog.caseId}`} yes="Yes, Push Case" activeTitle="Push Case To Employee Record" active="Pushing Case To Employee Record" done="Pushed Case To Employee Record" onConfirm={() => undefined} onClose={close} onDone={() => { dgActions.push(dialog.caseId); close(); }} />; }
    case "investigation": return <Investigation caseId={dialog.caseId} setDialog={setDialog} />;
    case "request-evidence": return <RequestEvidence caseId={dialog.caseId} setDialog={setDialog} />;
    case "create-interview": return <CreateInterview caseId={dialog.caseId} setDialog={setDialog} />;
    case "interview": return <InterviewView caseId={dialog.caseId} interviewId={dialog.interviewId} setDialog={setDialog} />;
    case "evidence": return <EvidenceView caseId={dialog.caseId} index={dialog.index} setDialog={setDialog} />;
    case "take-action": return <TakeAction caseId={dialog.caseId} setDialog={setDialog} />;
    case "follow-up": return <CreateFollowUp caseId={dialog.caseId} setDialog={setDialog} />;
    case "follow-ups": return <FollowUps caseId={dialog.caseId} setDialog={setDialog} />;
    case "follow-up-view": return <FollowUpView caseId={dialog.caseId} followUpId={dialog.followUpId} setDialog={setDialog} />;
    case "findings": return <Findings caseId={dialog.caseId} setDialog={setDialog} />;
    case "add-findings": return <AddFindings caseId={dialog.caseId} setDialog={setDialog} />;
    case "issue-query": return <IssueQuery setDialog={setDialog} go={go} />;
    case "query": return <QueryView id={dialog.id} setDialog={setDialog} go={go} />;
    case "query-confirm": return <QueryConfirm id={dialog.id} action={dialog.action} setDialog={setDialog} />;
  }
}
export type { Query };
