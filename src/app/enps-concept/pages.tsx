// eNPS Concept pages, built as the Employee Module (master template):
//  - Overview: the Employee Overview order: the global filter band (ConceptFrame), the Summary (Employee KPI cards with
//    the 1 × 8 / 2 × 4 toggle), the Analytics section (a trend row, then a row of four) and activity tables.
//    Scores come from the quarterly eNPS pulse answered by employees in the directory (results.ts, the same responses
//    as the Dashboard's eNPS card), scoped by the filters' people and reporting period. Survey records (the surveys HR
//    created, from the test module's store) are scoped by their date and, for a survey sent to one department,
//    branch, job role or cadre, by that audience.
//  - All Surveys: the All Employees layout: summary cards, the toolbar card (search, Filter button with its grid
//    panel), and the table card with sortable columns and the pager.
// Confidentiality: only totals are shown, and any group with fewer than five responses shows no answers or score.
import { useContext, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, ClipboardList, Frown, Gauge, Hourglass, Info, Meh, Percent, Search, Smile, Trash2, UserCheck, Users, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, EmptyNote, ViewModeContext, usePaged, type SortState } from "../attendance-concept/ui/kit";
import { StatusPill } from "../attendance/attendanceUi";
import { Bars, ChartCard, ChartRow, Composition, OVERVIEW_SCOPE, OverviewSection, SectionHeader, SummarySection, TrendChart, type SummaryKpi } from "../concept-shared/OverviewKit";
import { ListFilters } from "../concept-shared/ListFilters";
import { periodText, type FilterValues, type OverviewFilterState } from "../concept-shared/OverviewFilters";
import { RESPONSE_RATE, RESPONDERS, TOTAL_EMPLOYEES, pendingText, responsesText, surveyDate, useEnps, type RespondentKind, type Survey } from "../enps/enpsData";
import type { EnpsDialog } from "../enps/enpsDialogs";
import { useFacets, type FacetDef, type Selection } from "../volunteering-concept/facets";
import { ANONYMITY_NOTE, MIN_GROUP, PULSE_ROUNDS, previousRound, share, tally, tallyBy, type Tally } from "./results";
import type { GroupKey } from "./dialogs";
import { AnonymityNote, EmptyRow, FOCUS, HeadRow, LEAD, ListPager, Row, SortTH, TD, TEXT, TH, TableCard } from "./ui";

export type OpenRound = (key: string, group?: GroupKey) => void;
const statusOf = (survey: Survey) => (survey.responses > 0 ? "Responded" : "Pending");
const audienceOf = (survey: Survey) => (survey.respondents ? `${survey.respondents.kind}: ${survey.respondents.value}` : "All employees");
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
const TextLink = ({ children, onClick }: { children: string; onClick: () => void }) => <button type="button" onClick={onClick} className={`inline-flex items-center gap-1 rounded text-[12px] font-semibold hover:underline ${FOCUS}`} style={{ color: LEAD }}>{children} <ArrowRight className="size-3.5" aria-hidden="true" /></button>;

/** Survey audience → Overview filter key. */
const FILTER_KEY: Record<RespondentKind, string> = { Branch: "branch", Department: "department", "Job Role": "jobRole", Cadre: "cadre" };
/** A survey is in scope when dated in the period and, if sent to one group, that group is not filtered out. */
export const surveyInScope = (survey: Survey, values: FilterValues, inRange: (iso: string | null) => boolean) => {
  if (!inRange(survey.date)) return false;
  if (!survey.respondents) return true;
  const selected = values[FILTER_KEY[survey.respondents.kind]] ?? [];
  return !selected.length || selected.includes(survey.respondents.value);
};

/** Survey rows: Overview "Recent Surveys" and the All Surveys table. */
function SurveyRows({ surveys, offset = 0, openDialog, sort, onSort, empty, footer }: {
  surveys: Survey[]; offset?: number; openDialog: (d: EnpsDialog) => void; sort?: SortState<SurveySort>; onSort?: (s: SortState<SurveySort>) => void; empty: React.ReactNode; footer?: React.ReactNode;
}) {
  const viewMode = useContext(ViewModeContext);
  const head = (label: string, key: SurveySort, align: "left" | "right" = "left") => sort && onSort ? <SortTH key={key} label={label} sortKey={key} sort={sort} onSort={onSort} align={align} /> : <TH key={key} align={align}>{label}</TH>;
  const titleButton = (s: Survey) => <button type="button" className={`rounded text-left text-[12px] font-semibold hover:underline ${FOCUS}`} style={{ color: LEAD }} onClick={() => openDialog({ kind: "view", id: s.id })}>{s.title}</button>;
  if (viewMode === "mobile") {
    return (
      <div className="overflow-hidden rounded-2xl border border-border" style={{ background: "var(--c-white)" }}>
        {surveys.length === 0 ? <p className="px-4 py-8 text-center text-[12px]" style={{ color: TEXT }}>{empty}</p> : (
          <ul className="grid gap-2 p-3" aria-label="Surveys">
            {surveys.map(s => (
              <li key={s.id} className="grid gap-1.5 rounded-xl border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">{titleButton(s)}<StatusPill tone={s.responses > 0 ? "success" : "warning"}>{statusOf(s)}</StatusPill></div>
                <span className="text-[11px]" style={{ color: TEXT }}>{audienceOf(s)} · Responses {responsesText(s)} · Pending {pendingText(s)} · {surveyDate(s.date)}</span>
                <Button type="button" variant="soft" size="sm" className="h-7 justify-self-start text-[11px]" aria-label={`View ${s.title}`} onClick={() => openDialog({ kind: "view", id: s.id })}>View <ArrowRight /></Button>
              </li>
            ))}
          </ul>
        )}
        {footer}
      </div>
    );
  }
  return (
    <TableCard label="Surveys" minWidth={820} footer={footer}>
      <HeadRow>
        <TH>#</TH>{head("Survey Title", "title")}{head("Sent To", "audience")}{head("Status", "status")}{head("Responses", "responses", "right")}{head("Pending", "pending", "right")}{head("Date Created", "date")}
        <TH align="right">Actions</TH>
      </HeadRow>
      <tbody>
        {surveys.map((s, i) => (
          <Row key={s.id}>
            <TD>{offset + i + 1}</TD>
            <TD>{titleButton(s)}</TD>
            <TD>{audienceOf(s)}</TD>
            <TD><StatusPill tone={s.responses > 0 ? "success" : "warning"}>{statusOf(s)}</StatusPill></TD>
            <TD align="right">{responsesText(s)}</TD>
            <TD align="right">{pendingText(s)}</TD>
            <TD className="whitespace-nowrap">{surveyDate(s.date)}</TD>
            <TD align="right"><Button type="button" variant="ghost" size="sm" className="h-7 text-[11px]" aria-label={`View ${s.title}`} onClick={() => openDialog({ kind: "view", id: s.id })}>View</Button></TD>
          </Row>
        ))}
        {surveys.length === 0 && <EmptyRow columns={8}>{empty}</EmptyRow>}
      </tbody>
    </TableCard>
  );
}

// ─── Overview ─────────────────────────────────────────────────────────────────
export function Overview({ filters, openDialog, openSurveys, openRound }: {
  filters: OverviewFilterState; openDialog: (dialog: EnpsDialog) => void; openSurveys: (selection?: Selection) => void; openRound: OpenRound;
}) {
  const { surveys, insights } = useEnps();
  const period = periodText(filters.range);
  const match = filters.matches;

  const rounds = useMemo(() => PULSE_ROUNDS.filter(r => filters.inRange(r.date)).map(round => ({ round, t: tally(round.key, match) })), [filters, match]);
  const latest = rounds[rounds.length - 1];
  const before = latest ? previousRound(latest.round.key) : undefined;
  const prior = before ? tally(before.key, match) : null;
  const t: Tally | null = latest?.t ?? null;
  const scored = Boolean(t && t.score !== null);
  const scoped = useMemo(() => surveys.filter(s => surveyInScope(s, filters.values, filters.inRange)), [surveys, filters]);
  const awaiting = scoped.filter(s => s.responses === 0).length;
  const sorted = useMemo(() => [...scoped].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")), [scoped]);

  const roundText = latest ? latest.round.label : "No round";
  const withheld = t?.hidden ? "Hidden" : "No data";
  const answerKpi = (label: string, n: number | null, scores: string, icon: React.ElementType, info: string): SummaryKpi => ({
    label, icon, info, value: !t || n === null ? withheld : `${share(n, t)}%`, compare: !t || n === null ? (t?.hidden ? ANONYMITY_NOTE : roundText) : `${n} scored ${scores}`,
    onClick: latest ? () => openRound(latest.round.key) : undefined, action: "Open the round's results by department",
  });
  const kpis: SummaryKpi[] = [
    { label: "Overall ENPS Score", value: t?.score != null ? signed(t.score) : withheld, icon: Gauge,
      compare: t?.score != null ? (prior?.score != null ? `${signed(t.score - prior.score)} vs ${before!.label}` : roundText) : t?.hidden ? ANONYMITY_NOTE : "No pulse round in this period",
      info: "Latest pulse round in the period: % promoters (9–10) minus % detractors (0–6), from -100 to 100. Select the card for the round's results by group.",
      onClick: latest ? () => openRound(latest.round.key) : undefined, action: "Open the round's results by department" },
    { label: "Response Rate", value: t?.rate != null ? `${t.rate}%` : "No data", icon: Percent, compare: t ? `${t.responses} of ${t.invited} invited` : "No pulse round in this period",
      info: "Employees who answered the latest pulse round, out of those invited (active, with at least 90 days' service).", onClick: latest ? () => openRound(latest.round.key) : undefined, action: "Open the round's results by department" },
    { label: "Total Responders", value: t ? t.responses : 0, icon: UserCheck, compare: roundText,
      info: "How many employees answered the latest pulse round. Who answered what is confidential and never shown.", onClick: latest ? () => openRound(latest.round.key) : undefined, action: "Open the round's results by department" },
    { label: "Pulse Rounds", value: rounds.length, icon: CheckCircle2, compare: period,
      info: "Quarterly eNPS pulse rounds closed in the reporting period. Select the card for the latest round's results.", onClick: latest ? () => openRound(latest.round.key) : undefined, action: "Open the latest round's results" },
    answerKpi("Promoters", t?.promoters ?? null, "9–10", Smile, "Share of the latest round's responses that scored 9 or 10."),
    answerKpi("Passives", t?.passives ?? null, "7–8", Meh, "Share of the latest round's responses that scored 7 or 8. Passives are not part of the score."),
    answerKpi("Detractors", t?.detractors ?? null, "0–6", Frown, "Share of the latest round's responses that scored 0 to 6."),
    { label: "Total Surveys", value: scoped.length, icon: ClipboardList, compare: `${awaiting} awaiting responses`,
      info: "Surveys created in the reporting period, for everyone or for a group the filters include. Select the card to open All Surveys.", onClick: () => openSurveys(), action: "Open All Surveys" },
  ];

  const trend = rounds.filter(r => r.t.score !== null).map(r => ({ label: r.round.label, value: r.t.score! }));
  const hiddenRounds = rounds.filter(r => r.t.hidden).length;
  const byGroup = (key: GroupKey) => (latest ? tallyBy(latest.round.key, match, e => String(e[key] ?? "")).map(g => ({ name: g.name, value: g.tally.responses })).filter(g => g.value > 0) : []);
  const pick = (key: string) => (name: string) => filters.setFilter(key, [name]);
  const distribution = t && t.score !== null ? [{ name: "Promoters", value: t.promoters! }, { name: "Passives", value: t.passives! }, { name: "Detractors", value: t.detractors! }] : [];
  const roundEmpty = <p className="py-4 text-[12px]" style={{ color: TEXT }}>{t?.hidden ? ANONYMITY_NOTE : "No pulse round closed in this selection."}</p>;
  const explain = <button type="button" aria-label="How ENPS Score is calculated" className={`rounded-full p-1 ${FOCUS}`} style={{ color: TEXT }} onClick={() => openDialog({ kind: "score" })}><Info className="size-4" /></button>;

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] gap-6 ${OVERVIEW_SCOPE}`}>
      <SummarySection title="eNPS Summary" description={`Latest pulse round in ${period}${latest ? ` (${latest.round.label})` : ""}, and surveys created in the period.`} kpis={kpis} />

      <OverviewSection title="eNPS Analytics" description="The score over time, how the latest round scored, and who took part. Click a bar or slice to filter the page by it."
        info={`Scores count only answers from employees in the filters. Any group with fewer than ${MIN_GROUP} responses shows no answers or score. The ${MIN_GROUP}-response minimum is an assumed anonymity safeguard, pending policy confirmation.`}>
        <ChartRow layout="trend">
          <ChartCard title="ENPS Over Time" description={`eNPS of each quarterly pulse round, ${period}.`}
            info={`The score of each round closed in the reporting period.${hiddenRounds ? ` ${hiddenRounds} round(s) with fewer than ${MIN_GROUP} responses are left out to protect anonymity.` : ""}`}
            action={latest ? <Button type="button" variant="ghost" size="sm" className="h-7 text-[11px]" onClick={() => openRound(latest.round.key)}>Latest round</Button> : undefined}>
            <TrendChart points={trend} valueLabel="eNPS" />
          </ChartCard>
          <ChartCard title="Scores Distribution" description={`${roundText}: promoters, passives and detractors.`} info="Promoters scored 9 or 10, passives 7 or 8, detractors 0 to 6." action={explain}>
            {distribution.length ? <Composition data={distribution} unit={["response", "responses"]} onSelect={() => latest && openRound(latest.round.key)} /> : roundEmpty}
          </ChartCard>
          <ChartCard title="Responses By Department" description={`${roundText}: who answered, by department.`} info="How many employees in each department answered the latest round. Click a department to filter the page by it.">
            <Bars data={byGroup("department")} unit={["response", "responses"]} onSelect={pick("department")} emptyText="No responses in this selection." />
          </ChartCard>
        </ChartRow>
        <ChartRow layout="four">
          <ChartCard title="Participation" description={`${roundText}: invited employees.`} info="Employees invited to the latest round who answered, and those who did not.">
            {t && t.invited ? <Composition data={[{ name: "Answered", value: t.responses }, { name: "Did not answer", value: t.invited - t.responses }]} unit={["employee", "employees"]} onSelect={() => latest && openRound(latest.round.key)} /> : roundEmpty}
          </ChartCard>
          <ChartCard title="Responses By Branch" description={`${roundText}: who answered, by branch.`} info="Click a branch to filter the page by it.">
            <Bars data={byGroup("branch")} unit={["response", "responses"]} onSelect={pick("branch")} emptyText="No responses in this selection." />
          </ChartCard>
          <ChartCard title="Employment Type" description={`${roundText}: who answered, by employment type.`} info="Click a type to filter the page by it.">
            <Composition data={byGroup("category")} unit={["response", "responses"]} onSelect={pick("employmentType")} />
          </ChartCard>
          <ChartCard title="Survey Status" description={`${scoped.length} surveys created in the period.`} info="Surveys with at least one answer, and surveys no one has answered yet. Click to open All Surveys on them.">
            {scoped.length ? <Composition data={[{ name: "Responded", value: scoped.length - awaiting }, { name: "Pending", value: awaiting }]} unit={["survey", "surveys"]} onSelect={name => openSurveys({ status: [name] })} />
              : <p className="py-4 text-[12px]" style={{ color: TEXT }}>No surveys created in this selection.</p>}
          </ChartCard>
        </ChartRow>
      </OverviewSection>

      <section aria-label="Pulse rounds">
        <SectionHeader title="Pulse Rounds" description={`Each quarterly round closed in ${period}, for employees in the filters. Select a round for its results by group.`}
          info={`Totals only. A round with fewer than ${MIN_GROUP} responses in this selection shows no answers or score.`} />
        <TableCard label="Pulse rounds" minWidth={860}>
          <HeadRow>{["Round", "Closed On", "Invited", "Responses", "Response Rate", "Promoters", "Passives", "Detractors", "eNPS"].map((h, i) => <TH key={h} align={i > 1 ? "right" : "left"}>{h}</TH>)}<TH align="right">Actions</TH></HeadRow>
          <tbody>
            {[...rounds].reverse().map(({ round, t: r }) => (
              <Row key={round.key}>
                <TD className="font-semibold">{round.label}</TD>
                <TD className="whitespace-nowrap">{surveyDate(round.date)}</TD>
                <TD align="right">{r.invited}</TD>
                <TD align="right">{r.responses}</TD>
                <TD align="right">{r.rate === null ? "–" : `${r.rate}%`}</TD>
                {r.score === null
                  ? <td colSpan={4} className="px-3 py-2 text-right">{r.hidden ? <AnonymityNote /> : <span className="text-[11px]" style={{ color: TEXT }}>No responses</span>}</td>
                  : <>
                      <TD align="right">{share(r.promoters, r)}%</TD>
                      <TD align="right">{share(r.passives, r)}%</TD>
                      <TD align="right">{share(r.detractors, r)}%</TD>
                      <TD align="right"><strong>{signed(r.score)}</strong></TD>
                    </>}
                <TD align="right"><Button type="button" variant="ghost" size="sm" className="h-7 text-[11px]" aria-label={`View results for ${round.label}`} onClick={() => openRound(round.key)}>View</Button></TD>
              </Row>
            ))}
            {rounds.length === 0 && <EmptyRow columns={10}>No pulse round closed in {period}. Rounds run quarterly from Q1 2024.</EmptyRow>}
          </tbody>
        </TableCard>
      </section>

      <ChartRow layout="two">
        <section aria-label="Recent surveys" className="min-w-0">
          <SectionHeader title="Recent Surveys" description="The latest surveys created in this selection. Select one to see its questions and response totals." action={<TextLink onClick={() => openSurveys()}>View all</TextLink>} />
          <SurveyRows surveys={sorted.slice(0, 8)} openDialog={openDialog}
            empty={<>No surveys created in {period}. The sample surveys are dated Feb–Mar 2023: set the reporting period to early 2023 to see them here, or open All Surveys.</>} />
        </section>
        <section aria-label="Actionable insights" className="min-w-0">
          <SectionHeader title="Actionable Insights" description="Steps to take, based on what employees said. Not tied to a period or group." action={<Button type="button" size="sm" variant="soft" onClick={() => openDialog({ kind: "add-insight" })}>Add Insight</Button>} />
          <Card>
            {insights.length === 0 ? <EmptyNote>No insights.</EmptyNote> : (
              <ul className="divide-y divide-border">
                {insights.map(insight => <li key={insight.id} className="flex items-center justify-between gap-2 py-2 text-[12px]" style={{ color: TEXT }}><span className="min-w-0 break-words">{insight.text}</span><Button type="button" variant="ghost" size="sm" className="size-7 flex-shrink-0 p-0 text-[var(--s-error)]" aria-label={`Delete insight: ${insight.text}`} onClick={() => openDialog({ kind: "delete-insight", id: insight.id })}><Trash2 className="size-4" /></Button></li>)}
              </ul>
            )}
          </Card>
        </section>
      </ChartRow>
    </div>
  );
}

// ─── All Surveys ──────────────────────────────────────────────────────────────
type SurveySort = "title" | "audience" | "status" | "responses" | "pending" | "date";
const FACETS: FacetDef[] = [{ key: "status", label: "Status" }, { key: "audience", label: "Sent To" }, { key: "date", label: "Date Created", kind: "date" }];
const pickFacet = (survey: Survey, key: string) => (key === "status" ? statusOf(survey) : key === "audience" ? audienceOf(survey) : survey.date ?? "");
const SORT_VALUE: Record<SurveySort, (s: Survey) => string | number> = {
  title: s => s.title.toLowerCase(), audience: s => audienceOf(s), status: s => statusOf(s), responses: s => s.responses, pending: s => s.pending ?? -1, date: s => s.date ?? "",
};

export function SurveysPage({ openDialog, onFacet }: { openDialog: (dialog: EnpsDialog) => void; onFacet: (selection: Selection) => void }) {
  const { surveys } = useEnps();
  const faceted = useFacets(surveys, FACETS, pickFacet);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [size, setSize] = useState(20);
  const [sort, setSort] = useState<SortState<SurveySort>>({ key: "date", direction: "desc" });
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const found = faceted.filter(s => (!term || s.title.toLowerCase().includes(term)) && (!date || s.date === date));
    const value = SORT_VALUE[sort.key];
    // Keep the store's order (newest first) for ties; surveys without a date go last when sorting by date.
    return found.map((s, i) => ({ s, i })).sort((a, b) => {
      if (sort.key === "date" && !a.s.date !== !b.s.date) return a.s.date ? -1 : 1;
      const x = value(a.s), y = value(b.s);
      const cmp = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return (sort.direction === "asc" ? cmp : -cmp) || a.i - b.i;
    }).map(({ s }) => s);
  }, [faceted, search, date, sort]);
  const paged = usePaged(rows, size, JSON.stringify([search, date, size, sort, faceted.length]));
  const responded = surveys.filter(s => s.responses > 0).length;
  const kpis: SummaryKpi[] = [
    { label: "Total Surveys", value: surveys.length, icon: ClipboardList, info: "Every survey created, including the sample surveys.", onClick: () => onFacet({}), action: "Show every survey" },
    { label: "Total Responded", value: responded, icon: UserCheck, info: "Surveys with at least one answer.", onClick: () => onFacet({ status: ["Responded"] }), action: "Show surveys with answers" },
    { label: "Total Pending", value: surveys.length - responded, icon: Hourglass, info: "Surveys no one has answered yet.", onClick: () => onFacet({ status: ["Pending"] }), action: "Show surveys with no answers" },
    { label: "Total Employees", value: TOTAL_EMPLOYEES, icon: Users, compare: "Sample survey data", info: "Employees in the sample survey data the surveys were sent to. It is separate from the employee directory the Overview's pulse scores use." },
    { label: "Total Responders", value: RESPONDERS, icon: UserCheck, compare: "Sample survey data", info: "Employees in the sample survey data who answered. Select the card to see who took part (not what they answered).", onClick: () => openDialog({ kind: "respondents" }), action: "View respondents" },
    { label: "Response Rate", value: `${RESPONSE_RATE}%`, icon: Percent, compare: `${RESPONDERS} of ${TOTAL_EMPLOYEES}`, info: "Sample survey data: employees who answered, out of those asked." },
  ];
  const filtered = Boolean(search.trim() || date);

  return (
    <>
      <SummarySection title="Survey Summary" description="Every survey HR has created. Employee and responder figures are from the sample survey data." kpis={kpis} />
      {/* All Employees toolbar card (search and date), then the Filter button and its grid panel (ListFilters). */}
      <div className="flex flex-shrink-0 flex-wrap items-center gap-2 rounded-xl border border-border p-2" style={{ background: "var(--c-white)" }}>
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-border px-3 py-1.5" style={{ background: "var(--c-white)" }}>
          <Search size={13} style={{ color: TEXT, flexShrink: 0 }} aria-hidden="true" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search surveys by title…" aria-label="Search"
            className="min-w-0 flex-1 bg-transparent text-[11px] outline-none" style={{ color: TEXT, fontFamily: "Poppins" }} />
          {search && <button type="button" className={`rounded ${FOCUS}`} aria-label="Clear search" onClick={() => setSearch("")}><X size={11} style={{ color: TEXT }} /></button>}
        </div>
        <label className="flex items-center gap-2 text-[10px]" style={{ color: TEXT }}>
          By Date
          <Input type="date" value={date} onChange={e => setDate(e.target.value)} aria-label="By Date" title="By Date" className="h-8 w-40 text-[11px]" />
        </label>
        {filtered && <Button type="button" variant="ghost" size="sm" className="h-8 text-[11px]" onClick={() => { setSearch(""); setDate(""); }}>Clear</Button>}
        <span className="ml-auto px-1 text-[11px]" style={{ color: TEXT }} aria-live="polite">{rows.length} of {surveys.length} surveys</span>
      </div>
      <ListFilters />
      <SurveyRows surveys={paged.rows} offset={paged.offset} openDialog={openDialog} sort={sort} onSort={setSort}
        empty="No surveys found."
        footer={<ListPager page={paged.page} pages={paged.pages} total={paged.total} offset={paged.offset} shown={paged.rows.length} setPage={paged.setPage} size={size} setSize={setSize} noun="surveys" />} />
    </>
  );
}
