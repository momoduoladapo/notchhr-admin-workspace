// Grievance Concept workflow dialogs. Each reproduces a dialog of the test module (src/app/disciplinary/dgDialogs.tsx)
// with the same required fields and effects, on the employee-linked records: people are picked from the employee
// directory. Every action appends to the record's history and reports success through the page's FlashBar.
// The test module's "preview" and timed progress steps are folded into one validated dialog.
import { useState } from "react";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { CASE_TYPES, DISCIPLINARY_OPTIONS, GRIEVANCE_OPTIONS, SAMPLE, type Decision } from "../disciplinary/dgData";
import { QUERY_GRIEVANCES } from "../disciplinary/dgDialogs";
import { useDirectory } from "../concept-shared/people";
import { TODAY } from "../workforce";
import { TEXT } from "../attendance-concept/ui/kit";
import { grievanceActions as A, recordSubPath, useGrievance } from "./records";
import { ChipGroup, EmployeePicker, EmployeesPicker, Field, FormDialog, RadioRow, SimpleSelect, fmtDate, fmtTime } from "./ui";

export type GDialog = null
  | { kind: "acknowledge" | "request-response" | "record-response" | "escalate-incident" | "dismiss-incident"; id: string }
  | { kind: "issue-query" } | { kind: "query-case" | "query-resolve" | "query-dismiss"; id: string }
  | { kind: "create-case" }
  | { kind: "assign" | "push" | "set-active" | "request-evidence" | "create-interview" | "take-action" | "follow-up" | "add-findings"; id: string };

/** `message` goes to the FlashBar; `open` (a sub-path) is opened afterwards, e.g. a new record. */
export type DialogDone = (message: string, open?: string) => void;
type Props = { dialog: GDialog; onClose: () => void; onDone: DialogDone };
type Errors = Record<string, string>;
const TWO = "grid gap-4 sm:grid-cols-2";

export function GrievanceDialogs({ dialog, onClose, onDone }: Props) {
  if (!dialog) return null;
  switch (dialog.kind) {
    case "acknowledge": return <Confirm title="Acknowledge Incident Report" text={`Acknowledge incident report ${dialog.id}? The reporter and offender stay on the record.`} yes="Yes, Acknowledge" onClose={onClose} onYes={() => { A.acknowledgeIncident(dialog.id); onDone(`Incident report ${dialog.id} acknowledged.`); }} />;
    case "request-response": return <Confirm title="Request Response" text={`Request a response from the offender on incident report ${dialog.id}? Nothing is sent: this is a demo record.`} yes="Request Response" onClose={onClose} onYes={() => { A.requestIncidentResponse(dialog.id); onDone(`Response requested for incident report ${dialog.id}.`); }} />;
    case "record-response": return <RecordResponse id={dialog.id} onClose={onClose} onDone={onDone} />;
    case "escalate-incident": return <Confirm title="Escalate Incident Report" text={`Escalate incident report ${dialog.id}?`} yes="Yes, Escalate" destructive onClose={onClose} onYes={() => { A.escalateIncident(dialog.id); onDone(`Incident report ${dialog.id} escalated.`); }} />;
    case "dismiss-incident": return <Confirm title="Dismiss Incident Report" text={`Dismiss incident report ${dialog.id}?`} yes="Yes, Dismiss" destructive onClose={onClose} onYes={() => { A.dismissIncident(dialog.id); onDone(`Incident report ${dialog.id} dismissed.`); }} />;
    case "issue-query": return <IssueQuery onClose={onClose} onDone={onDone} />;
    case "query-case": return <Confirm title="Create Case From Query" text={`Create an unassigned case about the queried employee from query ${dialog.id}? The query becomes Escalated.`} yes="Yes, Create Case" onClose={onClose}
      onYes={() => { const id = A.caseFromQuery(dialog.id); if (id) onDone(`Case #${id} created from query ${dialog.id}. Assign it to an investigator.`, recordSubPath("case", id)); else onClose(); }} />;
    case "query-resolve": return <Confirm title="Resolve Query" text={`Resolve query ${dialog.id}?`} yes="Yes, Resolve Query" onClose={onClose} onYes={() => { A.resolveQuery(dialog.id); onDone(`Query ${dialog.id} resolved.`); }} />;
    case "query-dismiss": return <Confirm title="Dismiss Query" text={`Dismiss query ${dialog.id}?`} yes="Yes, Dismiss Query" destructive onClose={onClose} onYes={() => { A.dismissQuery(dialog.id); onDone(`Query ${dialog.id} dismissed.`); }} />;
    case "create-case": return <CreateCase onClose={onClose} onDone={onDone} />;
    case "assign": return <AssignCase id={dialog.id} onClose={onClose} onDone={onDone} />;
    case "push": return <Confirm title="Push Case To Employee Record" text={`Push case #${dialog.id} to the offender's employee record? It is listed in Compliance & Records with the recommended penalty and further recommendation.`} yes="Yes, Push Case" onClose={onClose} onYes={() => { A.pushToRecord(dialog.id); onDone(`Case #${dialog.id} pushed to the employee record.`); }} />;
    case "set-active": return <SetActive id={dialog.id} onClose={onClose} onDone={onDone} />;
    case "request-evidence": return <RequestEvidence id={dialog.id} onClose={onClose} onDone={onDone} />;
    case "create-interview": return <CreateInterview id={dialog.id} onClose={onClose} onDone={onDone} />;
    case "take-action": return <TakeAction id={dialog.id} onClose={onClose} onDone={onDone} />;
    case "follow-up": return <CreateFollowUp id={dialog.id} onClose={onClose} onDone={onDone} />;
    case "add-findings": return <AddFindings id={dialog.id} onClose={onClose} onDone={onDone} />;
  }
}

function Confirm({ title, text, yes, onYes, onClose, destructive }: { title: string; text: string; yes: string; onYes: () => void; onClose: () => void; destructive?: boolean }) {
  return <FormDialog title={title} description={text} submitLabel={yes} onClose={onClose} onSubmit={onYes} destructive={destructive} />;
}

// ─── Incident reports ─────────────────────────────────────────────────────────
function RecordResponse({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: DialogDone }) {
  const [text, setText] = useState(""); const [error, setError] = useState("");
  return (
    <FormDialog title="Record Response" description={`The offender's response to incident report ${id}, as entered.`} submitLabel="Save Response" onClose={onClose}
      onSubmit={() => { if (!text.trim()) { setError("Enter the response."); return; } A.recordIncidentResponse(id, text.trim()); onDone(`Response recorded on incident report ${id}.`); }}>
      <Field label="Response Entered" id="gr-response" error={error} required>
        <Textarea id="gr-response" value={text} onChange={e => { setText(e.target.value); setError(""); }} placeholder={SAMPLE.lorem} className="min-h-24 text-xs" aria-invalid={!!error} />
      </Field>
    </FormDialog>
  );
}

// ─── Queries ──────────────────────────────────────────────────────────────────
function IssueQuery({ onClose, onDone }: { onClose: () => void; onDone: DialogDone }) {
  const [d, setD] = useState({ title: "", description: "", employeeId: null as number | null, grievances: [] as string[], deadline: "", time: "" });
  const [errors, setErrors] = useState<Errors>({});
  const submit = () => {
    const e: Errors = {};
    if (!d.title.trim()) e.title = "Enter the query title.";
    if (d.employeeId === null) e.employee = "Select an employee.";
    if (!d.grievances.length) e.grievances = "Select at least one grievance type.";
    if (!d.deadline) e.deadline = "Select the response deadline date."; else if (d.deadline < TODAY) e.deadline = `The deadline cannot be before today (${fmtDate(TODAY)}).`;
    if (!d.time) e.time = "Select the time.";
    setErrors(e); if (Object.keys(e).length) return;
    const id = A.issueQuery({ employeeId: d.employeeId!, title: d.title.trim(), description: d.description.trim() || SAMPLE.accusation, grievanceTypes: d.grievances, deadline: d.deadline, time: fmtTime(d.time) });
    onDone(`Query ${id} issued.`, recordSubPath("query", id));
  };
  return (
    <FormDialog title="Issue Query" description="Query an employee and set the response deadline." submitLabel="Issue Query" onClose={onClose} onSubmit={submit} wide>
      <Field label="Query Title" id="iq-title" error={errors.title} required><Input id="iq-title" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} placeholder="Bullying" className="h-9 text-xs" aria-invalid={!!errors.title} /></Field>
      <Field label="Query Description" id="iq-desc"><Textarea id="iq-desc" value={d.description} onChange={e => setD({ ...d, description: e.target.value })} placeholder={SAMPLE.accusation} className="min-h-20 text-xs" /></Field>
      <Field label="Select Employee" id="iq-emp" error={errors.employee} required><EmployeePicker id="iq-emp" value={d.employeeId} onChange={v => setD({ ...d, employeeId: v })} invalid={!!errors.employee} /></Field>
      <Field label="Select Grievance Type" id="iq-gt" error={errors.grievances} required><ChipGroup label="Select a Grievance Type" options={QUERY_GRIEVANCES} value={d.grievances} onChange={v => setD({ ...d, grievances: v })} /></Field>
      <div className={TWO}>
        <Field label="Response Deadline Date" id="iq-date" error={errors.deadline} required><Input id="iq-date" type="date" min={TODAY} value={d.deadline} onChange={e => setD({ ...d, deadline: e.target.value })} className="h-9 text-xs" aria-invalid={!!errors.deadline} /></Field>
        <Field label="Time" id="iq-time" error={errors.time} required><Input id="iq-time" type="time" value={d.time} onChange={e => setD({ ...d, time: e.target.value })} className="h-9 text-xs" aria-invalid={!!errors.time} /></Field>
      </div>
    </FormDialog>
  );
}

// ─── Cases ────────────────────────────────────────────────────────────────────
function CreateCase({ onClose, onDone }: { onClose: () => void; onDone: DialogDone }) {
  const [d, setD] = useState({ caseType: "", reporterId: null as number | null, offenderId: null as number | null, offenderIds: [] as number[], investigatorId: null as number | null, grievanceType: "" });
  const [errors, setErrors] = useState<Errors>({});
  const multi = d.caseType === "Multi Party";
  const offenders = multi ? d.offenderIds : d.offenderId !== null ? [d.offenderId] : [];
  const submit = () => {
    const e: Errors = {};
    if (!d.caseType) e.caseType = "Select a case type.";
    if (d.reporterId === null) e.reporter = "Select a reporter.";
    if (!offenders.length) e.offender = multi ? "Select the offenders." : "Select an offender.";
    else if (d.reporterId !== null && offenders.includes(d.reporterId)) e.offender = "The reporter cannot also be an offender.";
    if (d.investigatorId === null) e.investigator = "Select an investigator.";
    else if (d.investigatorId === d.reporterId || offenders.includes(d.investigatorId)) e.investigator = "The investigator cannot be a party to the case.";
    if (!d.grievanceType) e.grievanceType = "Select a grievance type.";
    setErrors(e); if (Object.keys(e).length) return;
    const id = A.createCase({ caseType: d.caseType, reporterId: d.reporterId!, offenderIds: offenders, investigatorId: d.investigatorId!, grievanceType: d.grievanceType });
    onDone(`Case #${id} created and assigned.`, recordSubPath("case", id));
  };
  return (
    <FormDialog title="Create a Case" description="Single Party cases have one offender; Multi Party cases have several." submitLabel="Create Case" onClose={onClose} onSubmit={submit} wide>
      <Field label="Select Case Type" id="cc-type" error={errors.caseType} required><SimpleSelect id="cc-type" value={d.caseType} options={CASE_TYPES} onChange={v => setD({ ...d, caseType: v })} placeholder="Select case type" invalid={!!errors.caseType} /></Field>
      <Field label="Select Reporter" id="cc-reporter" error={errors.reporter} required><EmployeePicker id="cc-reporter" value={d.reporterId} onChange={v => setD({ ...d, reporterId: v })} invalid={!!errors.reporter} placeholder="Select reporter" /></Field>
      {multi
        ? <Field label="Select Offender(s)" id="cc-offenders" error={errors.offender} required><EmployeesPicker id="cc-offenders" value={d.offenderIds} onChange={v => setD({ ...d, offenderIds: v })} invalid={!!errors.offender} /></Field>
        : <Field label="Select Offender" id="cc-offender" error={errors.offender} required><EmployeePicker id="cc-offender" value={d.offenderId} onChange={v => setD({ ...d, offenderId: v })} invalid={!!errors.offender} placeholder="Select offender" /></Field>}
      <Field label="Select Investigator" id="cc-investigator" error={errors.investigator} required><EmployeePicker id="cc-investigator" value={d.investigatorId} onChange={v => setD({ ...d, investigatorId: v })} invalid={!!errors.investigator} placeholder="Select investigator" /></Field>
      <Field label="Select Grievance Type" id="cc-grievance" error={errors.grievanceType} required><SimpleSelect id="cc-grievance" value={d.grievanceType} options={GRIEVANCE_OPTIONS} onChange={v => setD({ ...d, grievanceType: v })} placeholder="Select a grievance type" invalid={!!errors.grievanceType} /></Field>
    </FormDialog>
  );
}

function useCase(id: string) { return useGrievance().cases.find(c => c.id === id); }

function AssignCase({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: DialogDone }) {
  const c = useCase(id); const dir = useDirectory();
  const [who, setWho] = useState<number | null>(null); const [error, setError] = useState("");
  if (!c) return null;
  const parties = [...(c.reporterId !== null ? [c.reporterId] : []), ...c.offenderIds];
  const reassign = c.status === "Assigned";
  return (
    <FormDialog title={reassign ? "Assign To A New Investigator" : "Assign Case To An Investigator"} description={`Case Number ${c.number}${reassign && c.investigatorId !== null ? ` · current investigator ${dir.name(c.investigatorId)}` : ""}`} submitLabel="Assign Case" onClose={onClose}
      onSubmit={() => {
        if (who === null) { setError("Select an investigator."); return; }
        if (who === c.investigatorId) { setError("This employee is already the investigator."); return; }
        A.assignInvestigator(id, who); onDone(`Case ${c.number} assigned to ${dir.name(who)}.`);
      }}>
      <Field label="Select Investigator" id="as-investigator" error={error} required><EmployeePicker id="as-investigator" value={who} onChange={v => { setWho(v); setError(""); }} invalid={!!error} exclude={parties} placeholder="Select investigator" /></Field>
    </FormDialog>
  );
}

function SetActive({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: DialogDone }) {
  const c = useCase(id);
  if (!c) return null;
  const next = !c.active;
  return <Confirm title={`Mark Investigation ${next ? "Active" : "Inactive"}`} text={`Change case ${c.number}'s investigation status from ${c.active ? "Active" : "Inactive"} to ${next ? "Active" : "Inactive"}?`} yes={`Mark ${next ? "Active" : "Inactive"}`} onClose={onClose}
    onYes={() => { A.setActive(id, next); onDone(`Case ${c.number} marked ${next ? "Active" : "Inactive"}.`); }} />;
}

function RequestEvidence({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: DialogDone }) {
  const c = useCase(id); const dir = useDirectory();
  const [recipient, setRecipient] = useState<number | null>(null); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  if (!c) return null;
  // As drawn, the recipients are the case's reporter and offender.
  const parties = [...(c.reporterId !== null ? [c.reporterId] : []), ...c.offenderIds];
  return (
    <FormDialog title="Request Evidence" description={`Case Number ${c.number}. Nothing is sent: the request is added to the case.`} submitLabel="Request Evidence" onClose={onClose}
      onSubmit={() => { if (recipient === null) { setError("Select a recipient."); return; } A.requestEvidence(id, recipient, message.trim()); onDone(`Evidence requested from ${dir.name(recipient)}.`); }}>
      <Field label="Select Recipient" id="re-recipient" error={error} required hint="The reporter or an offender on this case."><EmployeePicker id="re-recipient" value={recipient} onChange={v => { setRecipient(v); setError(""); }} invalid={!!error} only={parties} placeholder="Select recipient" /></Field>
      <Field label="Add Message" id="re-message"><Textarea id="re-message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Enter Message" className="min-h-20 text-xs" /></Field>
    </FormDialog>
  );
}

function CreateInterview({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: DialogDone }) {
  const c = useCase(id);
  const [d, setD] = useState({ title: "", startDate: "", endDate: "", startTime: "", endTime: "", type: "" as "" | "Online" | "Offline", location: "", description: "" });
  const [errors, setErrors] = useState<Errors>({});
  if (!c) return null;
  const submit = () => {
    const e: Errors = {};
    if (!d.title.trim()) e.title = "Enter the interview title.";
    if (!d.startDate) e.startDate = "Select a start date.";
    if (!d.endDate) e.endDate = "Select an end date."; else if (d.startDate && d.endDate < d.startDate) e.endDate = "The end date cannot be before the start date.";
    if (!d.startTime) e.startTime = "Select a start time.";
    if (!d.endTime) e.endTime = "Select an end time."; else if (d.startTime && d.startDate === d.endDate && d.endTime <= d.startTime) e.endTime = "The end time must be after the start time.";
    if (!d.type) e.type = "Select an interview type.";
    if (d.type && !d.location.trim()) e.location = d.type === "Online" ? "Enter the interview URL." : "Enter the interview location.";
    setErrors(e); if (Object.keys(e).length) return;
    A.addInterview(id, { title: d.title.trim(), type: d.type as "Online" | "Offline", location: d.location.trim(), startDate: d.startDate, endDate: d.endDate, startTime: fmtTime(d.startTime), endTime: fmtTime(d.endTime), description: d.description.trim() || undefined });
    onDone(`Interview "${d.title.trim()}" created on case ${c.number}.`);
  };
  return (
    <FormDialog title="Create Interview" description={`Case Number ${c.number}`} submitLabel="Create Interview" onClose={onClose} onSubmit={submit} wide>
      <Field label="Interview Title" id="iv-title" error={errors.title} required><Input id="iv-title" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} placeholder="Arbitration" className="h-9 text-xs" aria-invalid={!!errors.title} /></Field>
      <div className={TWO}>
        <Field label="Start Date" id="iv-start" error={errors.startDate} required><Input id="iv-start" type="date" value={d.startDate} onChange={e => setD({ ...d, startDate: e.target.value })} className="h-9 text-xs" aria-invalid={!!errors.startDate} /></Field>
        <Field label="End Date" id="iv-end" error={errors.endDate} required><Input id="iv-end" type="date" min={d.startDate || undefined} value={d.endDate} onChange={e => setD({ ...d, endDate: e.target.value })} className="h-9 text-xs" aria-invalid={!!errors.endDate} /></Field>
      </div>
      <div className={TWO}>
        <Field label="Start Time" id="iv-st" error={errors.startTime} required><Input id="iv-st" type="time" value={d.startTime} onChange={e => setD({ ...d, startTime: e.target.value })} className="h-9 text-xs" aria-invalid={!!errors.startTime} /></Field>
        <Field label="End Time" id="iv-et" error={errors.endTime} required><Input id="iv-et" type="time" value={d.endTime} onChange={e => setD({ ...d, endTime: e.target.value })} className="h-9 text-xs" aria-invalid={!!errors.endTime} /></Field>
      </div>
      <Field label="Interview Type" id="iv-type" error={errors.type} required><SimpleSelect id="iv-type" value={d.type} options={["Online", "Offline"]} onChange={v => setD({ ...d, type: v as "Online" | "Offline" })} placeholder="Select interview type" invalid={!!errors.type} /></Field>
      <Field label={d.type === "Offline" ? "Interview Location" : "Interview URL"} id="iv-location" error={errors.location} required={!!d.type}>
        <Input id="iv-location" value={d.location} disabled={!d.type} onChange={e => setD({ ...d, location: e.target.value })} placeholder={!d.type ? "Please select an Interview type first" : d.type === "Online" ? SAMPLE.online : SAMPLE.offline} className="h-9 text-xs" aria-invalid={!!errors.location} />
      </Field>
      <Field label="Interview Description" id="iv-description"><Textarea id="iv-description" value={d.description} onChange={e => setD({ ...d, description: e.target.value })} placeholder="Enter Message" className="min-h-20 text-xs" /></Field>
    </FormDialog>
  );
}

function TakeAction({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: DialogDone }) {
  const c = useCase(id);
  const [d, setD] = useState({ guilty: "", penalty: "", other: "", otherGrievance: "", otherPenalty: "", rec: "", title: "" });
  const [errors, setErrors] = useState<Errors>({});
  if (!c) return null;
  const submit = () => {
    const e: Errors = {};
    if (!d.guilty) e.guilty = "Choose whether the offender is guilty.";
    if (d.guilty === "Yes" && !d.penalty) e.penalty = "Select a disciplinary penalty.";
    if (d.guilty === "No" && !d.other) e.other = "Choose whether the offender is guilty of another offence.";
    if (d.guilty === "No" && d.other === "Yes") { if (!d.otherGrievance) e.otherGrievance = "Select a grievance type."; if (!d.otherPenalty) e.otherPenalty = "Select a disciplinary penalty."; }
    setErrors(e); if (Object.keys(e).length) return;
    const decision: Decision = {
      guilty: d.guilty as "Yes" | "No", penalty: d.guilty === "Yes" ? d.penalty : undefined, otherOffence: d.guilty === "No" ? (d.other as "Yes" | "No") : undefined,
      otherGrievance: d.guilty === "No" && d.other === "Yes" ? d.otherGrievance : undefined, otherPenalty: d.guilty === "No" && d.other === "Yes" ? d.otherPenalty : undefined,
      recommendation: (d.rec || undefined) as Decision["recommendation"], title: d.title.trim() || undefined,
    };
    A.decide(id, decision); onDone(`Recommendation recorded on case ${c.number}.`);
  };
  return (
    <FormDialog title="Recommendations" description={`Case Number ${c.number} · Grievance Type ${c.grievanceType}`} submitLabel="Save Recommendation" onClose={onClose} onSubmit={submit} wide>
      <RadioRow name="guilty" label="Is The Offender Guilty?" value={d.guilty} options={["Yes", "No"]} onChange={v => setD({ ...d, guilty: v })} error={errors.guilty} />
      {d.guilty === "Yes" && <Field label="Select Disciplinary Penalty" id="ta-penalty" error={errors.penalty} required><SimpleSelect id="ta-penalty" value={d.penalty} options={DISCIPLINARY_OPTIONS} onChange={v => setD({ ...d, penalty: v })} placeholder="Select a disciplinary penalty" invalid={!!errors.penalty} /></Field>}
      {d.guilty === "No" && <RadioRow name="other" label="Guilty Of Another Offence?" value={d.other} options={["Yes", "No"]} onChange={v => setD({ ...d, other: v })} error={errors.other} />}
      {d.guilty === "No" && d.other === "Yes" && (
        <div className={TWO}>
          <Field label="Select Grievance Type" id="ta-og" error={errors.otherGrievance} required><SimpleSelect id="ta-og" value={d.otherGrievance} options={GRIEVANCE_OPTIONS} onChange={v => setD({ ...d, otherGrievance: v })} placeholder="Select a grievance type" invalid={!!errors.otherGrievance} /></Field>
          <Field label="Select Disciplinary Penalty" id="ta-op" error={errors.otherPenalty} required><SimpleSelect id="ta-op" value={d.otherPenalty} options={DISCIPLINARY_OPTIONS} onChange={v => setD({ ...d, otherPenalty: v })} placeholder="Select a disciplinary penalty" invalid={!!errors.otherPenalty} /></Field>
        </div>
      )}
      <RadioRow name="rec" label="Further Recommendations (optional)" value={d.rec} options={["Training", "Counselling"]} onChange={v => setD({ ...d, rec: v })} />
      {d.rec && <Field label="Title" id="ta-title"><Input id="ta-title" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} placeholder={`Enter ${d.rec} Title`} className="h-9 text-xs" /></Field>}
      {c.decision && <p className="text-[11px]" style={{ color: TEXT }}>This replaces the recommendation already recorded.</p>}
    </FormDialog>
  );
}

function CreateFollowUp({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: DialogDone }) {
  const c = useCase(id); const dir = useDirectory();
  const [d, setD] = useState({ question: "", description: "", employeeId: null as number | null }); const [errors, setErrors] = useState<Errors>({});
  if (!c) return null;
  return (
    <FormDialog title="Follow Up" description={`Case Number ${c.number}`} submitLabel="Follow Up" onClose={onClose}
      onSubmit={() => {
        const e: Errors = {}; if (!d.question.trim()) e.question = "Enter the follow up question."; if (d.employeeId === null) e.employee = "Select an employee.";
        setErrors(e); if (Object.keys(e).length) return;
        A.addFollowUp(id, { question: d.question.trim(), description: d.description.trim(), employeeId: d.employeeId! }); onDone(`Follow up sent to ${dir.name(d.employeeId!)} on case ${c.number}.`);
      }}>
      <Field label="Follow Up Question" id="fu-q" error={errors.question} required><Input id="fu-q" value={d.question} onChange={e => setD({ ...d, question: e.target.value })} placeholder="Why did you assault your colleague on the 15th?" className="h-9 text-xs" aria-invalid={!!errors.question} /></Field>
      <Field label="Follow Up Description" id="fu-d"><Textarea id="fu-d" value={d.description} onChange={e => setD({ ...d, description: e.target.value })} placeholder={SAMPLE.accusation} className="min-h-20 text-xs" /></Field>
      <Field label="Select Employee" id="fu-e" error={errors.employee} required><EmployeePicker id="fu-e" value={d.employeeId} onChange={v => setD({ ...d, employeeId: v })} invalid={!!errors.employee} /></Field>
    </FormDialog>
  );
}

function AddFindings({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: DialogDone }) {
  const c = useCase(id);
  const [text, setText] = useState(""); const [error, setError] = useState("");
  if (!c) return null;
  return (
    <FormDialog title="Add Findings" description={`Case Number ${c.number}`} submitLabel="Save" onClose={onClose}
      onSubmit={() => { if (!text.trim()) { setError("Enter the findings."); return; } A.addFinding(id, text.trim()); onDone(`Findings added to case ${c.number}.`); }}>
      <Field label="Enter Findings" id="fi-text" error={error} required><Textarea id="fi-text" value={text} onChange={e => { setText(e.target.value); setError(""); }} placeholder={`${SAMPLE.findings}.`} className="min-h-24 text-xs" aria-invalid={!!error} /></Field>
    </FormDialog>
  );
}
