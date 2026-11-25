export type EmployeeProfileReference = {
  name: string;
  email?: string;
  jobRole?: string;
  department?: string;
  branch?: string;
  staffId?: string;
  status?: string;
  avatar?: string;
};

const STORAGE_PREFIX = "notchhr-employee-profile-reference:";

function normalize(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function employeeReferenceId(reference: EmployeeProfileReference) {
  const identity = normalize(reference.email || reference.name);
  const hash = [...identity].reduce(
    (value, character) => ((value * 31) + character.charCodeAt(0)) >>> 0,
    0,
  );
  return 1_000_000 + (hash % 899_000_000);
}

export function storeEmployeeProfileReference(reference: EmployeeProfileReference) {
  const id = employeeReferenceId(reference);
  sessionStorage.setItem(`${STORAGE_PREFIX}${id}`, JSON.stringify(reference));
  return id;
}

export function readEmployeeProfileReference(id: number): EmployeeProfileReference | null {
  try {
    const stored = sessionStorage.getItem(`${STORAGE_PREFIX}${id}`);
    return stored ? JSON.parse(stored) as EmployeeProfileReference : null;
  } catch {
    return null;
  }
}
