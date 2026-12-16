// eNPS Concept dialogs (shadcn Dialog, as on the Employee pages).
//  - ViewSurveyDialog: a survey's questions and its responses by question, Accepting Responses and Download
//    Response, as in the test module, but without the test module's "Individual" view: eNPS answers are confidential,
//    so the Concept never shows which employee gave which answer, the download holds totals only, and a survey with
//    fewer than five responses shows no answers.
//  - RoundDialog: one pulse round's results by department, branch, employment type, job role or cadre, in the
//    current filter scope; groups with fewer than five responses show no answers.
import { useState } from "react";
import { ChevronLeft, Info } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { C } from "../tokens";
import { Segmented } from "../attendance-concept/ui/kit";
import { answersFor, enpsActions, useEnps, type Survey } from "../enps/enpsData";
import { ByQuestion, NoData, ProgressDialog, WideTabs } from "../enps/enpsDialogs";
import { QuestionView } from "../enps/questions";
import type { Employee } from "../workforce";
import { ANONYMITY_NOTE, MIN_GROUP, PULSE_ROUNDS, share, tally, tallyBy, type Tally } from "./results";
import { AnonymityNote, FOCUS, HeadRow, Row, TD, TEXT, TH, TableCard } from "./ui";

const WIDE = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-5xl grid-cols-[minmax(0,1fr)]";

/** Totals per question and answer, with no employee names (the test module's CSV also lists each person's answers). */
function totalsCsv(survey: Survey) {
  const cell = (value: string | number) => { const text = String(value); return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`; };
  const rows: Array<Array<string | number>> = [["Survey", survey.title], ["Responses", survey.responses], [], ["Question", "Answer", "Responses"]];
  answersFor(survey).forEach(q => (q.answers.length ? q.answers.forEach(a => rows.push([q.text, a.label, a.count])) : rows.push([q.text, "No data", ""])));
  return rows.map(row => row.map(cell).join(",")).join("\r\n");
}

function ViewSurvey({ survey, startTab, onClose }: { survey: Survey; startTab?: "questions" | "responses"; onClose: () => void }) {
  const [tab, setTab] = useState<"questions" | "responses">(startTab ?? "questions");
  const [downloading, setDownloading] = useState(false);
  const withheld = survey.responses > 0 && survey.responses < MIN_GROUP;
  const download = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["﻿", totalsCsv(survey)], { type: "text/csv" }));
    link.download = `${survey.title.replace(/[^\w -]/g, "").trim() || "Survey"} responses.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    setDownloading(false);
  };
  return (
    <>
      <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-border pb-3 pr-6 text-left">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" aria-label="Back" className={`rounded p-1 ${FOCUS}`} style={{ color: TEXT }} onClick={onClose}><ChevronLeft className="size-5" /></button>
          <DialogTitle className="text-base leading-snug">{survey.title}{tab === "responses" && <span className="font-medium" style={{ color: "var(--ov-lead, var(--c-purple))" }}> - {survey.responses} Responses</span>}</DialogTitle>
          <DialogDescription className="sr-only">The survey's questions and its responses, as totals.</DialogDescription>
        </div>
        {tab === "responses" && (
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-2"><Label htmlFor="enps-accepting" className="text-xs font-normal" style={{ color: TEXT }}>Accepting Responses</Label><Switch id="enps-accepting" checked={survey.accepting} onCheckedChange={accepting => enpsActions.setAccepting(survey.id, accepting)} /></span>
            <Button type="button" size="sm" disabled={withheld} onClick={() => setDownloading(true)}>Download Response</Button>
          </div>
        )}
      </DialogHeader>
      <WideTabs label="Survey" value={tab} onChange={setTab} tabs={[{ id: "questions", label: "Questions" }, { id: "responses", label: "Responses", count: survey.responses }]} />
      {tab === "questions" ? (survey.questions.length
        ? <div className="min-w-0">{survey.questions.map(q => <QuestionView key={q.id} question={q} />)}</div>
        : <NoData>There are no questions in this survey.</NoData>) : (
        <>
          <p className="flex items-start gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-2 text-[11px]" style={{ color: TEXT }} role="note">
            <Info className="mt-0.5 size-3.5 flex-shrink-0" aria-hidden="true" />
            Answers are confidential: responses are shown as totals per question, never by employee. The download holds the same totals.
          </p>
          {withheld ? <NoData>{`${survey.responses} responses so far. ${ANONYMITY_NOTE}.`}</NoData> : <ByQuestion survey={survey} concept />}
        </>
      )}
      <ProgressDialog open={downloading} title="Downloading Survey Response" onDone={download} />
    </>
  );
}

export function ViewSurveyDialog({ view, onClose }: { view: { id: string; tab?: "questions" | "responses" } | null; onClose: () => void }) {
  const { surveys } = useEnps();
  const survey = view ? surveys.find(s => s.id === view.id) : undefined;
  return (
    <Dialog open={Boolean(survey)} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className={`${WIDE} [--c-tertiary400:#5e5873]`}>
        {survey && <ViewSurvey key={survey.id} survey={survey} startTab={view?.tab} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

// ─── Pulse round results ──────────────────────────────────────────────────────
export type GroupKey = "department" | "branch" | "category" | "jobRole" | "cadre";
const GROUPS: Array<{ value: GroupKey; label: string }> = [
  { value: "department", label: "Department" }, { value: "branch", label: "Branch" }, { value: "category", label: "Employment Type" }, { value: "jobRole", label: "Job Role" }, { value: "cadre", label: "Cadre" },
];
const percentText = (part: number | null, t: Tally) => { const p = share(part, t); return p === null ? "–" : `${p}%`; };
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export function TallyFigures({ t }: { t: Tally }) {
  const figure = (label: string, value: string) => (
    <div className="min-w-0 rounded-[4px] border border-border bg-white px-3 py-2">
      <span className="block text-[11px] font-semibold" style={{ color: TEXT }}>{label}</span>
      <strong className="text-[18px] leading-tight" style={{ color: TEXT }}>{value}</strong>
    </div>
  );
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {figure("eNPS Score", t.score === null ? (t.hidden ? "Hidden" : "No data") : signed(t.score))}
      {figure("Response Rate", t.rate === null ? "No data" : `${t.rate}%`)}
      {figure("Responses", `${t.responses} of ${t.invited}`)}
      {figure("Promoters / Passives / Detractors", t.score === null ? "–" : `${percentText(t.promoters, t)} / ${percentText(t.passives, t)} / ${percentText(t.detractors, t)}`)}
    </div>
  );
}

export function RoundDialog({ roundKey, match, scopeText, initialGroup = "department", onClose, onExplain }: {
  roundKey: string | null; match: (employee: Employee) => boolean; scopeText: string; initialGroup?: GroupKey; onClose: () => void; onExplain: () => void;
}) {
  const round = PULSE_ROUNDS.find(r => r.key === roundKey);
  const [group, setGroup] = useState<GroupKey>(initialGroup);
  const total = round ? tally(round.key, match) : null;
  const rows = round ? tallyBy(round.key, match, e => String(e[group] ?? "")) : [];
  const groupLabel = GROUPS.find(g => g.value === group)!.label;
  return (
    <Dialog open={Boolean(round)} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className={WIDE}>
        {round && total && (
          <>
            <DialogHeader className="border-b border-border pb-3 text-left">
              <DialogTitle className="text-base">eNPS Pulse {round.label}</DialogTitle>
              <DialogDescription className="text-[12px]" style={{ color: TEXT }}>Closed {round.date.split("-").reverse().join("/")} · {scopeText}</DialogDescription>
            </DialogHeader>
            <TallyFigures t={total} />
            {total.hidden && <AnonymityNote />}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Segmented label="Group results by" value={group} onChange={setGroup} options={GROUPS} />
              <Button type="button" variant="ghost" size="sm" className="h-7 text-[11px]" onClick={onExplain}><Info /> How eNPS is calculated</Button>
            </div>
            <TableCard label={`Results by ${groupLabel}`} minWidth={760}>
              <HeadRow>{[groupLabel, "Invited", "Responses", "Response Rate", "Promoters", "Passives", "Detractors", "eNPS"].map((h, i) => <TH key={h} align={i ? "right" : "left"}>{h}</TH>)}</HeadRow>
              <tbody>
                {rows.map(({ name, tally: t }) => (
                  <Row key={name}>
                    <TD className="font-semibold">{name}</TD>
                    <TD align="right">{t.invited}</TD>
                    <TD align="right">{t.responses}</TD>
                    <TD align="right">{t.rate === null ? "–" : `${t.rate}%`}</TD>
                    {t.score === null
                      ? <td colSpan={4} className="px-3 py-2 text-right">{t.hidden ? <AnonymityNote /> : <span className="text-[11px]" style={{ color: TEXT }}>No responses</span>}</td>
                      : <>
                          <TD align="right">{percentText(t.promoters, t)}</TD>
                          <TD align="right">{percentText(t.passives, t)}</TD>
                          <TD align="right">{percentText(t.detractors, t)}</TD>
                          <TD align="right"><strong>{signed(t.score)}</strong></TD>
                        </>}
                  </Row>
                ))}
                {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-[12px]" style={{ color: TEXT }}>No employees in this selection were invited to this round.</td></tr>}
              </tbody>
            </TableCard>
            <p className="text-[11px]" style={{ color: C.tertiary400 }}>Results are totals for each group. A group with fewer than {MIN_GROUP} responses shows no answers or score, so no one's answer can be worked out. This {MIN_GROUP}-response minimum is provisional, awaiting policy confirmation.</p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
