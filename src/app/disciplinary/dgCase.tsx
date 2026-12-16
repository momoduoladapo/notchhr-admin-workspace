// View case page (Figma 193:44594 "view case" for assigned cases, 193:46244 "view case - unassigned"): case details,
// investigator, reporter and offender cards (profile / past records / team carousel), evidences, interviews,
// recommendations, follow ups and compliance. The drawn investigation content belongs to the sample (seeded,
// assigned) cases; new cases start empty, as in the "assigned by create case" screen (193:46659).
import { useState } from "react";
import { Button } from "../components/ui/button";
import type { ViewMode } from "../tokens";
import { COMPLIANCE, DRAWN_FINDINGS_TOTAL, EVIDENCE_COUNTS, EVIDENCES, INTERVIEW_COUNTS, PAST_RECORDS, PROFILES, RECOMMENDATION, TEAM, useDg, type Case } from "./dgData";
import { decisionSummary, type DgDialog } from "./dgDialogs";
import type { DgRoute } from "./dgRoutes";
import { Avatar, Card, CardHead, InertButton, Labelled, MAGENTA, MAGENTA_LIGHT, Pill, TEXT, TextLink, magentaBtn, purpleBtn } from "./dgUi";

type Props = { caseId: string; viewMode: ViewMode; go: (route: DgRoute) => void; openDialog: (dialog: DgDialog) => void; concept?: boolean };
const muted = "text-[11px]";

function PersonCard({ title, name, onFollowUp, concept, showRecords }: { title: string; name: string; onFollowUp: (() => void) | null; concept?: boolean; showRecords: boolean }) {
  const [slide, setSlide] = useState(0);
  const p = PROFILES[name];
  const slides = showRecords ? ["Profile", "Past Records", "Team"] : ["Profile", "Team"];
  const current = slides[slide] ?? "Profile";
  const first = name.split(" ")[0];
  return (
    <Card label={title} concept={concept} className="flex flex-col">
      <CardHead title={title}>{onFollowUp && <Button type="button" size="sm" {...purpleBtn} onClick={onFollowUp}>Follow Up</Button>}</CardHead>
      <div className="min-h-40 flex-1" data-slide={current}>
        {current === "Profile" && (
          <div className="flex flex-wrap items-start gap-4">
            <div className="grid justify-items-center gap-2">
              <Avatar name={name} size={84} />
              <InertButton hint="View Profile has no destination in the design" className="h-7 text-[11px] text-white" style={{ background: MAGENTA }}>View Profile</InertButton>
            </div>
            <div className="grid min-w-0 gap-2">
              <p className="text-[14px] font-semibold" style={{ color: TEXT }}>{name}</p>
              {p ? <>
                <p className="text-[10px]" style={{ color: TEXT }}>{p.role}</p>
                <p className={muted} style={{ color: TEXT }}>Department: {p.department}</p>
                <p className={muted} style={{ color: TEXT }}>STAFF ID: {p.staffId}</p>
                <p className={muted} style={{ color: TEXT }}>Employment Date: {p.employed}</p>
              </> : <p className={muted} style={{ color: TEXT }}>Profile details for this person are not in the design.</p>}
            </div>
          </div>
        )}
        {current === "Past Records" && (p ? (
          <div><h3 className="mb-2 text-[12px] font-semibold" style={{ color: TEXT }}>Past Records</h3>
            <ul className="grid gap-1.5">{PAST_RECORDS.map(([what, when]) => <li key={what} className="flex justify-between gap-3 text-[11px]" style={{ color: TEXT }}><span>{what}</span><span>{when}</span></li>)}</ul></div>
        ) : <p className={muted} style={{ color: TEXT }}>Past records for this person are not in the design.</p>)}
        {current === "Team" && (p ? (
          <div className="grid grid-cols-2 gap-4">
            {([[`${first}’s Team`, TEAM.team], [`${first}’s Manager`, TEAM.manager]] as const).map(([h, people]) => (
              <div key={h}><h3 className="mb-2 text-[12px] font-semibold" style={{ color: TEXT }}>{h}</h3>
                <ul className="grid gap-2">{people.map(([n, r]) => <li key={n} className="flex items-center gap-2"><Avatar name={n} size={28} /><span className="min-w-0 text-[11px]" style={{ color: TEXT }}>{n}<span className="block text-[10px]">{r}</span></span></li>)}</ul></div>
            ))}
          </div>
        ) : <p className={muted} style={{ color: TEXT }}>Team details for this person are not in the design.</p>)}
      </div>
      <div className="mt-3 flex justify-center gap-2" role="group" aria-label={`${title} card views`}>
        {slides.map((s, i) => <button key={s} type="button" aria-label={`Show ${s}`} aria-pressed={slide === i} onClick={() => setSlide(i)} className="size-2.5 rounded-full border" style={{ borderColor: MAGENTA, background: slide === i ? MAGENTA : "transparent" }} />)}
      </div>
    </Card>
  );
}

export function CasePage({ caseId, viewMode, go, openDialog, concept }: Props) {
  const s = useDg();
  const c: Case | undefined = s.cases.find(x => x.id === caseId.replace(/^#/, ""));
  if (!c) {
    return (
      <Card label="Case not found" concept={concept}>
        <CardHead title="Case not found" />
        <p className="text-[12px]" style={{ color: TEXT }}>There is no case {caseId} in the sample data.</p>
        <Button type="button" size="sm" variant="outline" className="mt-3 h-8 text-xs" onClick={() => go({ page: "cases" })}>All Cases</Button>
      </Card>
    );
  }
  const assigned = c.status === "Assigned";
  const two = viewMode === "mobile" ? "grid gap-4" : "grid gap-4 md:grid-cols-2";
  const followUp = () => openDialog({ kind: "follow-up", caseId: c.id });
  const investigator = PROFILES[c.investigator];
  const interviews = c.interviews;
  const findings = (c.sample ? DRAWN_FINDINGS_TOTAL : 0) + c.findings.length;
  return (
    <div className="grid gap-4" data-case={c.number} data-case-state={assigned ? "assigned" : "unassigned"}>
      <div className={viewMode === "desktop" ? "grid gap-4 grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" : "grid gap-4"}>
        <Card label="Case Details" concept={concept}>
          <CardHead title="Case Details">{assigned && <>
            <Button type="button" size="sm" {...magentaBtn} onClick={() => openDialog({ kind: "push", caseId: c.id })} disabled={c.pushed} title={c.pushed ? "Already pushed to the employee record" : undefined}>{c.pushed ? "Pushed To Employee Record" : "Push To Employee Record"}</Button>
            <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "assign", caseId: c.id })}>Assign To A New Investigator</Button>
          </>}</CardHead>
          <div className="grid gap-4 sm:grid-cols-3">
            <Labelled label="Case Number"><span className="flex flex-wrap items-center gap-2">{c.number}<Pill value={c.active ? "Active" : "Inactive"} /></span></Labelled>
            <Labelled label="Grievance Type">{c.grievanceType}</Labelled>
            <Labelled label="Related Policies">{c.sample ? "Harassments" : "N/A"}</Labelled>
            <Labelled label="Reporter">{c.employee}</Labelled>
            <Labelled label={c.offenders && c.offenders.length > 1 ? "Offenders" : "Offender"}>{c.offender}</Labelled>
            <Labelled label="Investigator">{c.investigator}</Labelled>
            {c.caseType && <Labelled label="Case Type">{c.caseType}</Labelled>}
            {c.fromQuery && <Labelled label="Created From Query">{c.fromQuery}</Labelled>}
          </div>
        </Card>
        <Card label="Investigator" concept={concept}>
          {assigned ? <>
            <CardHead title="Investigator"><Button type="button" size="sm" {...purpleBtn} onClick={followUp}>Follow Up</Button></CardHead>
            <div className="flex flex-wrap items-center gap-4">
              <Avatar name={c.investigator} size={84} />
              <div className="grid min-w-0 gap-1.5">
                <p className="text-[14px] font-semibold" style={{ color: TEXT }}>{c.investigator}</p>
                {investigator ? <>
                  <p className="text-[10px]" style={{ color: TEXT }}>{investigator.role}</p>
                  <p className={muted} style={{ color: TEXT }}>Department: {investigator.department}</p>
                  <p className={muted} style={{ color: TEXT }}>STAFF ID: {investigator.staffId}</p>
                  <p className={muted} style={{ color: TEXT }}>Employment Date: {investigator.employed}</p>
                </> : <p className={muted} style={{ color: TEXT }}>Profile details for this person are not in the design.</p>}
              </div>
            </div>
          </> : <>
            <CardHead title="Investigator" />
            <div className="grid justify-items-start gap-3">
              <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "assign", caseId: c.id })}>Assign Case To An Investigator</Button>
              <Button type="button" size="sm" variant="outline" className="h-8 text-xs" onClick={() => openDialog({ kind: "assign", caseId: c.id })}>Choose Investigator</Button>
            </div>
          </>}
        </Card>
      </div>

      <div className={two}>
        <PersonCard title="Reporter’s Information" name={c.employee} onFollowUp={followUp} concept={concept} showRecords={false} />
        <PersonCard title={c.offenders && c.offenders.length > 1 ? "Offenders" : "Offender"} name={c.offenders?.[0] ?? c.offender} onFollowUp={followUp} concept={concept} showRecords />
      </div>

      <div className={two}>
        <Card label="Evidences" concept={concept}>
          <CardHead title="Evidences">{assigned && <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "request-evidence", caseId: c.id })}>Request Evidence</Button>}</CardHead>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labelled label="Evidences List">{c.sample ? <ul className="grid gap-1">{EVIDENCES.map((e, i) => <li key={i}><TextLink onClick={() => openDialog({ kind: "evidence", caseId: c.id, index: i })}>{e}</TextLink></li>)}</ul> : "None"}</Labelled>
            <div className="grid content-start gap-3">
              <Labelled label="Evidence Requests">{(c.sample ? EVIDENCE_COUNTS.requests : 0) + c.evidenceRequests.length}</Labelled>
              <Labelled label="Pending Evidences">{(c.sample ? EVIDENCE_COUNTS.pending : 0) + c.evidenceRequests.length}</Labelled>
            </div>
          </div>
        </Card>
        <Card label="Interviews" concept={concept}>
          <CardHead title="Interviews">{assigned && <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "create-interview", caseId: c.id })}>Create Interview</Button>}</CardHead>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labelled label="Interview History">{interviews.length ? <ul className="grid gap-1">{interviews.map(iv => <li key={iv.id}><TextLink onClick={() => openDialog({ kind: "interview", caseId: c.id, interviewId: iv.id })}>{iv.title}</TextLink></li>)}</ul> : "None"}</Labelled>
            <div className="grid content-start gap-3">
              <Labelled label="Interviews Created">{(c.sample ? INTERVIEW_COUNTS.created - 5 : 0) + interviews.length}</Labelled>
              <Labelled label="Pending Interviews">{c.sample ? INTERVIEW_COUNTS.pending : 0}</Labelled>
            </div>
          </div>
        </Card>
      </div>

      <div className={two}>
        <Card label="Recommendations" concept={concept}>
          <CardHead title="Recommendations">{assigned && <Button type="button" size="sm" {...purpleBtn} onClick={() => openDialog({ kind: "take-action", caseId: c.id })}>Take Action</Button>}</CardHead>
          {c.decision ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Labelled label="Disciplinary Penalty">{c.decision.penalty ?? c.decision.otherPenalty ?? "None"}</Labelled>
              <Labelled label="Further Recommendations">{c.decision.recommendation ? `${c.decision.recommendation}${c.decision.title ? `: ${c.decision.title}` : ""}` : "None"}</Labelled>
              <Labelled label="Reason For Decision">{decisionSummary(c.decision)}</Labelled>
            </div>
          ) : c.sample ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Labelled label="Disciplinary Penalty">{RECOMMENDATION.penalty}</Labelled><Labelled label="Applicable Law / Regulation">{RECOMMENDATION.law}</Labelled>
              <Labelled label="Reason For Decision">{RECOMMENDATION.reason}</Labelled><Labelled label="Policy Backing Decision">{RECOMMENDATION.backing}</Labelled>
            </div>
          ) : <p className={muted} style={{ color: TEXT }}>No recommendation yet.</p>}
        </Card>
        <Card label="Follow Ups" concept={concept}>
          <CardHead title="Follow Ups">{assigned && <Button type="button" size="sm" {...purpleBtn} onClick={followUp}>Follow Up</Button>}</CardHead>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labelled label="Follow Up History">{c.followUps.length ? (
              <ul className="grid gap-1">{c.followUps.map(f => <li key={f.id} className="flex justify-between gap-2"><TextLink onClick={() => openDialog({ kind: "follow-up-view", caseId: c.id, followUpId: f.id })}>{f.title}</TextLink><span className="italic">{f.by}</span></li>)}</ul>
            ) : "None"}</Labelled>
            <div className="grid content-start gap-3">
              <Labelled label="Total Follow Ups">{c.followUps.length}</Labelled>
              <Labelled label="Total Findings">{findings}</Labelled>
              <Button type="button" size="sm" className="h-7 w-fit text-[11px]" style={{ background: MAGENTA_LIGHT, color: MAGENTA }} onClick={() => openDialog({ kind: "findings", caseId: c.id })}>View Findings</Button>
            </div>
          </div>
        </Card>
      </div>

      <Card label="Compliance" concept={concept} className={viewMode === "desktop" ? "max-w-[50%]" : ""}>
        <CardHead title="Compliance" />
        {c.sample ? (
          <ul className="grid gap-1.5">{COMPLIANCE.map(([what, when]) => (
            <li key={what} className="flex justify-between gap-3 text-[11px]" style={{ color: TEXT }}>
              <button type="button" className="text-left hover:underline" onClick={() => openDialog({ kind: "follow-up-view", caseId: c.id, followUpId: c.followUps[0]?.id ?? "" })}>{what}</button><span>{when}</span>
            </li>
          ))}</ul>
        ) : <p className={muted} style={{ color: TEXT }}>No compliance entries yet.</p>}
      </Card>
    </div>
  );
}
