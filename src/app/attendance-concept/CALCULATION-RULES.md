# NotchHR Attendance Concept Prototype: calculation rules

Frontend-only presentation prototype. Attendance activity is **simulated**; employees come from the read-only NotchHR workforce records (`src/app/workforce.ts`). The thresholds below are **illustrative defaults that need HR / management confirmation**. They are not approved company policies, and can be changed in the prototype under **Thresholds**.

> Prototype: changes are kept in this browser only and are not saved to any NotchHR system.

## 1. Data and snapshot

| Item | Value |
| --- | --- |
| Workforce | Every current employee in `workforce.ts` (Fulltime and Outsourced), counted from the records rather than a fixed number |
| Demonstration period | 1 Sep 2026 – 25 Nov 2026 |
| Snapshot | 25 Nov 2026, 14:30 Africa/Lagos (fixed, so demonstrations repeat exactly) |
| Approved leave | From the master leave records (`LEAVE_RECORDS`, status Approved only). Leave dates are inclusive. |
| Public holidays | From the master list (`PUBLIC_HOLIDAYS`); 1 Oct 2026 falls in the period, 25–26 Dec in the planner's weeks. |
| Simulated | Shift assignments and changes, one-day swaps and changes, clock-in sessions, behaviour profiles, corrections. Seeded and deterministic (`data/generate.ts`). |

Shift patterns (`data/shifts.ts`): Day 08:00–17:00 and Day 09:00–18:00 (Mon–Fri, 60 min unpaid break, 8 net hours), Early 06:00–14:00 (Mon–Fri, 30 min, 7.5 h), Overnight 22:00–07:00 (Mon–Fri starts, 60 min, 8 h), and a 4-on/2-off rota 07:00–19:00 (60 min, 11 h).

## 2. One status per employee per day, in this order (`calc/dayStatus.ts`)

1. **Not employed**: before the join date, on or after the exit date, or from the date an employee became inactive. Excluded from every figure.
2. **Unscheduled**: no shift assignment covers the date. Excluded from attendance denominators. Any work is recorded as *unscheduled work*; no lateness, overtime or undertime is calculated.
3. **Public holiday**: not expected. Any work is *holiday work*.
4. **Rest day** (the shift pattern has no shift that day, including a swapped-away day): not expected. Any work is *rest-day work*.
5. **Approved full-day leave** on a working day: not expected, shown as **On leave**. Pending or declined leave never excuses an absence.
6. **Scheduled working day**:
   - Past day, no session: **Absent** (unless a prototype correction excused it: **Excused**, see §6).
   - First clock-in at or before start + grace: **On time**; later: **Late**.
   - Today, no session: **Not yet due** before start + grace, **Not clocked in** after it. Today is never a historical absence.

## 3. Hours and sessions

- **Worked hours** = the sum of completed sessions (clock-out − clock-in).
- **Breaks** = the gaps between consecutive sessions. They are not working time.
- An **open session** (no clock-out) adds **zero** hours until corrected. While a day has an open session, early departure, overtime and undertime are not calculated, because they would be misleading.
- **Scheduled net hours** = shift end − shift start − unpaid break.
- **Overnight**: sessions and hours belong to the date the shift started; times after midnight are shown as `07:00 (+1)`.
- Assumption (illustrative): a person who works through the unpaid break without clocking out records the full session as worked time. No automatic break deduction is applied.

## 4. Flags (independent of the status; a day can carry several)

| Flag | Rule | Default |
| --- | --- | --- |
| Late | first clock-in > start + grace. **Lateness minutes are counted from the scheduled start.** | grace 10 min |
| Early departure | last clock-out < end − threshold (complete days only) | 10 min |
| Overtime | worked − scheduled net > threshold → the whole difference. On a holiday or rest day the scheduled net is 0, so the full worked time counts. Never for unscheduled staff. | 30 min |
| Undertime | scheduled net − worked > threshold → the whole difference (attended scheduled days only) | 30 min |
| Missing clock-out | an open session on a past day, or today more than the threshold after the scheduled end | 4 h |
| Unscheduled / holiday / rest-day work | any session on those days | n/a |

A day becomes **final** (no longer changes) when it is in the past, or today once the shift has ended and no session is open.

## 5. Rates (historical days only, up to 24 Nov) (`calc/metrics.ts`)

- **Expected** = scheduled, employed working days that are not holidays, rest days, approved leave or excused absences.
- **Expected = On time + Late + Absent**, always, for any period and any filter.
- Attendance rate = (On time + Late) ÷ Expected × 100
- Punctuality rate = On time ÷ (On time + Late) × 100
- Absence rate = Absent ÷ Expected × 100
- Average working hours = completed working hours ÷ completed attendance days (On time / Late days with no open session)
- Average lateness = total lateness minutes ÷ late arrivals
- A zero denominator shows "—", never NaN, Infinity or 0%.
- Today: Expected today = On time + Late + Not clocked in + Not yet due. Reported separately from the historical period.
- On leave, Excused, Public holiday, Rest day and Unscheduled are counted separately and never inflate Expected.

Filters: period, department, branch and employment type define the population for every figure. The **status filter narrows record lists** (register rows, calendar highlighting). Rates and charts always use every status so that they still reconcile.

## 6. Simulated corrections and planner changes (`calc/engine.ts`)

Corrections are stored as an ordered list and folded over the raw sessions. Every figure is then recalculated; figures are never edited directly. Undo removes the correction(s) and recalculates.

| Correction | Effect |
| --- | --- |
| Add missing clock-out | closes the open session at the given time |
| Adjust clock-in / clock-out | changes that session's time |
| Add attendance session | adds a session (for a day recorded as absent in error) |
| Excuse absence | the day becomes **Excused**: it leaves Expected and Absent together |
| Acknowledge exception | marks the exception reviewed; no figure changes |
| Shift planner change | changes a future day's shift; applies only after 25 Nov, so history is never rewritten |

A reason (at least 5 characters) is required for every correction and is kept in the history.

## 7. Exceptions and severity

| Exception | Severity |
| --- | --- |
| Absence, Missing clock-out, Overnight shift running into the next shift | High |
| Late arrival > 30 min, Early departure, Undertime, Shift during approved leave, Missing rest day | Medium |
| Late arrival ≤ 30 min, Overtime, Unscheduled work, Shift on a public holiday | Low |

## 8. Shift conflicts (`calc/conflicts.ts`)

- **Overlap / overnight crossing**: a shift ends after the next day's shift starts.
- **Shift during approved leave** and **Shift on public holiday**: only where a shift was explicitly placed by a swap, change or planner change (a pattern day under leave is simply leave).
- **Missing rest day**: more than 6 consecutive working days.
- **No shift assignment** (planner only): an employee with no applicable assignment in the week.

## 9. Assumptions not established by company policy (illustrative)

- Half-day and partial-day leave do not exist in the master leave records. If introduced, they would reduce the day's scheduled net hours proportionally; not modelled.
- Excused absences are treated like authorised leave (outside Expected).
- Overtime above the threshold counts the whole difference, not just the part above the threshold.
- Inactive employees are treated as not employed from their inactive date.

## 10. Verification

`checks/integrity.ts` recomputes statuses, hours, lateness, overtime and undertime independently from the raw records and asserts reconciliation, breakdown totals, leave and unscheduled rules, session maths, Shift Report = table = Timeline, CSV = table, corrections, undo and planner isolation. It runs in the test runner and from **Insights › Run data checks**.
