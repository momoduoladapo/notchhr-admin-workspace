/** One step in a cadre. A step can sit under a level (for example "Entry Level"); levels are optional. */
export type CadreStep = {
  id: string;
  name: string;
  level: string;
};

export type CadreRecord = {
  id: string;
  name: string;
  /** Seniority. No two cadres share the same value. */
  level: number;
  /** Always the number of `steps`; kept for records saved before individual steps existed. */
  numberOfSteps: number;
  createdAt: string;
  steps: CadreStep[];
};

/** Numbered steps for cadres that only recorded how many steps they had. */
const numberedSteps = (cadreId: string, count: number): CadreStep[] =>
  Array.from({ length: Math.max(0, Math.floor(count)) }, (_, index) => ({ id: `${cadreId}-step-${index + 1}`, name: `Step ${index + 1}`, level: "" }));

const cadre = (id: string, name: string, level: number, numberOfSteps: number, createdAt: string): CadreRecord =>
  ({ id, name, level, numberOfSteps, createdAt, steps: numberedSteps(id, numberOfSteps) });

export const DEFAULT_CADRES: CadreRecord[] = [
  cadre("executive-cadre", "Executive Cadre", 1, 5, "Nov 11, 2026"),
  cadre("senior-management-cadre", "Senior Management Cadre", 2, 5, "Nov 10, 2026"),
  cadre("management-cadre", "Management Cadre", 3, 6, "Nov 9, 2026"),
  cadre("senior-staff-cadre", "Senior Staff Cadre", 4, 8, "Nov 8, 2026"),
  cadre("intermediate-staff-cadre", "Intermediate Staff Cadre", 5, 8, "Nov 7, 2026"),
  cadre("junior-staff-cadre", "Junior Staff Cadre", 6, 10, "Nov 6, 2026"),
  cadre("entry-level-cadre", "Entry-Level Cadre", 7, 10, "Nov 5, 2026"),
  cadre("graduate-trainee-cadre", "Graduate Trainee Cadre", 8, 3, "Nov 4, 2026"),
];

/** Cadres saved in this session, brought up to date: records without steps get numbered steps. */
export function normaliseCadres(value: unknown): CadreRecord[] | null {
  if (!Array.isArray(value)) return null;
  return value.filter(item => item && typeof item.id === "string" && typeof item.name === "string").map(item => {
    const steps: CadreStep[] = Array.isArray(item.steps)
      ? item.steps.filter((step: CadreStep) => step && typeof step.name === "string").map((step: CadreStep, index: number) => ({ id: String(step.id ?? `${item.id}-step-${index + 1}`), name: step.name, level: typeof step.level === "string" ? step.level : "" }))
      : numberedSteps(item.id, Number(item.numberOfSteps) || 0);
    return { id: item.id, name: item.name, level: Number(item.level) || 0, createdAt: String(item.createdAt ?? ""), steps, numberOfSteps: steps.length };
  });
}

/** "NYSC (Entry Level)" or "Step 2". */
export const stepLabel = (step: Pick<CadreStep, "name" | "level">) => step.level ? `${step.name} (${step.level})` : step.name;
