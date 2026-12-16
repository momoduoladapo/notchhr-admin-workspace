// LMS dialogs from the Figma captures: Upload courses (on Courses), Recommendation (empty, or filled from a course
// card), the "Recommend Employees" confirmation, and Employees Study Report with its In-Progress / Study Later /
// Completed views. The Concept uses the same dialogs; `concept` only changes colours.
import { useEffect, useState } from "react";
import { CircleCheckBig } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { toast } from "../lib/toast";
import { C } from "../tokens";
import { CATEGORIES, COMPLETED, IN_PROGRESS, STUDY_COURSES, STUDY_LATER, STUDY_VIEWS, lmsActions, useLms, type StudyView } from "./lmsData";
import { MAGENTA, PURPLE, TEXT, UploadBody, uploadHeading, useUploadFlow } from "./lmsUi";
import type { LmsPage } from "./LmsModule";

export type LmsDialog = null
  | { kind: "upload" }
  | { kind: "recommend"; courseId?: string }
  | { kind: "recommended" }
  | { kind: "study"; courseId?: string; view: StudyView };
type Props = { dialog: LmsDialog; setDialog: (dialog: LmsDialog) => void; onNavigate: (page: LmsPage) => void; concept?: boolean };
const SHELL = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins']";
const WHITE = "border-border bg-[var(--c-white)]";

// ─── Upload courses ───────────────────────────────────────────────────────────
function UploadDialog({ setDialog, onNavigate, concept }: Omit<Props, "dialog">) {
  const flow = useUploadFlow();
  const heading = uploadHeading(flow.stage);
  return (
    <>
      <DialogHeader className="text-left">
        <DialogTitle className="text-base" style={{ color: C.tertiary800 }}>{heading ?? "Upload courses"}</DialogTitle>
        <DialogDescription className="text-[11px]" style={{ color: heading ? TEXT : MAGENTA }}>{heading === "Preview" ? "Check the course before publishing it." : heading ? "The course has been published." : "Upload the necessary courses to kickstart the careers for your team."}</DialogDescription>
      </DialogHeader>
      <UploadBody flow={flow} concept={concept}
        onDashboard={() => { setDialog(null); onNavigate("dashboard"); }}
        onSubmit={() => { flow.submit(); setDialog(null); toast.success("Course submitted. It is listed under Unpublished Courses."); }} />
    </>
  );
}

// ─── Recommendation ───────────────────────────────────────────────────────────
function RecommendDialog({ courseId, setDialog }: { courseId?: string; setDialog: Props["setDialog"] }) {
  const { courses } = useLms();
  const from = courses.find(c => c.id === courseId);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(from?.category ?? "");
  const [title, setTitle] = useState(from?.title ?? "");
  const [reason, setReason] = useState("");
  const titles = courses.filter(c => c.category === category).map(c => c.title);
  const ready = Boolean(name.trim() && category && title);
  return (
    <form className="grid gap-4" onSubmit={e => { e.preventDefault(); if (!ready) return; lmsActions.recommend({ name, category, title, reason }); setDialog({ kind: "recommended" }); }}>
      <DialogHeader className="sr-only"><DialogTitle>Recommendation</DialogTitle><DialogDescription>Recommend a course to an employee.</DialogDescription></DialogHeader>
      <div className="grid gap-1.5"><Label htmlFor="lms-rec-name" className="text-[12px] font-medium" style={{ color: C.tertiary800 }}>Employee Name</Label><Input id="lms-rec-name" value={name} onChange={e => setName(e.target.value)} placeholder="Enter employee name" className={`h-9 text-xs ${WHITE}`} /></div>
      <div className="grid gap-1.5">
        <Label htmlFor="lms-rec-category" className="text-[12px] font-medium" style={{ color: C.tertiary800 }}>Course Category</Label>
        <Select value={category} onValueChange={next => { setCategory(next); setTitle(""); }}>
          <SelectTrigger id="lms-rec-category" className={`h-9 w-full text-xs ${WHITE}`} aria-label="Course Category"><SelectValue placeholder="Select course category" /></SelectTrigger>
          <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="lms-rec-title" className="text-[12px] font-medium" style={{ color: C.tertiary800 }}>Course Title</Label>
        <Select value={title} onValueChange={setTitle} disabled={!category}>
          <SelectTrigger id="lms-rec-title" className={`h-9 w-full text-xs ${WHITE}`} aria-label="Course Title"><SelectValue placeholder="Select course title" /></SelectTrigger>
          <SelectContent>{titles.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
        </Select>
        {category && titles.length === 0 && <p className="text-[10px]" style={{ color: TEXT }}>No courses in this category yet.</p>}
      </div>
      <Textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason for recommendation (optional)" aria-label="Reason for recommendation (optional)" className={`min-h-28 text-xs ${WHITE}`} />
      <div className="flex justify-end"><Button type="submit" size="sm" disabled={!ready}>Recommend</Button></div>
    </form>
  );
}

function Recommended({ setDialog, onNavigate }: Omit<Props, "dialog">) {
  return (
    <>
      <DialogHeader className="text-left"><DialogTitle className="text-base" style={{ color: C.tertiary800 }}>Recommend Employees</DialogTitle><DialogDescription className="sr-only">The recommendation has been sent.</DialogDescription></DialogHeader>
      <CircleCheckBig className="mx-auto size-28" strokeWidth={1.2} style={{ color: "var(--s-success)" }} aria-hidden="true" />
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={() => { setDialog(null); onNavigate("recommendations"); }}>Back to Report</Button>
        <Button type="button" variant="soft" onClick={() => { setDialog(null); onNavigate("dashboard"); }}>Return to Dashboard</Button>
      </div>
    </>
  );
}

// ─── Employees Study Report ───────────────────────────────────────────────────
function Bar({ value, concept }: { value: number; concept?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-28 overflow-hidden rounded-full bg-muted sm:w-36" aria-hidden="true"><span className="block h-full rounded-full" style={{ width: `${value}%`, background: concept ? PURPLE : "#28c76f" }} /></span>
      <span className="text-[10px] tabular-nums">{value}%</span>
    </span>
  );
}

function StudyDialog({ courseId, view, setDialog, concept }: { courseId?: string; view: StudyView; setDialog: Props["setDialog"]; concept?: boolean }) {
  const course = STUDY_COURSES.find(c => c.id === courseId);
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => setSelected([]), [view]);
  const rows: Array<{ name: string; cells: React.ReactNode[] }> = view === "In-Progress" ? IN_PROGRESS.map(r => ({ name: r.name, cells: [<Bar key="b" value={r.progress} concept={concept} />, r.department] }))
    : view === "Study Later" ? STUDY_LATER.map(r => ({ name: r.name, cells: [<span key="c" style={{ color: MAGENTA }}>{r.course}</span>, r.department] }))
      : COMPLETED.map(r => ({ name: r.name, cells: [`${r.grade}%`, r.remarks] }));
  const heads = view === "In-Progress" ? ["Progress", "Department"] : view === "Study Later" ? ["Course", "Department"] : ["Grade", "Remarks"];
  const all = selected.length === rows.length;
  const remind = view !== "Completed";
  return (
    <>
      <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0 pr-8">
        <div className="text-left"><DialogTitle className="text-base" style={{ color: C.tertiary800 }}>Employees Study Report</DialogTitle><DialogDescription className="text-[11px]" style={{ color: TEXT }}>{course ? course.title : "All courses"}</DialogDescription></div>
        <Select value={view} onValueChange={next => setDialog({ kind: "study", courseId, view: next as StudyView })}>
          <SelectTrigger size="sm" className={`w-36 text-xs ${WHITE}`} aria-label="Study report view"><SelectValue /></SelectTrigger>
          <SelectContent>{STUDY_VIEWS.map(v => <SelectItem key={v} value={v} className="text-xs">{v}</SelectItem>)}</SelectContent>
        </Select>
      </DialogHeader>
      {remind && <div><Button type="button" size="sm" className="h-7 text-[10px]" disabled={!selected.length} onClick={() => { toast.success(`Reminder sent to ${selected.length} employee${selected.length === 1 ? "" : "s"}`); setSelected([]); }}>Send Reminder</Button></div>}
      <div className="overflow-x-auto rounded border border-border">
        <table className="w-full border-collapse text-[11px]" style={{ color: TEXT, minWidth: 460 }}>
          <thead><tr className="border-b border-border">
            <th className="w-10 border-r border-border px-3 py-2"><Checkbox aria-label="Select all" checked={all} onCheckedChange={v => setSelected(v === true ? rows.map(r => r.name) : [])} /></th>
            {["Name", ...heads].map(h => <th key={h} scope="col" className="border-r border-border px-3 py-2 text-left font-medium last:border-r-0">{h}</th>)}
          </tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.name} className="border-b border-border last:border-b-0">
                <td className="border-r border-border px-3 py-2"><Checkbox aria-label={`Select ${r.name}`} checked={selected.includes(r.name)} onCheckedChange={v => setSelected(v === true ? [...selected, r.name] : selected.filter(n => n !== r.name))} /></td>
                <td className="border-r border-border px-3 py-2">{r.name}</td>
                {r.cells.map((c, i) => <td key={i} className="border-r border-border px-3 py-2 last:border-r-0">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function LmsDialogs({ dialog, setDialog, onNavigate, concept }: Props) {
  const width = dialog?.kind === "recommend" ? "sm:max-w-md" : dialog?.kind === "upload" ? "sm:max-w-xl" : "sm:max-w-2xl";
  const text = concept ? "[--c-tertiary400:#5e5873]" : "";
  return (
    <Dialog open={dialog !== null} onOpenChange={open => { if (!open) setDialog(null); }}>
      <DialogContent className={`${SHELL} ${width} ${text}`} aria-describedby={undefined}>
        {dialog?.kind === "upload" && <UploadDialog setDialog={setDialog} onNavigate={onNavigate} concept={concept} />}
        {dialog?.kind === "recommend" && <RecommendDialog key={dialog.courseId ?? "blank"} courseId={dialog.courseId} setDialog={setDialog} />}
        {dialog?.kind === "recommended" && <Recommended setDialog={setDialog} onNavigate={onNavigate} />}
        {dialog?.kind === "study" && <StudyDialog courseId={dialog.courseId} view={dialog.view} setDialog={setDialog} concept={concept} />}
      </DialogContent>
    </Dialog>
  );
}
