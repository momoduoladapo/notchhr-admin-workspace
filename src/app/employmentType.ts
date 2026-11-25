// Single place that decides how a stored employee classification is presented.

export const EMPLOYMENT_TYPES = ["Fulltime", "Outsourced", "Contract"] as const;
export const UNCLASSIFIED = "Unclassified";
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number] | typeof UNCLASSIFIED;

export const WORK_ARRANGEMENTS = ["Hybrid", "Onsite", "Remote"] as const;
export const NOT_RECORDED = "Not recorded";

const FULLTIME_VALUES = new Set(["fulltime", "fulltimeemployee", "direct", "directemployee", "directemployees"]);
const OUTSOURCED_VALUES = new Set(["outsourced", "outsourcedemployee", "outsourcedemployees", "temporary"]);

// Every directory employee has exactly one type. Unclassified only applies to
// people opened from outside the directory, whose type is not known.
export function employmentTypeOf(storedValue: string): EmploymentType {
  const key = storedValue.toLowerCase().replace(/[^a-z]/g, "");
  if (FULLTIME_VALUES.has(key)) return "Fulltime";
  if (OUTSOURCED_VALUES.has(key)) return "Outsourced";
  if (key === "contract") return "Contract";
  return UNCLASSIFIED;
}

export function categoryLabel(storedValue: string): string {
  const type = employmentTypeOf(storedValue);
  return type === UNCLASSIFIED ? storedValue : type;
}
