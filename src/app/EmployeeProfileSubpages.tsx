// Goals, Assessment and Documents: pages inside the employee profile flow, reproduced from the NotchHR Test
// screens (Employee › All Employees › {employee} › Goals / Assessment / Documents). They stay within the profile
// and are not connected to other modules yet.
//
// Only what the Test screens show is reproduced. The option lists behind the dropdowns (assessment cycles,
// perspectives, tags, document types, categories, countries) are not visible in the Test screens, so those lists
// are empty and say so, rather than holding invented values. Values the screens do show are offered
// (Goal Type "Assessment", Assessment Goal Type "OKR", Unit "Percentage", Direction "Higher is Better",
// goal status "In Progress", "12 Months", "Last 10 Assessments", Document For "Employee Document").
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, FileText, Paperclip, Plus, Search, Target, Upload, X } from "lucide-react";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import { Button } from "./components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Switch } from "./components/ui/switch";
import { Textarea } from "./components/ui/textarea";
import { toast } from "./lib/toast";
import { C, type ViewMode } from "./tokens";

export type ProfileSubpage = "goals" | "assessment" | "assess" | "documents" | "add-document";
type AssessmentTab = "feedback" | "assessment" | "trends";

const TEXT = { color: C.tertiary400 };
const possessive = (name: string) => `${name}${name.endsWith("s") ? "'" : "'s"}`;

// ─── Shared pieces ────────────────────────────────────────────────────────────────────────────

function Frame({ crumbs, onBack, viewMode, navigationControl, horizontalNavigation, children }: {
  crumbs: Array<{ label: string; onClick?: () => void }>;
  onBack: () => void;
  viewMode: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
  children: ReactNode;
}) {
  const isMobile = viewMode === "mobile";
  const shown = isMobile ? crumbs.slice(-1) : crumbs;
  return (
    <div className="flex h-full min-h-0 flex-col font-['Poppins']" style={{ background: C.bg, color: C.tertiary400 }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex min-w-0 flex-wrap items-center gap-1.5" aria-label="Breadcrumb">
            <Button type="button" variant="ghost" size="sm" onClick={onBack}><ArrowLeft /> Back</Button>
            {shown.map((crumb, index) => (
              <span key={crumb.label + index} className="flex min-w-0 items-center gap-1.5">
                <ChevronRight size={9} style={{ color: C.tertiary200 }} />
                {crumb.onClick && index < shown.length - 1
                  ? <button type="button" onClick={crumb.onClick} className="text-[10px] font-medium" style={TEXT}>{crumb.label}</button>
                  : <span className={index === shown.length - 1 ? "truncate text-[12px] font-bold" : "text-[10px] font-medium"} style={TEXT} aria-current={index === shown.length - 1 ? "page" : undefined}>{crumb.label}</span>}
              </span>
            ))}
          </nav>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <main className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="mx-auto max-w-[1440px]">{children}</div>
      </main>
    </div>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-border bg-white p-4 ${className}`}>{children}</section>;
}

/** A dropdown. With no options it says that none are set up, instead of offering invented values. */
function Picker({ id, label, required, value, onChange, options, placeholder, emptyText = "No options are set up yet.", error, className = "", disabled }: {
  id: string; label?: string; required?: boolean; value: string; onChange: (value: string) => void; options: string[];
  placeholder: string; emptyText?: string; error?: string; className?: string; disabled?: boolean;
}) {
  return (
    <div className={`grid min-w-0 content-start gap-1.5 ${className}`}>
      {label && <Label htmlFor={id} className="text-[10px] font-semibold">{label}{required && <span className="text-destructive"> *</span>}</Label>}
      <Select value={value || undefined} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} aria-label={label ?? placeholder} aria-invalid={Boolean(error)} className={`h-9 w-full bg-white text-[11px] ${error ? "border-destructive" : ""}`}><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent className="font-['Poppins']">
          {options.length ? options.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)
            : <div className="px-2 py-1.5 text-[11px] text-muted-foreground">{emptyText}</div>}
        </SelectContent>
      </Select>
      {error && <p className="text-[10px] text-destructive" role="alert">{error}</p>}
    </div>
  );
}

function TextField({ id, label, required, error, hint, children }: { id: string; label: string; required?: boolean; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <Label htmlFor={id} className="text-[10px] font-semibold">{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
      {error ? <p className="text-[10px] text-destructive" role="alert">{error}</p> : hint}
    </div>
  );
}

const ROWS = ["10", "25", "50", "100"];

function EmptyTable({ columns, label }: { columns: string[]; label: string }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[720px] text-left" aria-label={label}>
        <thead><tr style={{ background: C.tertiary50 }}>{columns.map(column => <th key={column} scope="col" className="px-3 py-2.5 text-[10px] font-semibold" style={TEXT}>{column}</th>)}</tr></thead>
        <tbody><tr><td colSpan={columns.length} className="px-3 py-8 text-center text-[11px]" style={TEXT}>No records found.</td></tr></tbody>
      </table>
    </div>
  );
}

function Pager({ records }: { records: number }) {
  return (
    <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
      <span className="text-[10px]" style={TEXT}>{records} records</span>
      <div className="flex items-center gap-1">
        <Button type="button" variant="ghost" size="icon" className="size-7" disabled aria-label="Previous page"><ChevronLeft /></Button>
        <Button type="button" variant="soft" size="icon" className="size-7" aria-current="page" aria-label="Page 1">1</Button>
        <Button type="button" variant="ghost" size="icon" className="size-7" disabled aria-label="Next page"><ChevronRight /></Button>
      </div>
    </div>
  );
}

const notConnected = (action: string) => toast.info(`${action} is not connected yet.`);

// ─── Goals ────────────────────────────────────────────────────────────────────────────────────

type Kpi = { name: string; unit: string; direction: string; target: string; weight: string };

function AddKpiDialog({ open, onOpenChange, onAdd }: { open: boolean; onOpenChange: (open: boolean) => void; onAdd: (kpi: Kpi) => void }) {
  const blank: Kpi = { name: "", unit: "Percentage", direction: "Higher is Better", target: "0", weight: "" };
  const [kpi, setKpi] = useState<Kpi>(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof Kpi, string>>>({});
  const set = (key: keyof Kpi, value: string) => { setKpi(current => ({ ...current, [key]: value })); setErrors(current => ({ ...current, [key]: undefined })); };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!kpi.name.trim()) next.name = "KPI Name is required.";
    if (!kpi.target.trim() || Number.isNaN(Number(kpi.target))) next.target = "Enter a target.";
    const weight = Number(kpi.weight.replace("%", ""));
    if (!kpi.weight.trim() || Number.isNaN(weight) || weight <= 0 || weight > 100) next.weight = "Enter a weight between 1 and 100.";
    setErrors(next);
    if (Object.keys(next).length) return;
    onAdd({ ...kpi, weight: String(weight) });
    setKpi(blank);
  };
  return (
    <Dialog open={open} onOpenChange={value => { onOpenChange(value); if (!value) { setKpi(blank); setErrors({}); } }}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader><DialogTitle className="text-base">Add KPI</DialogTitle><DialogDescription className="sr-only">Add a KPI to this goal.</DialogDescription></DialogHeader>
        <form className="grid gap-3" onSubmit={submit} noValidate>
          <TextField id="kpi-name" label="KPI Name" required error={errors.name} hint={<p className="text-[10px]" style={TEXT}>{kpi.name.length}/500 characters</p>}>
            <Textarea id="kpi-name" maxLength={500} value={kpi.name} onChange={event => set("name", event.target.value)} aria-invalid={Boolean(errors.name)} />
          </TextField>
          <div className="grid gap-3 sm:grid-cols-2">
            <Picker id="kpi-unit" label="Unit" required value={kpi.unit} onChange={value => set("unit", value)} options={["Percentage"]} placeholder="Select unit" />
            <Picker id="kpi-direction" label="Direction" required value={kpi.direction} onChange={value => set("direction", value)} options={["Higher is Better"]} placeholder="Select direction" />
          </div>
          <TextField id="kpi-target" label="Target" required error={errors.target}><Input id="kpi-target" inputMode="decimal" value={kpi.target} onChange={event => set("target", event.target.value)} /></TextField>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField id="kpi-weight" label="Weight (%)" required error={errors.weight} hint={<p className="text-[10px]" style={TEXT}>Enter percentage (e.g., 20 = 20%)</p>}>
              <Input id="kpi-weight" inputMode="decimal" placeholder="0%" value={kpi.weight} onChange={event => set("weight", event.target.value)} />
            </TextField>
            <TextField id="kpi-cap" label="Performance Cap (%)" hint={<p className="text-[10px] text-destructive">Over performance is disabled. Cap is fixed at 100%</p>}>
              <Input id="kpi-cap" value="100%" disabled readOnly />
            </TextField>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Add KPI</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CreateGoalDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const blank = { goalType: "Assessment", goalName: "", objective: "", cycle: "", assessmentGoalType: "OKR", weight: "0.00", perspective: "", dueDate: "" };
  const [goal, setGoal] = useState(blank);
  const [files, setFiles] = useState<File[]>([]);
  const [kpis, setKpis] = useState<Kpi[]>([]);
  const [addingKpi, setAddingKpi] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (key: keyof typeof blank, value: string) => { setGoal(current => ({ ...current, [key]: value })); setErrors(current => ({ ...current, [key]: "" })); };
  const words = goal.goalName.trim() ? goal.goalName.trim().split(/\s+/).length : 0;
  const reset = () => { setGoal(blank); setFiles([]); setKpis([]); setErrors({}); };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!goal.goalType) next.goalType = "Goal Type is required.";
    if (!goal.goalName.trim()) next.goalName = "Goal Name is required.";
    else if (words > 100) next.goalName = "Goal Name can have at most 100 words.";
    if (!goal.objective.trim()) next.objective = "Goal Objective is required.";
    if (!goal.assessmentGoalType) next.assessmentGoalType = "Assessment Goal Type is required.";
    if (!goal.weight.trim() || Number.isNaN(Number(goal.weight))) next.weight = "Weight is required.";
    if (!goal.perspective) next.perspective = "Perspective is required.";
    if (!goal.dueDate) next.dueDate = "Due Date is required.";
    setErrors(next);
    // Perspective options are not set up (not shown in the Test screens), so a goal cannot be created yet.
    if (Object.keys(next).length) return;
  };
  return (
    <>
      <Dialog open={open} onOpenChange={value => { onOpenChange(value); if (!value) reset(); }}>
        <DialogContent className="max-h-[92vh] overflow-y-auto font-['Poppins'] sm:max-w-3xl">
          <DialogHeader><DialogTitle className="text-base">Create Goal</DialogTitle><DialogDescription className="sr-only">Create a goal for this employee.</DialogDescription></DialogHeader>
          <form className="grid gap-4" onSubmit={submit} noValidate>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid content-start gap-3">
                <Picker id="goal-type" label="Goal Type" required value={goal.goalType} onChange={value => set("goalType", value)} options={["Assessment"]} placeholder="Select goal type" error={errors.goalType} />
                <TextField id="goal-name" label="Goal Name" required error={errors.goalName} hint={<p className="text-[10px] text-destructive">Max: 100 words</p>}>
                  <Textarea id="goal-name" value={goal.goalName} onChange={event => set("goalName", event.target.value)} aria-invalid={Boolean(errors.goalName)} />
                </TextField>
                <TextField id="goal-objective" label="Goal Objective" required error={errors.objective}>
                  <Textarea id="goal-objective" value={goal.objective} onChange={event => set("objective", event.target.value)} aria-invalid={Boolean(errors.objective)} />
                </TextField>
                <div className="grid gap-1.5">
                  <label className="flex items-center gap-3 text-[11px] font-semibold" style={TEXT}><Switch checked={false} disabled aria-label="Over Performance Enabled?" /> Over Performance Enabled?</label>
                  <p className="text-[10px]" style={TEXT}>Goal Score/KPI Score can exceed 100%</p>
                  <p className="text-[10px] text-destructive">Note: You cannot edit the over performance settings as it is disabled by the administrator.</p>
                  <Input value="100%" disabled readOnly aria-label="Over performance cap" className="w-40" />
                </div>
              </div>
              <div className="grid content-start gap-3">
                <Picker id="goal-cycle" label="Assessment Cycle" value={goal.cycle} onChange={value => set("cycle", value)} options={[]} placeholder="Select Cycle" emptyText="No assessment cycles are set up yet." />
                <Picker id="goal-assessment-type" label="Assessment Goal Type" required value={goal.assessmentGoalType} onChange={value => set("assessmentGoalType", value)} options={["OKR"]} placeholder="Select type" error={errors.assessmentGoalType} />
                <TextField id="goal-weight" label="Weight" required error={errors.weight}><Input id="goal-weight" inputMode="decimal" value={goal.weight} onChange={event => set("weight", event.target.value)} /></TextField>
                <Picker id="goal-perspective" label="Perspective" required value={goal.perspective} onChange={value => set("perspective", value)} options={[]} placeholder="Select perspective" emptyText="No perspectives are set up yet." error={errors.perspective} />
                <TextField id="goal-due" label="Due Date" required error={errors.dueDate}><Input id="goal-due" type="date" value={goal.dueDate} onChange={event => set("dueDate", event.target.value)} /></TextField>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[11px] font-semibold" style={TEXT}>Attach File(s)</span>
                  <Button type="button" size="sm" onClick={() => fileRef.current?.click()}><Paperclip /> Select File</Button>
                  <input ref={fileRef} type="file" multiple className="sr-only" aria-label="Attach files" onChange={event => setFiles([...(event.target.files ?? [])])} />
                  {files.length > 0 && <span className="text-[10px]" style={TEXT}>{files.map(file => file.name).join(", ")}</span>}
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border p-4 text-center" style={{ background: C.tertiary50 }}>
              {kpis.length === 0 ? <p className="text-[11px]" style={TEXT}>No KPIs added yet. Click "Add KPI" to get started.</p> : (
                <ul className="grid gap-2 text-left" aria-label="KPIs">
                  {kpis.map((kpi, index) => (
                    <li key={index} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 py-2 text-[11px]" style={TEXT}>
                      <span className="font-semibold">{kpi.name}</span>
                      <span>{kpi.unit} · {kpi.direction} · Target {kpi.target} · Weight {kpi.weight}%</span>
                      <Button type="button" variant="ghost" size="icon" className="size-7" aria-label={`Remove KPI ${kpi.name}`} onClick={() => setKpis(current => current.filter((_, i) => i !== index))}><X /></Button>
                    </li>
                  ))}
                </ul>
              )}
              <Button type="button" size="sm" className="mt-3" onClick={() => setAddingKpi(true)}><Plus /> Add KPI</Button>
            </div>
            {Object.values(errors).some(Boolean) && <p className="text-[10px] text-destructive" role="alert">Complete the highlighted fields.</p>}
            <div><Button type="submit">Create Goal</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <AddKpiDialog open={addingKpi} onOpenChange={setAddingKpi} onAdd={kpi => { setKpis(current => [...current, kpi]); setAddingKpi(false); }} />
    </>
  );
}

function GoalsContent({ firstName, isMobile }: { firstName: string; isMobile: boolean }) {
  const [rows, setRows] = useState("10");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("In Progress");
  const [assessment, setAssessment] = useState("");
  const [tags, setTags] = useState("");
  const [assessmentView, setAssessmentView] = useState("");
  const [tab, setTab] = useState<"my-goals" | "mentions">("my-goals");
  const [creating, setCreating] = useState(false);
  const clear = () => { setSearch(""); setStatus("In Progress"); setAssessment(""); setTags(""); setAssessmentView(""); };
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h1 className="text-[13px] font-bold" style={TEXT}>{possessive(firstName)} Goals</h1>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={() => notConnected("Download Bulk Template")}><Download /> Download Bulk Template</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => notConnected("Upload Goals")}><Upload /> Upload Goals</Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => setCreating(true)}><Plus /> New Goal</Button>
        </div>
      </div>
      <div className={`mt-3 grid gap-2 ${isMobile ? "grid-cols-1" : "grid-cols-[90px_minmax(0,1fr)_repeat(3,minmax(0,160px))_auto]"} items-end`}>
        <Picker id="goals-rows" value={rows} onChange={setRows} options={ROWS} placeholder="10" />
        <div className="relative"><Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2" style={TEXT} /><Input aria-label="Search By Goal Name" placeholder="Search By Goal Name" value={search} onChange={event => setSearch(event.target.value)} className="h-9 pl-8 text-[11px]" /></div>
        <Picker id="goals-status" value={status} onChange={setStatus} options={["In Progress"]} placeholder="Status" />
        <Picker id="goals-assessment" value={assessment} onChange={setAssessment} options={[]} placeholder="Assessment" emptyText="No assessments are set up yet." />
        <Picker id="goals-tags" value={tags} onChange={setTags} options={[]} placeholder="Tags" emptyText="No tags are set up yet." />
        <div className="flex gap-1.5"><Button type="button" variant="soft" size="sm" className="h-9">Filter</Button><Button type="button" variant="outline" size="icon" className="size-9" aria-label="Clear filters" onClick={clear}><X /></Button></div>
      </div>
      <div className="mt-2 flex justify-end"><Picker id="goals-select-assessment" className="w-48" value={assessmentView} onChange={setAssessmentView} options={[]} placeholder="select assessment" emptyText="No assessments are set up yet." /></div>
      <div className="mt-3 flex gap-1 border-b border-border" role="tablist" aria-label="Goals">
        {([["my-goals", "My Goals"], ["mentions", "Mentions"]] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="-mb-px border-b-2 px-3 py-2 text-[11px] font-semibold" style={{ color: tab === id ? C.purple : C.tertiary400, borderColor: tab === id ? C.purple : "transparent" }}>{label}</button>
        ))}
      </div>
      <div className="flex flex-col items-center gap-3 py-10 text-center" role="tabpanel">
        <Target className="size-8" style={TEXT} />
        <p className="text-[12px]" style={TEXT}>No Goal(s) Found</p>
        {tab === "my-goals" && <Button type="button" variant="outline" size="sm" onClick={() => setCreating(true)}>Create Goal</Button>}
      </div>
      <CreateGoalDialog open={creating} onOpenChange={setCreating} />
    </Card>
  );
}

// ─── Assessment ───────────────────────────────────────────────────────────────────────────────

function TrendChart() {
  const ticks = [1, 0.9, 0.8, 0.7, 0.6, 0.5];
  return (
    <figure className="mt-3" aria-label="Performance Trends chart: no assessment scores yet">
      <figcaption className="mb-2 text-center text-[10px] font-semibold" style={TEXT}>Performance Trends</figcaption>
      <svg viewBox="0 0 600 220" className="h-56 w-full" role="img" aria-hidden="true">
        {ticks.map((tick, index) => {
          const y = 10 + index * 40;
          return <g key={tick}><text x="28" y={y + 4} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.7">{tick.toFixed(1)}</text><line x1="36" x2="590" y1={y} y2={y} stroke="var(--c-border-solid)" /></g>;
        })}
      </svg>
      <p className="text-center text-[10px]" style={TEXT}>No assessment scores yet.</p>
    </figure>
  );
}

function AssessmentContent({ firstName, tab, onTab, onAssessNow, employees, isMobile }: {
  firstName: string; tab: AssessmentTab; onTab: (tab: AssessmentTab) => void; onAssessNow: () => void; employees: string[]; isMobile: boolean;
}) {
  const [requesting, setRequesting] = useState(false);
  const [requestCycle, setRequestCycle] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState("");
  const [peerPeriod, setPeerPeriod] = useState("12 Months");
  const [trendRange, setTrendRange] = useState("Last 10 Assessments");
  const [compareWith, setCompareWith] = useState("");
  return (
    <Card>
      <div className={`grid ${isMobile ? "grid-cols-3" : "grid-cols-3"} border-b border-border`} role="tablist" aria-label="Assessment">
        {([["feedback", "Feedback"], ["assessment", "Assessment"], ["trends", "Performance Trends"]] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => onTab(id)} className="-mb-px border-b-2 px-2 py-2.5 text-[11px] font-semibold" style={{ color: tab === id ? C.purple : C.tertiary400, borderColor: tab === id ? C.purple : "transparent" }}>{label}</button>
        ))}
      </div>
      <div role="tabpanel" className="pt-4">
        {tab === "assessment" && (
          <>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" size="sm" onClick={() => setRequesting(true)}>Request {possessive(firstName)} manager to Assess</Button>
              <Button type="button" size="sm" variant="secondary" onClick={onAssessNow}>Assess {firstName} Now!</Button>
            </div>
            <Picker id="assessment-select" className="mt-3 max-w-xl" value={selectedAssessment} onChange={setSelectedAssessment} options={[]} placeholder="Select Assessment" emptyText="No assessments yet." />
          </>
        )}
        {tab === "feedback" && (
          <>
            <Picker id="peer-reviews-from" label="Peer Reviews From" className="max-w-xs" value={peerPeriod} onChange={setPeerPeriod} options={["12 Months"]} placeholder="12 Months" />
            <Pager records={0} />
          </>
        )}
        {tab === "trends" && (
          <div className="rounded-lg border border-border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-[12px] font-semibold" style={TEXT}>Trend Graph</h2>
              <div className="flex flex-wrap items-center gap-2">
                <Picker id="trend-range" className="w-44" value={trendRange} onChange={setTrendRange} options={["Last 10 Assessments"]} placeholder="Last 10 Assessments" />
                <span className="text-[10px]" style={TEXT}>Compare With :</span>
                <Picker id="trend-compare" className="w-48" value={compareWith} onChange={setCompareWith} options={employees} placeholder="Select Employee" />
              </div>
            </div>
            <TrendChart />
          </div>
        )}
      </div>
      <Dialog open={requesting} onOpenChange={value => { setRequesting(value); if (!value) setRequestCycle(""); }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader><DialogTitle className="text-base">I want to open assessment for {firstName}</DialogTitle>
            <DialogDescription className="text-[11px]">Which Assessment Cycle would you want {possessive(firstName)} Manager to use? A request for assessment would be sent to the Manager.</DialogDescription></DialogHeader>
          <Picker id="request-cycle" label="Assessment Cycle" required value={requestCycle} onChange={setRequestCycle} options={[]} placeholder="Select Cycle" emptyText="No assessment cycles are set up yet." />
          <DialogFooter><Button type="button" disabled={!requestCycle}>Request Assessment</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function AssessNowContent() {
  const [cycle, setCycle] = useState("");
  return (
    <Card>
      <Picker id="assess-cycle" label="Assessment Cycle" required className="max-w-xl" value={cycle} onChange={setCycle} options={[]} placeholder="Select Cycle" emptyText="No assessment cycles are set up yet." />
    </Card>
  );
}

// ─── Documents ────────────────────────────────────────────────────────────────────────────────

const DOCUMENT_COLUMNS = ["#", "Name", "Document Type", "For", "Category", "Status", "Date Added", "Last Updated", "Action"];

function DocumentsContent({ onAdd, isMobile }: { onAdd: () => void; isMobile: boolean }) {
  const [rows, setRows] = useState("10");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[13px] font-bold" style={TEXT}>All Documents</h1>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={() => toast.info("There are no documents to download.")}><Download /> Download</Button>
          <Button type="button" size="sm" onClick={onAdd}><Plus /> Add Document</Button>
        </div>
      </div>
      <div className={`mt-4 grid items-end gap-2 ${isMobile ? "grid-cols-1" : "grid-cols-[90px_minmax(0,1fr)_200px_auto]"}`}>
        <Picker id="documents-rows" value={rows} onChange={setRows} options={ROWS} placeholder="10" />
        <div className="relative"><Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2" style={TEXT} /><Input aria-label="Search documents" placeholder="Search" value={search} onChange={event => setSearch(event.target.value)} className="h-9 pl-8 text-[11px]" /></div>
        <Picker id="documents-status" value={status} onChange={setStatus} options={[]} placeholder="By Status" emptyText="No statuses yet." />
        <div className="flex gap-1.5"><Button type="button" variant="soft" size="sm" className="h-9">Filter</Button><Button type="button" variant="outline" size="icon" className="size-9" aria-label="Clear filters" onClick={() => { setSearch(""); setStatus(""); }}><X /></Button></div>
      </div>
      <EmptyTable columns={DOCUMENT_COLUMNS} label="All documents" />
    </Card>
  );
}

function AddDocumentContent({ onCancel, isMobile }: { onCancel: () => void; isMobile: boolean }) {
  const blank = { documentType: "", category: "", subCategory: "", name: "", issuingCountry: "", number: "", issuingLocation: "", fromDate: "", toDate: "", issuedOn: "", comment: "" };
  const [doc, setDoc] = useState(blank);
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (key: keyof typeof blank, value: string) => { setDoc(current => ({ ...current, [key]: value })); setErrors(current => ({ ...current, [key]: "" })); };
  const preview = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!doc.documentType) next.documentType = "Document Type is required.";
    if (!doc.category) next.category = "Category is required.";
    if (!doc.name.trim()) next.name = "Name is required.";
    if (!file) next.attachment = "Attachment is required.";
    if (doc.fromDate && doc.toDate && doc.toDate < doc.fromDate) next.toDate = "To Date cannot be before From Date.";
    setErrors(next);
  };
  const grid = isMobile ? "grid-cols-1" : "grid-cols-2";
  return (
    <Card>
      <h1 className="border-b border-border pb-3 text-[13px] font-bold" style={TEXT}>Add New Document</h1>
      <form className="mt-4 grid gap-3" onSubmit={preview} noValidate>
        <Picker id="doc-type" label="Document Type" required value={doc.documentType} onChange={value => set("documentType", value)} options={[]} placeholder="Select document type" emptyText="No document types are set up yet." error={errors.documentType} />
        <div className={`grid gap-3 ${grid}`}>
          <Picker id="doc-category" label="Category" required value={doc.category} onChange={value => set("category", value)} options={[]} placeholder="Select category" emptyText="No categories are set up yet." error={errors.category} />
          <Picker id="doc-subcategory" label="Sub Category" value={doc.subCategory} onChange={value => set("subCategory", value)} options={[]} placeholder="Select sub category" emptyText="No sub categories are set up yet." />
        </div>
        <TextField id="doc-for" label="Document For"><Input id="doc-for" value="Employee Document" readOnly /></TextField>
        <div className={`grid gap-3 ${grid}`}>
          <TextField id="doc-name" label="Name" required error={errors.name}><Input id="doc-name" value={doc.name} onChange={event => set("name", event.target.value)} aria-invalid={Boolean(errors.name)} /></TextField>
          <Picker id="doc-country" label="Issuing Country" value={doc.issuingCountry} onChange={value => set("issuingCountry", value)} options={[]} placeholder="Select country" emptyText="No countries are set up yet." />
          <TextField id="doc-number" label="Number"><Input id="doc-number" value={doc.number} onChange={event => set("number", event.target.value)} /></TextField>
          <TextField id="doc-location" label="Issuing Location"><Input id="doc-location" value={doc.issuingLocation} onChange={event => set("issuingLocation", event.target.value)} /></TextField>
          <TextField id="doc-from" label="From Date"><Input id="doc-from" type="date" value={doc.fromDate} onChange={event => set("fromDate", event.target.value)} /></TextField>
          <TextField id="doc-to" label="To Date" error={errors.toDate}><Input id="doc-to" type="date" value={doc.toDate} onChange={event => set("toDate", event.target.value)} /></TextField>
          <TextField id="doc-issued" label="Issued On"><Input id="doc-issued" type="date" value={doc.issuedOn} onChange={event => set("issuedOn", event.target.value)} /></TextField>
          <TextField id="doc-comment" label="Issuing Comment"><Input id="doc-comment" value={doc.comment} onChange={event => set("comment", event.target.value)} /></TextField>
        </div>
        <div className="grid gap-1.5">
          <span className="text-[10px] font-semibold" style={TEXT}>Attachment<span className="text-destructive"> *</span></span>
          <button type="button" onClick={() => fileRef.current?.click()} onDragOver={event => { event.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={event => { event.preventDefault(); setDrag(false); const dropped = event.dataTransfer.files?.[0]; if (dropped) { setFile(dropped); setErrors(current => ({ ...current, attachment: "" })); } }}
            className={`flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-[11px] ${errors.attachment ? "border-destructive" : ""}`} style={{ ...TEXT, background: drag ? C.purple100 : C.white }}>
            <FileText className="size-5" /> {file ? file.name : "Drag and drop or click to attach file"}
          </button>
          <input ref={fileRef} type="file" className="sr-only" aria-label="Attachment" onChange={event => { const picked = event.target.files?.[0] ?? null; setFile(picked); if (picked) setErrors(current => ({ ...current, attachment: "" })); }} />
          {errors.attachment && <p className="text-[10px] text-destructive" role="alert">{errors.attachment}</p>}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit">Preview</Button>
        </div>
      </form>
    </Card>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────────────────────

export function EmployeeProfileSubpage({ page, firstName, employees, onBack, onProfile, onAllEmployees, onEmployeeHome, onNavigate, viewMode: previewMode = "desktop", navigationControl, horizontalNavigation }: {
  page: ProfileSubpage;
  firstName: string;
  /** Names for "Compare With" on Performance Trends. */
  employees: string[];
  onBack: () => void;
  onProfile: () => void;
  onAllEmployees: () => void;
  onEmployeeHome: () => void;
  onNavigate: (page: ProfileSubpage) => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const viewMode = useScreenViewMode(previewMode);
  const isMobile = viewMode === "mobile";
  const [assessmentTab, setAssessmentTab] = useState<AssessmentTab>("assessment");
  const base = [{ label: "Employee", onClick: onEmployeeHome }, { label: "All Employees", onClick: onAllEmployees }, { label: firstName, onClick: onProfile }];
  const tabLabel = { feedback: "Feedback", assessment: "Assessment", trends: "Performance Trends" }[assessmentTab];
  const crumbs = page === "goals" ? [...base, { label: "Goals" }]
    : page === "assessment" ? [...base, { label: tabLabel }]
    : page === "assess" ? [...base, { label: "Assessments", onClick: () => onNavigate("assessment") }, { label: `Assess ${firstName}` }]
    : page === "documents" ? [...base, { label: "Documents" }]
    : [...base, { label: "Documents", onClick: () => onNavigate("documents") }, { label: "Manage Document" }];
  return (
    <Frame crumbs={crumbs} onBack={onBack} viewMode={viewMode} navigationControl={navigationControl} horizontalNavigation={horizontalNavigation}>
      {page === "goals" && <GoalsContent firstName={firstName} isMobile={isMobile} />}
      {page === "assessment" && <AssessmentContent firstName={firstName} tab={assessmentTab} onTab={setAssessmentTab} onAssessNow={() => onNavigate("assess")} employees={employees} isMobile={isMobile} />}
      {page === "assess" && <AssessNowContent />}
      {page === "documents" && <DocumentsContent onAdd={() => onNavigate("add-document")} isMobile={isMobile} />}
      {page === "add-document" && <AddDocumentContent onCancel={onBack} isMobile={isMobile} />}
    </Frame>
  );
}

export const PROFILE_SUBPAGE_PATHS: Record<ProfileSubpage, string> = {
  goals: "goals",
  assessment: "assessment",
  assess: "assessment/assess",
  documents: "documents",
  "add-document": "documents/new",
};

export function profileSubpageFromPath(path: string): ProfileSubpage | null {
  const match = path.match(/^\/all-employees\/\d+\/(goals|assessment\/assess|assessment|documents\/new|documents)\/?$/);
  if (!match) return null;
  return (Object.entries(PROFILE_SUBPAGE_PATHS).find(([, slug]) => slug === match[1])?.[0] as ProfileSubpage) ?? null;
}
