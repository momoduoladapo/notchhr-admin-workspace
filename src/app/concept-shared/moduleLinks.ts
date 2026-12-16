// Per-module rows for the profile's "Across NotchHR" section: this person's records in each Concept, with links that
// open the module page narrowed to them (?employee=<id>) or the record itself.
import { grievanceRecordsFor } from "../grievance-concept/records";
import { coursesFor, learnersPath, participantsPath, trainingsFor } from "../learning-development-concept/learningRecords";

export type ModuleRow = { module: string; summary: string; detail?: string; path: string; action: string; items?: Array<{ label: string; meta: string; path: string }> };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function grievanceRow(employeeId: number): ModuleRow[] {
  const records = grievanceRecordsFor(employeeId);
  const kinds = (["incident", "query", "case"] as const).map(k => records.filter(r => r.kind === k).length);
  return [{
    module: "Grievance",
    summary: records.length ? `${plural(kinds[0], "incident", "incidents")} · ${plural(kinds[1], "query", "queries")} · ${plural(kinds[2], "case", "cases")}` : "No incidents, queries or cases involve this person.",
    path: `/grievance/concept/cases?employee=${employeeId}`, action: "Open cases",
    items: records.slice(0, 4).map(r => ({ label: r.title, meta: `${r.role} · ${r.status}`, path: r.path })),
  }];
}

function learningRows(employeeId: number): ModuleRow[] {
  const trainings = trainingsFor(employeeId);
  const courses = coursesFor(employeeId);
  const completed = courses.filter(c => c.status === "Completed").length;
  return [
    { module: "Learning & Development", summary: trainings.length ? plural(trainings.length, "training record", "training records") : "No trainings or training requests.",
      path: participantsPath(employeeId), action: "Open trainings", items: trainings.slice(0, 3).map(t => ({ label: t.title, meta: t.status, path: t.path })) },
    { module: "LMS", summary: courses.length ? `${plural(courses.length, "course", "courses")} · ${completed} completed` : "Not enrolled on any course.",
      path: learnersPath(employeeId), action: "Open courses", items: courses.slice(0, 3).map(c => ({ label: c.title, meta: c.status, path: c.path })) },
  ];
}

export const MODULE_LINKS: Array<(employeeId: number) => ModuleRow[]> = [learningRows, grievanceRow];
