// eNPS Concept results: the quarterly eNPS pulse answered by employees in the directory.
// The responses are the ones workforce.ts `surveyResult` works out (the Dashboard's eNPS card): for each round, the
// employees on record and active on the round's date with at least 90 days' service are invited; an employee answers
// when chance("responded", round, id) < 0.88, and chance("mood", round, id) makes the answer a detractor (< 0.14),
// passive (< 0.42) or promoter. The same rules are applied here per employee so the Overview's global filters
// (department, branch, employment type, job role, cadre and reporting period) can scope every figure.
// Rounds are quarterly from Q1 2024, dated on the last day of the quarter's second month and never after today. This
// gives the Dashboard's own two rounds: "2026-Q3" on 31 Aug 2026 and "2026-Q4" on today.
//
// Confidentiality: which employee gave which answer never leaves this file. Callers get counts only, and a group with
// fewer than MIN_GROUP responses gets no answer counts or score at all (see `tally`).
import { TODAY, chance, daysBetween, earlier, headcountOn, monthEnd, monthStart, statusOn, type Employee } from "../workforce";

/** Smallest number of responses whose answers are shown. ASSUMPTION pending product/HR policy confirmation: a common eNPS
 * anonymity safeguard, not an approved NotchHR business rule. Change this one value if the policy differs. */
export const MIN_GROUP = 5;
export const ANONYMITY_NOTE = `Hidden to protect anonymity (fewer than ${MIN_GROUP} responses; provisional minimum, awaiting policy confirmation)`;

type Answer = "promoter" | "passive" | "detractor";
type Invitation = { employee: Employee; answer: Answer | null };
export type PulseRound = { key: string; label: string; date: string };

const ROUNDS: Array<PulseRound & { invitations: Invitation[] }> = [];
for (let year = 2024; year <= Number(TODAY.slice(0, 4)); year += 1) {
  for (let quarter = 1; quarter <= 4; quarter += 1) {
    if (monthStart(year, (quarter - 1) * 3) > TODAY) continue;
    const key = `${year}-Q${quarter}`;
    const date = earlier(monthEnd(year, (quarter - 1) * 3 + 1), TODAY);
    const invited = headcountOn(date).filter(employee => statusOn(employee, date) === "Active" && daysBetween(employee.joinDate, date) >= 90);
    const invitations = invited.map(employee => {
      if (chance("responded", key, employee.id) >= 0.88) return { employee, answer: null };
      const mood = chance("mood", key, employee.id);
      return { employee, answer: (mood < 0.14 ? "detractor" : mood < 0.42 ? "passive" : "promoter") as Answer };
    });
    ROUNDS.push({ key, label: `Q${quarter} ${year}`, date, invitations });
  }
}

/** Every pulse round, oldest first. */
export const PULSE_ROUNDS: PulseRound[] = ROUNDS.map(({ key, label, date }) => ({ key, label, date }));

export type Tally = {
  invited: number; responses: number; rate: number | null;
  /** True when there are responses but fewer than MIN_GROUP: answer counts and score are withheld (null). */
  hidden: boolean;
  promoters: number | null; passives: number | null; detractors: number | null; score: number | null;
};
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
export const share = (part: number | null, tally: Tally) => (part === null || !tally.responses ? null : pct(part, tally.responses));

function tallyOf(invitations: Invitation[]): Tally {
  const answered = invitations.filter(i => i.answer !== null);
  const responses = answered.length;
  const rate = invitations.length ? pct(responses, invitations.length) : null;
  if (responses === 0 || responses < MIN_GROUP) {
    return { invited: invitations.length, responses, rate, hidden: responses > 0, promoters: null, passives: null, detractors: null, score: null };
  }
  const promoters = answered.filter(i => i.answer === "promoter").length;
  const detractors = answered.filter(i => i.answer === "detractor").length;
  return { invited: invitations.length, responses, rate, hidden: false, promoters, detractors, passives: responses - promoters - detractors, score: Math.round(((promoters - detractors) / responses) * 100) };
}

const roundOf = (key: string) => ROUNDS.find(r => r.key === key);

/** One round's results for the employees `match` keeps. */
export function tally(key: string, match: (employee: Employee) => boolean): Tally {
  return tallyOf((roundOf(key)?.invitations ?? []).filter(i => match(i.employee)));
}

/** One round's results per group (department, branch…), largest group first. Each group follows the anonymity rule. */
export function tallyBy(key: string, match: (employee: Employee) => boolean, groupOf: (employee: Employee) => string): Array<{ name: string; tally: Tally }> {
  const groups = new Map<string, Invitation[]>();
  (roundOf(key)?.invitations ?? []).filter(i => match(i.employee)).forEach(i => {
    const name = groupOf(i.employee) || "Not recorded";
    groups.set(name, [...(groups.get(name) ?? []), i]);
  });
  return [...groups.entries()].map(([name, list]) => ({ name, tally: tallyOf(list) }))
    .sort((a, b) => b.tally.responses - a.tally.responses || b.tally.invited - a.tally.invited || a.name.localeCompare(b.name));
}

/** The round before `key`, if any. */
export const previousRound = (key: string) => { const i = PULSE_ROUNDS.findIndex(r => r.key === key); return i > 0 ? PULSE_ROUNDS[i - 1] : undefined; };
