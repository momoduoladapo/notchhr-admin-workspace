export type CadreRecord = {
  id: string;
  name: string;
  level: number;
  numberOfSteps: number;
  createdAt: string;
};

export const DEFAULT_CADRES: CadreRecord[] = [
  { id: "executive-cadre", name: "Executive Cadre", level: 1, numberOfSteps: 5, createdAt: "Nov 11, 2026" },
  { id: "senior-management-cadre", name: "Senior Management Cadre", level: 2, numberOfSteps: 5, createdAt: "Nov 10, 2026" },
  { id: "management-cadre", name: "Management Cadre", level: 3, numberOfSteps: 6, createdAt: "Nov 9, 2026" },
  { id: "senior-staff-cadre", name: "Senior Staff Cadre", level: 4, numberOfSteps: 8, createdAt: "Nov 8, 2026" },
  { id: "intermediate-staff-cadre", name: "Intermediate Staff Cadre", level: 5, numberOfSteps: 8, createdAt: "Nov 7, 2026" },
  { id: "junior-staff-cadre", name: "Junior Staff Cadre", level: 6, numberOfSteps: 10, createdAt: "Nov 6, 2026" },
  { id: "entry-level-cadre", name: "Entry-Level Cadre", level: 7, numberOfSteps: 10, createdAt: "Nov 5, 2026" },
  { id: "graduate-trainee-cadre", name: "Graduate Trainee Cadre", level: 8, numberOfSteps: 3, createdAt: "Nov 4, 2026" },
];
