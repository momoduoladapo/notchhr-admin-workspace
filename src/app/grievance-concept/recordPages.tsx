// Grievance Concept record pages: an incident report, a query and a case, each with every field of the test module's
// view (dgDialogs.tsx IncidentView / QueryView, dgCase.tsx CasePage and the Investigation view), the people linked to
// their employee profiles, the record's history, and the workflow actions the test module offers in that state.
import { useContext } from "react";
import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, EmptyNote, SectionHeader, TEXT, ViewModeContext } from "../attendance-concept/ui/kit";
import { useDirectory } from "../concept-shared/people";
import { DRAWN_FINDINGS_TOTAL, EVIDENCE_COUNTS, EVIDENCES, INTERVIEW_COUNTS, RECOMMENDATION, SAMPLE, STATEMENTS } from "../disciplinary/dgData";
import { decisionSummary } from "../disciplinary/dgDialogs";
import type { GDialog } from "./dialogs";
import { SAMPLE_COMPLIANCE, grievanceRecordsFor, recordSubPath, shiftDrawn, useGrievance, type GCase, type RecordKind } from "./records";
import { History, Labelled, PersonField, StatusChip, fmtDate } from "./ui";

type PageProps = { id: string; openDialog: (d: GDialog) => void; onOpen: (subPath: string) => void };
const DRAWN_FINDINGS = [SAMPLE.findings, SAMPLE.typesetting];

function Layout({ main, side }: { main: React.ReactNode; side: React.ReactNode }) {
  const viewMode = useContext(ViewModeContext);
  return (
    <div className={viewMode === "desktop" ? "grid items-start gap-4 [grid-template-columns:minmax(0,1fr)_320px]" : "grid grid-cols-[minmax(0,1fr)] gap-4"}>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">{main}</div>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">{side}</div>
    </div>
  );
}

function Actions({ children, note }: { children?: React.ReactNode; note?: string }) {
  return (
    <Card>
      <SectionHeader title="Actions" />
      <div className="grid gap-2">{children}</div>
      {note && <p className="mt-2 text-[11px]" style={{ color: TEXT }}>{note}</p>}
    </Card>
  );
}
const Act = ({ children, onClick, variant = "outline", disabled, title }: { children: React.ReactNode; onClick: () => void; variant?: "default" | "outline" | "soft" | "destructive"; disabled?: boolean; title?: string }) =>
  <Button type="button" variant={variant} size="sm" className="h-8 w-full justify-start text-[12px]" onClick={onClick} disabled={disabled} title={title}>{children}</Button>;

function HistoryCard({ entries }: { entries: Parameters<typeof History>[0]["entries"] }) {
  return <Card><SectionHeader title="History" description="What has happened on this record, newest first." /><History entries={entries} /></Card>;
}

/** Other grievance records of the people on this one (the test module's "Past Records"), from the same records. */
function OtherRecords({ people, current }: { people: Array<{ id: number; label: string }>; current: { kind: RecordKind; id: string } }) {
  const dir = useDirectory();
  const navigate = useNavigate();
  useGrievance();
  const groups = people.map(p => ({ ...p, rows: grievanceRecordsFor(p.id).filter(r => !(r.kind === current.kind && r.id === current.id)) }));
  return (
    <Card>
      <SectionHeader title="Other Grievance Records" description="Earlier and later records involving the same people." />
      <div className="grid gap-3">
        {groups.map(g => (
          <div key={`${g.label}-${g.id}`}>
            <p className="mb-1 text-[11px] font-semibold" style={{ color: TEXT }}>{g.label}: {dir.name(g.id)}</p>
            {g.rows.length === 0 ? <p className="text-[12px]" style={{ color: TEXT }}>No other records.</p> : (
              <ul className="grid gap-1">
                {g.rows.slice(0, 5).map(r => (
                  <li key={`${r.kind}-${r.id}`}>
                    <button type="button" onClick={() => navigate(r.path)} className="flex w-full items-start justify-between gap-2 rounded-md px-1 py-1 text-left text-[12px] hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: TEXT }}>
                      <span className="min-w-0"><span className="block truncate font-medium">{r.title}</span><span className="block text-[11px]">{r.role} · {fmtDate(r.date)}</span></span>
                      <StatusChip status={r.status.split(" · ")[0]} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

function NotFound({ kind, id, onOpen }: { kind: RecordKind; id: string; onOpen: (s: string) => void }) {
  const list = kind === "incident" ? "incidents" : kind === "query" ? "queries" : "cases";
  return (
    <Card>
      <SectionHeader title={`${kind === "incident" ? "Incident report" : kind === "query" ? "Query" : "Case"} not found`} />
      <EmptyNote>There is no {kind === "incident" ? "incident report" : kind} {id} in the records of this session.</EmptyNote>
      <Button type="button" variant="soft" size="sm" onClick={() => onOpen(list)}>Go to the list <ArrowRight /></Button>
    </Card>
  );
}

const Details = ({ children }: { children: React.ReactNode }) => <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</dl>;

// ─── Incident report ──────────────────────────────────────────────────────────
export function IncidentPage({ id, openDialog, onOpen }: PageProps) {
  const s = useGrievance(); const dir = useDirectory();
  const r = s.incidents.find(x => x.id === id);
  if (!r) return <NotFound kind="incident" id={id} onOpen={onOpen} />;
  const display = r.response && r.status === "Acknowledged" ? "Responded" : r.status === "Pending" ? "Pending Acknowledgment" : r.status;
  return (
    <Layout
      main={<>
        <Card>
          <SectionHeader title="Incident Report" description={`Reported ${fmtDate(r.date)}`} action={<StatusChip status={r.status} />} />
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <PersonField label="Reporter (Employee Name)" employee={dir.get(r.reporterId)} />
            <PersonField label="Offender" employee={dir.get(r.offenderId)} />
          </div>
          <Details>
            <Labelled label="Report">{r.id}</Labelled>
            <Labelled label="Grievance Type">{r.grievanceType}</Labelled>
            <Labelled label="Date">{fmtDate(r.date)}</Labelled>
            <Labelled label="Status">{display}</Labelled>
            <Labelled label="Response Requested">{r.responseRequested ? "Yes" : "No"}</Labelled>
          </Details>
          <dl className="mt-4 grid gap-4">
            <Labelled label="Description">{r.description}</Labelled>
            {r.response && <Labelled label="Response Entered">{r.response}</Labelled>}
          </dl>
        </Card>
      </>}
      side={<>
        <Actions note={r.status === "Escalated" || r.status === "Dismissed" ? `This report is ${r.status.toLowerCase()}; the test module has no further steps.` : undefined}>
          {r.status === "Pending" && <Act variant="default" onClick={() => openDialog({ kind: "acknowledge", id: r.id })}>Acknowledge</Act>}
          {r.status === "Acknowledged" && !r.responseRequested && !r.response && <Act variant="default" onClick={() => openDialog({ kind: "request-response", id: r.id })}>Request Response</Act>}
          {r.status === "Acknowledged" && r.responseRequested && !r.response && <Act variant="default" onClick={() => openDialog({ kind: "record-response", id: r.id })}>Record Response</Act>}
          {r.status === "Acknowledged" && r.response && <>
            <Act variant="destructive" onClick={() => openDialog({ kind: "escalate-incident", id: r.id })}>Escalate</Act>
            <Act onClick={() => openDialog({ kind: "dismiss-incident", id: r.id })}>Dismiss</Act>
          </>}
        </Actions>
        <HistoryCard entries={r.history} />
        <OtherRecords people={[{ id: r.offenderId, label: "Offender" }, { id: r.reporterId, label: "Reporter" }]} current={{ kind: "incident", id: r.id }} />
      </>} />
  );
}

// ─── Query ────────────────────────────────────────────────────────────────────
export function QueryPage({ id, openDialog, onOpen }: PageProps) {
  const s = useGrievance(); const dir = useDirectory();
  const q = s.queries.find(x => x.id === id);
  if (!q) return <NotFound kind="query" id={id} onOpen={onOpen} />;
  const linked = q.caseId ? s.cases.find(c => c.id === q.caseId) : undefined;
  return (
    <Layout
      main={<>
        <Card>
          <SectionHeader title={q.title} description={`Query ${q.id} · issued ${fmtDate(q.date)}`} action={<StatusChip status={q.status} />} />
          <div className="mb-4"><PersonField label="Employee Name" employee={dir.get(q.employeeId)} /></div>
          <Details>
            <Labelled label="Selected Grievance Types">{q.grievanceTypes.join(" | ")}</Labelled>
            <Labelled label="Response Deadline Date">{fmtDate(q.deadline)}</Labelled>
            <Labelled label="Time">{q.time}</Labelled>
            {q.caseId && <Labelled label="Case Number">{linked ? <button type="button" className="font-semibold hover:underline" style={{ color: "var(--ov-lead, var(--c-purple))" }} onClick={() => onOpen(recordSubPath("case", linked.id))}>{linked.number}</button> : `#${q.caseId}`}</Labelled>}
          </Details>
          <dl className="mt-4 grid gap-4">
            <Labelled label="Query Description">{q.description}</Labelled>
            <Labelled label="Response">{q.response ? q.response.text : "No Response"}</Labelled>
            {q.response && <div className="grid gap-4 sm:grid-cols-2"><Labelled label="Submitted on">{fmtDate(q.response.date)}</Labelled><Labelled label="Time">{q.response.time}</Labelled></div>}
          </dl>
        </Card>
      </>}
      side={<>
        <Actions note={q.status === "Pending" ? "Waiting for the employee to acknowledge or respond. The test module has no HR action on a pending query." : q.status === "Resolved" || q.status === "Dismissed" ? `This query is ${q.status.toLowerCase()}; the test module has no further steps.` : q.status === "Responded" || q.status === "Escalated" ? "The query is already on the employee's grievance records (their profile lists it)." : undefined}>
          {(q.status === "Acknowledged" || q.status === "Responded") && <Act variant="default" onClick={() => openDialog({ kind: "query-case", id: q.id })}>Create Case From Query</Act>}
          {q.status === "Acknowledged" && <Act onClick={() => openDialog({ kind: "query-resolve", id: q.id })}>Resolve</Act>}
          {q.status === "Responded" && <Act variant="destructive" onClick={() => openDialog({ kind: "query-dismiss", id: q.id })}>Dismiss Query</Act>}
          {q.status === "Escalated" && linked && <Act variant="default" onClick={() => onOpen(recordSubPath("case", linked.id))}>View Case</Act>}
        </Actions>
        <HistoryCard entries={q.history} />
        <OtherRecords people={[{ id: q.employeeId, label: "Employee" }]} current={{ kind: "query", id: q.id }} />
      </>} />
  );
}

// ─── Case ─────────────────────────────────────────────────────────────────────
export function CasePage({ id, openDialog, onOpen }: PageProps) {
  const s = useGrievance(); const dir = useDirectory(); const viewMode = useContext(ViewModeContext);
  const c: GCase | undefined = s.cases.find(x => x.id === id.replace(/^#/, ""));
  if (!c) return <NotFound kind="case" id={id} onOpen={onOpen} />;
  const assigned = c.status === "Assigned";
  const multi = c.offenderIds.length > 1;
  const fromQuery = c.fromQueryId ? s.queries.find(q => q.id === c.fromQueryId) : undefined;
  const findings = [...(c.sample ? DRAWN_FINDINGS : []), ...c.findings];
  const evidenceRequests = (c.sample ? EVIDENCE_COUNTS.requests : 0) + c.evidenceRequests.length;
  const two = viewMode === "mobile" ? "grid grid-cols-[minmax(0,1fr)] gap-4" : "grid gap-4 md:grid-cols-2";
  return (
    <Layout
      main={<>
        <Card>
          <SectionHeader title={`Case ${c.number}`} description={`Opened ${fmtDate(c.date)}`} action={<span className="flex flex-wrap gap-1"><StatusChip status={c.status} /><StatusChip status={c.active ? "Active" : "Inactive"} />{c.pushed && <StatusChip status="Pushed" />}</span>} />
          <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <PersonField label="Reporter" employee={c.reporterId !== null ? dir.get(c.reporterId) : undefined} empty={fromQuery ? `Created from query ${fromQuery.id}` : "Not on record"} />
            <div className="grid gap-2">{c.offenderIds.map((o, i) => <PersonField key={o} label={multi ? `Offender ${i + 1}` : "Offender"} employee={dir.get(o)} />)}</div>
            <PersonField label="Investigator" employee={c.investigatorId !== null ? dir.get(c.investigatorId) : undefined} empty="Not assigned yet" />
          </div>
          <Details>
            <Labelled label="Case Number">{c.number}</Labelled>
            <Labelled label="Grievance Type">{c.grievanceType}</Labelled>
            <Labelled label="Related Policies">{c.sample ? "Harassments" : "N/A"}</Labelled>
            {c.caseType && <Labelled label="Case Type">{c.caseType}</Labelled>}
            {fromQuery && <Labelled label="Created From Query"><button type="button" className="text-left font-semibold hover:underline" style={{ color: "var(--ov-lead, var(--c-purple))" }} onClick={() => onOpen(recordSubPath("query", fromQuery.id))}>{fromQuery.id} · {fromQuery.title}</button></Labelled>}
            <Labelled label="Pushed To Employee Record">{c.pushed ? "Yes" : "No"}</Labelled>
          </Details>
        </Card>

        <div className={two}>
          <Card>
            <SectionHeader title="Evidences" description={`${evidenceRequests} requests · ${(c.sample ? EVIDENCE_COUNTS.pending : 0) + c.evidenceRequests.length} pending`} />
            <dl className="grid gap-3">
              <Labelled label="Evidences List">{c.sample ? <ul className="grid gap-0.5">{EVIDENCES.map((e, i) => <li key={i}>{e}</li>)}</ul> : "None"}</Labelled>
              <Labelled label="Evidence Requests">{c.evidenceRequests.length ? (
                <ul className="grid gap-1">{c.evidenceRequests.map(r => <li key={r.id}><strong className="font-semibold">{dir.name(r.recipientId)}</strong> · {fmtDate(r.date)}{r.message && <span className="block">{r.message}</span>}</li>)}</ul>
              ) : c.sample ? "Requests drawn in the design (no details)." : "None"}</Labelled>
            </dl>
            {c.sample && <p className="mt-2 text-[11px]" style={{ color: TEXT }}>The evidence files themselves are not included in this demo.</p>}
          </Card>
          <Card>
            <SectionHeader title="Interviews" description={`${(c.sample ? INTERVIEW_COUNTS.created - 5 : 0) + c.interviews.length} created · ${c.sample ? INTERVIEW_COUNTS.pending : 0} pending`} />
            {c.interviews.length ? (
              <ul className="grid gap-2">
                {c.interviews.map(iv => (
                  <li key={iv.id} className="rounded-lg border border-border p-2.5 text-[12px]" style={{ color: TEXT }}>
                    <strong className="block font-semibold">{iv.title}</strong>
                    <span className="block">{fmtDate(iv.startDate)}{iv.endDate !== iv.startDate ? ` – ${fmtDate(iv.endDate)}` : ""} · {iv.startTime} – {iv.endTime}</span>
                    <span className="block break-all">{iv.type} · {iv.location}</span>
                    {iv.description && <span className="mt-1 block">{iv.description}</span>}
                  </li>
                ))}
              </ul>
            ) : <p className="text-[12px]" style={{ color: TEXT }}>None</p>}
          </Card>
        </div>

        <div className={two}>
          <Card>
            <SectionHeader title="Recommendations" />
            {c.decision ? (
              <dl className="grid gap-3 sm:grid-cols-2">
                <Labelled label="Disciplinary Penalty">{c.decision.penalty ?? c.decision.otherPenalty ?? "None"}</Labelled>
                <Labelled label="Further Recommendations">{c.decision.recommendation ? `${c.decision.recommendation}${c.decision.title ? `: ${c.decision.title}` : ""}` : "None"}</Labelled>
                <div className="sm:col-span-2"><Labelled label="Reason For Decision">{decisionSummary(c.decision)}</Labelled></div>
              </dl>
            ) : c.sample ? (
              <dl className="grid gap-3 sm:grid-cols-2">
                <Labelled label="Disciplinary Penalty">{RECOMMENDATION.penalty}</Labelled><Labelled label="Applicable Law / Regulation">{RECOMMENDATION.law}</Labelled>
                <Labelled label="Reason For Decision">{RECOMMENDATION.reason}</Labelled><Labelled label="Policy Backing Decision">{RECOMMENDATION.backing}</Labelled>
              </dl>
            ) : <p className="text-[12px]" style={{ color: TEXT }}>No recommendation yet.</p>}
            {c.sample && <dl className="mt-3"><Labelled label="Statements">{<ul className="grid gap-1">{STATEMENTS.map(t => <li key={t}>{t}</li>)}</ul>}</Labelled></dl>}
          </Card>
          <Card>
            <SectionHeader title="Follow Ups" description={`${c.followUps.length} follow ups · ${(c.sample ? DRAWN_FINDINGS_TOTAL : 0) + c.findings.length} findings`} />
            {c.followUps.length ? (
              <ul className="grid gap-2">
                {c.followUps.map(f => (
                  <li key={f.id} className="rounded-lg border border-border p-2.5 text-[12px]" style={{ color: TEXT }}>
                    <span className="flex flex-wrap items-center justify-between gap-2"><strong className="font-semibold">{f.title}</strong><span className="italic">{f.by}</span></span>
                    <span className="block">{f.question}</span>
                    {f.employeeId !== undefined && <span className="block">To {dir.name(f.employeeId)}</span>}
                    {f.description && <span className="block">{f.description}</span>}
                    <span className="mt-1 block">{f.drawn ? `Offender response, ${fmtDate(shiftDrawn("21/06/2023"))} 3:50 pm: ${SAMPLE.lorem}` : "No response has been submitted."}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-[12px]" style={{ color: TEXT }}>None</p>}
          </Card>
        </div>

        <div className={two}>
          <Card>
            <SectionHeader title="Findings" description={c.sample ? `${DRAWN_FINDINGS_TOTAL} drawn in the design; two are shown.` : undefined} />
            {findings.length ? <ul className="grid gap-1.5">{findings.map((f, i) => <li key={i} className="rounded-md border border-border p-2 text-[12px]" style={{ color: TEXT }}>{f}</li>)}</ul> : <p className="text-[12px]" style={{ color: TEXT }}>No findings yet.</p>}
          </Card>
          <Card>
            <SectionHeader title="Compliance" />
            {c.sample ? (
              <ul className="grid gap-1.5">{SAMPLE_COMPLIANCE.map(x => <li key={x.what} className="flex justify-between gap-3 text-[12px]" style={{ color: TEXT }}><span>{x.what}</span><span className="whitespace-nowrap">{fmtDate(x.date)}</span></li>)}</ul>
            ) : <p className="text-[12px]" style={{ color: TEXT }}>No compliance entries yet.</p>}
          </Card>
        </div>
      </>}
      side={<>
        <Actions note={assigned ? undefined : "Assign an investigator to start the investigation: evidence, interviews, recommendations, follow ups and pushing to the employee record follow."}>
          {!assigned && <Act variant="default" onClick={() => openDialog({ kind: "assign", id: c.id })}>Assign Case To An Investigator</Act>}
          {assigned && <>
            <Act variant="default" onClick={() => openDialog({ kind: "take-action", id: c.id })}>{c.decision ? "Change Recommendation" : "Make Decision"}</Act>
            <Act onClick={() => openDialog({ kind: "request-evidence", id: c.id })}>Request Evidence</Act>
            <Act onClick={() => openDialog({ kind: "create-interview", id: c.id })}>Create Interview</Act>
            <Act onClick={() => openDialog({ kind: "follow-up", id: c.id })}>Follow Up</Act>
          </>}
          <Act onClick={() => openDialog({ kind: "add-findings", id: c.id })}>Add Findings</Act>
          <Act onClick={() => openDialog({ kind: "set-active", id: c.id })}>Mark Investigation {c.active ? "Inactive" : "Active"}</Act>
          {assigned && <>
            <Act onClick={() => openDialog({ kind: "assign", id: c.id })}>Assign To A New Investigator</Act>
            <Act variant="soft" onClick={() => openDialog({ kind: "push", id: c.id })} disabled={c.pushed} title={c.pushed ? "Already pushed to the employee record" : undefined}>{c.pushed ? "Pushed To Employee Record" : "Push To Employee Record"}</Act>
          </>}
        </Actions>
        <HistoryCard entries={c.history} />
        <OtherRecords people={[...c.offenderIds.map((o, i) => ({ id: o, label: multi ? `Offender ${i + 1}` : "Offender" })), ...(c.reporterId !== null ? [{ id: c.reporterId, label: "Reporter" }] : [])]} current={{ kind: "case", id: c.id }} />
      </>} />
  );
}
