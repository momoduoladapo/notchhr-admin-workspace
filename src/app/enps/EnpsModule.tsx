// NotchHR eNPS module at /enps: the Figma eNPS design (file section 158:20647) for the Admin Workspace. Two pages, as
// in the source menu: Dashboard and Surveys. It uses the Employee navigation shell and the shared module components,
// like Attendance, Events, Volunteering and Confirmation.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { BriefcaseBusiness, ChevronRight, ClipboardList, Info, LayoutDashboard, Search, Trash2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { C, type ViewMode } from "../tokens";
import { EmptyState, Surface, TablePagination, usePagination } from "../attendance/attendanceUi";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { EventsFrame } from "../events/eventsUi";
import { ENPS_SCORE, NO_FILTERS, RESPONDENT_KINDS, RESPONDERS, RESPONSE_RATE, TOTAL_EMPLOYEES, TREND_YEARS, filterSurveys, filtersActive, pendingText, responsesText, surveyDate, useEnps, type EnpsFilters, type Survey } from "./enpsData";
import { EnpsDialogs, type EnpsDialog } from "./enpsDialogs";
import { AdvancedFiltersLink, DistributionBars, FilterRow, PeriodSelects, TrendChart, useSurveyList } from "./enpsUi";
import { PINK } from "./questions";

export type EnpsPage = "dashboard" | "surveys";
export const ENPS_NAV: Array<NavigationItem & { id: EnpsPage }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "surveys", label: "Surveys", icon: ClipboardList },
];
export const enpsPageFromPath = (path: string): EnpsPage => (path.split("/").filter(Boolean)[1] === "surveys" ? "surveys" : "dashboard");

const TEXT = C.tertiary400;
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
type PageProps = { viewMode: ViewMode; filters: EnpsFilters; openDialog: (dialog: EnpsDialog) => void };
const Title = ({ children }: { children: string }) => <h2 className="text-[13px] font-bold" style={{ color: TEXT }}>{children}</h2>;
const CreateSurvey = ({ openDialog }: Pick<PageProps, "openDialog">) => <Button type="button" size="sm" className="h-8 text-xs" onClick={() => openDialog({ kind: "options" })}>Create Survey</Button>;

function SurveyRows({ surveys, offset = 0, openDialog }: { surveys: Survey[]; offset?: number; openDialog: PageProps["openDialog"] }) {
  return (
    <div className="overflow-x-auto">
      <Table style={{ minWidth: 680 }}>
        <TableHeader><TableRow>{["#", "Survey Title", "Responses", "Pending", "Date Created", ""].map((h, i) => <TableHead key={h} className={`text-[10px] ${i === 0 ? "w-10 px-3" : ""}`}>{h || <span className="sr-only">View</span>}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {surveys.map((survey, index) => (
            <TableRow key={survey.id} className="cursor-pointer" onClick={() => openDialog({ kind: "view", id: survey.id })}>
              <TableCell className="px-3 text-[10px]">{offset + index + 1}</TableCell>
              <TableCell className="text-[10px] font-semibold">{survey.title}</TableCell>
              <TableCell className="text-[10px]">{responsesText(survey)}</TableCell>
              <TableCell className="text-[10px]">{pendingText(survey)}</TableCell>
              <TableCell className="text-[10px]">{surveyDate(survey.date)}</TableCell>
              <TableCell className="w-10 text-right"><button type="button" aria-label={`View ${survey.title}`} className={`rounded p-1 ${FOCUS}`} style={{ color: TEXT }} onClick={event => { event.stopPropagation(); openDialog({ kind: "view", id: survey.id }); }}><ChevronRight className="size-4" /></button></TableCell>
            </TableRow>
          ))}
          {surveys.length === 0 && <TableRow><TableCell colSpan={6} className="p-0"><EmptyState message="No surveys found" /></TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ viewMode, filters, openDialog }: PageProps) {
  const { surveys, insights } = useEnps();
  const [year, setYear] = useState(2023);
  // The sample has figures for the whole company only, so a filtered score or rate is not known.
  const empty = filtersActive(filters);
  const rows = filterSurveys(surveys, filters);
  const desktop = viewMode === "desktop";
  const info = (label: string) => <button type="button" aria-label={label} className={`rounded-full ${FOCUS}`} onClick={() => openDialog({ kind: "score" })}><Info className="size-4" /></button>;
  return (
    <>
      <div className="grid gap-4" style={{ gridTemplateColumns: desktop ? "minmax(0,2fr) minmax(0,3fr) minmax(0,4fr)" : viewMode === "tablet" ? "repeat(2,minmax(0,1fr))" : "minmax(0,1fr)" }}>
        <section className="flex min-h-36 flex-col justify-between rounded-xl p-4 text-white" style={{ background: "#440f7c" }}>
          <div className="flex items-center justify-between gap-2"><h2 className="text-[13px] font-medium">Overall ENPS Score</h2>{info("How ENPS Score is calculated")}</div>
          <strong className={`text-right font-semibold leading-none ${empty ? "text-2xl" : "text-5xl"}`} data-enps="score">{empty ? "No data" : ENPS_SCORE}</strong>
        </section>
        <Surface variant="overview">
          <Title>Response Rate</Title>
          <div className="mt-3 flex items-stretch justify-between gap-4">
            <span className="flex min-h-20 min-w-32 items-center justify-center rounded-lg px-3 text-4xl font-semibold text-white" style={{ background: PINK }} data-enps="rate">{empty ? <span className="text-lg">No data</span> : `${RESPONSE_RATE}%`}</span>
            <dl className="grid content-center gap-2 text-right" style={{ color: TEXT }}>
              <div className="flex flex-col-reverse"><dt className="text-[11px]">Total Surveys</dt><dd className="text-sm font-semibold">{rows.length}</dd></div>
              <button type="button" className={`flex flex-col-reverse rounded text-right hover:underline ${FOCUS}`} aria-label={empty ? "Total Responders: no data" : `Total Responders: ${RESPONDERS}. View Respondents`} disabled={empty} onClick={() => openDialog({ kind: "respondents" })}><span className="text-[11px]">Total Responders</span><span className="text-sm font-semibold">{empty ? "No data" : RESPONDERS}</span></button>
            </dl>
          </div>
        </Surface>
        <Surface variant="overview" className={viewMode === "tablet" ? "col-span-2" : ""}>
          <div className="mb-2 flex items-center justify-between gap-2" style={{ color: TEXT }}><Title>Scores Distribution (%)</Title>{info("How the scores distribution is calculated")}</div>
          <DistributionBars empty={empty} />
        </Surface>
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: desktop ? "minmax(0,2fr) minmax(0,1fr)" : "minmax(0,1fr)" }}>
        <Surface variant="overview">
          <div className="mb-4 flex items-center justify-between gap-2"><Title>ENPS Over Time</Title>
            <Select value={String(year)} onValueChange={value => setYear(Number(value))}><SelectTrigger size="sm" className="w-24 text-xs" aria-label="ENPS Over Time year"><SelectValue /></SelectTrigger><SelectContent>{TREND_YEARS.map(y => <SelectItem key={y} value={String(y)} className="text-xs">{y}</SelectItem>)}</SelectContent></Select>
          </div>
          <TrendChart year={year} />
        </Surface>
        <Surface variant="overview">
          <div className="mb-2 flex items-center justify-between gap-2"><Title>Actionable Insights</Title><Button type="button" size="sm" variant="soft" className="h-8 text-xs" onClick={() => openDialog({ kind: "add-insight" })}>Add Insight</Button></div>
          <ul className="max-h-72 overflow-y-auto">
            {insights.map(insight => <li key={insight.id} className="flex items-center justify-between gap-2 border-b border-border py-1.5 text-[11px]" style={{ color: TEXT }}><span className="min-w-0 break-words">{insight.text}</span><button type="button" aria-label={`Delete insight: ${insight.text}`} className={`flex-shrink-0 rounded p-0.5 text-[var(--s-error)] ${FOCUS}`} onClick={() => openDialog({ kind: "delete-insight", id: insight.id })}><Trash2 className="size-4" /></button></li>)}
            {insights.length === 0 && <li><EmptyState message="No insights" /></li>}
          </ul>
        </Surface>
      </div>
      <Surface>
        <div className="mb-3 flex items-center justify-between gap-2"><Title>Recent Surveys</Title><CreateSurvey openDialog={openDialog} /></div>
        <SurveyRows surveys={rows.slice(0, 8)} openDialog={openDialog} />
      </Surface>
    </>
  );
}

// ─── All Surveys ──────────────────────────────────────────────────────────────
function Surveys({ viewMode, filters, openDialog }: PageProps) {
  const { surveys } = useEnps();
  const list = useSurveyList(filterSurveys(surveys, filters));
  const pagination = usePagination(list.rows, list.size);
  const { setPage } = pagination;
  useEffect(() => setPage(1), [list.resetKey, setPage]);
  const shown = filterSurveys(surveys, filters);
  const mobile = viewMode === "mobile";
  const totals: Array<[string, string | number]> = [["Total Surveys", shown.length], ["Total Responded", shown.filter(s => s.responses > 0).length], ["Total Pending", shown.filter(s => s.responses === 0).length], ["Total Employees", TOTAL_EMPLOYEES], ["Response Rate", filtersActive(filters) ? "No data" : `${RESPONSE_RATE}%`]];
  return (
    <Surface>
      <div className="mb-4 flex items-center justify-between gap-2"><Title>All Surveys</Title><CreateSurvey openDialog={openDialog} /></div>
      <dl className="mb-4 grid gap-4 border-b border-border pb-4" style={{ gridTemplateColumns: viewMode === "desktop" ? "repeat(5,minmax(0,1fr))" : viewMode === "tablet" ? "repeat(3,minmax(0,1fr))" : "repeat(2,minmax(0,1fr))" }}>
        {totals.map(([label, value]) => (
          <div key={label} className="flex items-center gap-2" style={{ color: TEXT }}><span className="flex size-10 flex-shrink-0 items-center justify-center rounded-full bg-muted" aria-hidden="true"><BriefcaseBusiness className="size-5" style={{ color: "#7367f0" }} /></span><div className="flex flex-col-reverse"><dt className="text-[11px]">{label}</dt><dd className="text-sm font-semibold">{value}</dd></div></div>
        ))}
      </dl>
      <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={event => { event.preventDefault(); list.apply(); }}>
        <Select value={String(list.size)} onValueChange={value => list.setSize(Number(value))}><SelectTrigger size="sm" className="w-20 text-xs" aria-label="Rows per page"><SelectValue /></SelectTrigger><SelectContent>{[10, 20, 50].map(n => <SelectItem key={n} value={String(n)} className="text-xs">{n}</SelectItem>)}</SelectContent></Select>
        <Select value={list.order} onValueChange={value => list.setOrder(value as "Recent" | "Oldest")}><SelectTrigger size="sm" className="w-28 text-xs" aria-label="Order"><SelectValue /></SelectTrigger><SelectContent>{["Recent", "Oldest"].map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent></Select>
        <div className={`relative ${mobile ? "w-full" : "min-w-48 flex-1"}`}><Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: TEXT }} /><Input value={list.draft.search} onChange={e => list.setDraft({ ...list.draft, search: e.target.value })} placeholder="Search" aria-label="Search" className="h-8 pl-9 text-xs" /></div>
        <Input type="date" value={list.draft.date} onChange={e => list.setDraft({ ...list.draft, date: e.target.value })} aria-label="By Date" title="By Date" className="h-8 w-40 text-xs" />
        <Button type="submit" size="sm" variant="soft" className="h-8 text-xs">Filter</Button>
      </form>
      <SurveyRows surveys={pagination.pageRows} offset={pagination.offset} openDialog={openDialog} />
      <TablePagination pagination={pagination as never} viewMode={viewMode} />
    </Surface>
  );
}

// ─── Module ───────────────────────────────────────────────────────────────────
export function EnpsModule({ page, onPageChange, viewMode: previewViewMode, navigationPreference, navigationControl }: {
  page: EnpsPage; onPageChange: (page: EnpsPage) => void; viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const routerNavigate = useNavigate();
  const [dialog, setDialog] = useState<EnpsDialog>(null);
  const [filters, setFilters] = useState<EnpsFilters>(NO_FILTERS);
  const filtered = RESPONDENT_KINDS.some(kind => filters[kind]);
  const navigate = (id: string) => onPageChange(id as EnpsPage);
  const props: PageProps = { viewMode, filters, openDialog: setDialog };
  const actions = filtered ? <CreateSurvey openDialog={setDialog} /> : <><AdvancedFiltersLink onClick={() => setDialog({ kind: "filters" })} /><PeriodSelects filters={filters} setFilters={setFilters} /></>;
  return (
    <EmployeeNavigationShell preference={navigationPreference} activeItem={page} onNavigate={navigate} viewMode={viewMode} items={ENPS_NAV} menuLabel="ENPS">
      <EventsFrame
        crumbs={[{ label: "Dashboard", onClick: () => routerNavigate("/dashboard") }, { label: "ENPS" }]}
        title="ENPS - Employee Net Promoter Score" actions={actions} viewMode={viewMode} navigationControl={navigationControl}
        description="Sample data: 15 surveys and 128 employees. It is separate from your employee records."
        horizontalNavigation={navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={page} onNavigate={navigate} items={ENPS_NAV} /> : null}>
        {filtered && <FilterRow filters={filters} setFilters={setFilters} />}
        {page === "dashboard" ? <Dashboard {...props} /> : <Surveys {...props} />}
      </EventsFrame>
      <EnpsDialogs dialog={dialog} setDialog={setDialog} onFilter={next => setFilters({ ...filters, ...next })} />
    </EmployeeNavigationShell>
  );
}
