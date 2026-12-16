// Create / Edit Shift Template in the Test environment. It uses the approved Concept wizard (Pattern Details, Shift
// Blocks, Policy Settings) with the same design, fields, labels and validation, and saves to the Test environment's
// own store (attendanceData), never to the Concept's records. The Test store keeps one start and end time per
// template, so they are taken from the first work day's shift block; the full wizard entries are kept with the
// template so Edit reopens them. "Who is the template for?" offers the Test's shift blocks (Attendance Settings).
import { useAttendance, localIsoToday, type ShiftTemplate } from "./attendanceData";
import { PageFrame } from "./attendanceUi";
import type { ViewMode } from "../tokens";
import { ShiftTemplateWizard, blankTemplate } from "../attendance-concept/pages/CreateShiftTemplate";
import { ALL_EMPLOYEES, WEEKDAY_ORDER, type ScheduleTemplate } from "../attendance-concept/state/shiftSetup";

/** A Test template as wizard entries (templates made before the wizard get Monday to Friday at their times). */
export function toSchedule(template: ShiftTemplate): ScheduleTemplate {
  if (template.wizard) return { ...template.wizard, id: template.id, name: template.name };
  const base = blankTemplate(template.id);
  const days = [1, 2, 3, 4, 5];
  return {
    ...base, name: template.name, type: template.type === "Call-in" ? "Rotational" : "Regular",
    appliesTo: template.shiftFor === "Shift Block" && template.categoryName ? template.categoryName : ALL_EMPLOYEES,
    workDays: days, times: Object.fromEntries(days.map(day => [day, { start: template.start, end: template.end }])), createdAt: template.createdAt,
  };
}

/** Wizard entries as a Test template. Rotational patterns are the Test's call-in shifts. */
export function fromSchedule(schedule: ScheduleTemplate, existing: ShiftTemplate | null): ShiftTemplate {
  const first = WEEKDAY_ORDER.find(day => schedule.workDays.includes(day));
  const times = first === undefined ? { start: "", end: "" } : schedule.times[first];
  const block = schedule.appliesTo !== ALL_EMPLOYEES;
  return {
    id: schedule.id, name: schedule.name, type: schedule.type === "Rotational" ? "Call-in" : "Regular",
    shiftFor: block ? "Shift Block" : "Employees", categoryName: block ? schedule.appliesTo : "",
    start: times.start, end: times.end, createdAt: existing?.createdAt ?? localIsoToday(), wizard: schedule,
  };
}

export function TestShiftTemplatePage({ template, onDone, viewMode, onModuleHome, navigationControl, horizontalNavigation }: {
  template: ShiftTemplate | null; onDone: () => void; viewMode: ViewMode; onModuleHome: () => void; navigationControl?: React.ReactNode; horizontalNavigation?: React.ReactNode;
}) {
  const { state, update } = useAttendance();
  const title = template ? "Edit Shift Template" : "Create Shift Template";
  return (
    <PageFrame crumb="Shift Management" onModuleHome={onModuleHome} title={title} description="Set the schedule pattern, its shift blocks and its attendance policies." viewMode={viewMode} navigationControl={navigationControl} horizontalNavigation={horizontalNavigation}>
      <ShiftTemplateWizard viewMode={viewMode} editing={template ? toSchedule(template) : null}
        appliesToOptions={[ALL_EMPLOYEES, ...state.settings.shiftBlockNames]} draftKey={`test-shift-template:${template?.id ?? "new"}`}
        nameTaken={(name, id) => state.templates.some(item => item.id !== id && item.name.trim().toLowerCase() === name.toLowerCase())}
        isExisting={id => state.templates.some(item => item.id === id)}
        onSave={schedule => {
          const existing = state.templates.find(item => item.id === schedule.id) ?? null;
          const saved = fromSchedule(schedule, existing);
          update("templates", current => current.some(item => item.id === saved.id) ? current.map(item => item.id === saved.id ? saved : item) : [saved, ...current]);
        }}
        onDone={onDone} />
    </PageFrame>
  );
}
