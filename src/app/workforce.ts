// Synthetic HR dataset. Every screen that shows workforce figures reads from
// here, so headcount and breakdowns always reconcile. All people are fictional.
import { photoForEmployee, registerEmployeePhotos } from "./components/EmployeeAvatar";
import { DEFAULT_CADRES } from "./cadres";

// ─── Dates (ISO "YYYY-MM-DD" strings, which compare correctly as text) ────────
export const TODAY = "2026-11-25";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 86_400_000;

const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const fromTime = (time: number) => new Date(time).toISOString().slice(0, 10);
export const isoDate = (year: number, monthIndex: number, day: number) => fromTime(Date.UTC(year, monthIndex, day));
export const addDays = (iso: string, days: number) => fromTime(toTime(iso) + days * DAY_MS);
export const daysBetween = (from: string, to: string) => Math.round((toTime(to) - toTime(from)) / DAY_MS);
export const addMonths = (iso: string, months: number) => {
  const [year, month, day] = iso.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate();
  return isoDate(year, month - 1 + months, Math.min(day, lastDay));
};
export const monthStart = (year: number, monthIndex: number) => isoDate(year, monthIndex, 1);
export const monthEnd = (year: number, monthIndex: number) => isoDate(year, monthIndex + 1, 0);
export const formatDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
};
export const earlier = (a: string, b: string) => (a < b ? a : b);
const isWeekday = (iso: string) => ![0, 6].includes(new Date(toTime(iso)).getUTCDay());

// ─── Repeatable pseudo-randomness ─────────────────────────────────────────────
function generator(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled<T>(items: readonly T[], seed: number): T[] {
  const random = generator(seed);
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
// Stable 0–1 value for a given key, independent of call order.
export function chance(...parts: Array<string | number>) {
  let hash = 2166136261;
  for (const character of parts.join("|")) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return generator(hash)();
}
const pick = <T,>(items: readonly T[], ...key: Array<string | number>) => items[Math.floor(chance(...key) * items.length)];
const repeat = <T,>(entries: ReadonlyArray<readonly [T, number]>) => entries.flatMap(([value, count]) => Array.from({ length: count }, () => value));

// ─── Organisation structure ───────────────────────────────────────────────────
export type DepartmentSpec = {
  id: string; name: string; size: number; head: string; division: string; businessUnit: string;
  teams: readonly string[]; roles: readonly string[]; createdAt: string;
};
export const DEPARTMENT_SPECS: readonly DepartmentSpec[] = [
  { id: "engineering", name: "Engineering", size: 46, head: "Chief Technology Officer", division: "Technology", businessUnit: "Digital Products", teams: ["Core Platform", "Mobile & Web"], roles: ["Software Engineer", "QA Engineer", "DevOps Engineer", "Data Engineer"], createdAt: "2019-02-04" },
  { id: "operations", name: "Operations", size: 36, head: "Chief Operating Officer", division: "Operations & Service", businessUnit: "Service Delivery", teams: ["Field Operations", "Business Operations"], roles: ["Operations Analyst", "Logistics Officer", "Facilities Officer"], createdAt: "2019-02-04" },
  { id: "sales", name: "Sales", size: 34, head: "Chief Commercial Officer", division: "Commercial", businessUnit: "Enterprise Sales", teams: ["Enterprise Sales", "Growth Sales"], roles: ["Sales Executive", "Account Manager", "Business Development Officer"], createdAt: "2019-03-11" },
  { id: "customer-support", name: "Customer Support", size: 28, head: "Head of Customer Support", division: "Operations & Service", businessUnit: "Service Delivery", teams: ["Customer Experience", "Service Desk"], roles: ["Customer Support Officer", "Customer Success Officer"], createdAt: "2019-06-17" },
  { id: "finance-accounting", name: "Finance & Accounting", size: 22, head: "Chief Financial Officer", division: "Corporate Services", businessUnit: "Corporate Services", teams: ["Finance Operations"], roles: ["Accountant", "Financial Analyst", "Payroll Officer"], createdAt: "2019-02-04" },
  { id: "marketing", name: "Marketing", size: 18, head: "Head of Marketing", division: "Commercial", businessUnit: "Enterprise Sales", teams: ["Brand & Content"], roles: ["Marketing Officer", "Content Specialist", "Brand Designer"], createdAt: "2020-01-13" },
  { id: "product-technology", name: "Product & Technology", size: 16, head: "Head of Product", division: "Technology", businessUnit: "Digital Products", teams: ["Product Experience"], roles: ["Product Designer", "Product Analyst", "Business Analyst"], createdAt: "2020-05-04" },
  { id: "people-culture", name: "People & Culture", size: 14, head: "Head of People & Culture", division: "Corporate Services", businessUnit: "Corporate Services", teams: ["People Operations"], roles: ["HR Officer", "Talent Partner", "Learning Officer"], createdAt: "2019-04-08" },
  { id: "legal-compliance", name: "Legal & Compliance", size: 10, head: "General Counsel", division: "Corporate Services", businessUnit: "Corporate Services", teams: ["Legal & Risk"], roles: ["Legal Officer", "Compliance Officer"], createdAt: "2020-09-07" },
  { id: "administration", name: "Administration", size: 10, head: "Managing Director", division: "Corporate Services", businessUnit: "Corporate Services", teams: ["Executive Office"], roles: ["Administrative Officer", "Executive Assistant"], createdAt: "2019-02-04" },
  { id: "internal-audit", name: "Internal Audit", size: 8, head: "Head of Internal Audit", division: "Corporate Services", businessUnit: "Corporate Services", teams: ["Audit & Assurance"], roles: ["Internal Auditor", "Risk Analyst"], createdAt: "2021-03-01" },
  { id: "procurement", name: "Procurement", size: 8, head: "Head of Procurement", division: "Operations & Service", businessUnit: "Service Delivery", teams: ["Sourcing & Vendors"], roles: ["Procurement Officer", "Vendor Analyst"], createdAt: "2021-07-12" },
];

export type BranchSpec = { id: string; name: string; country: Country; state: string; size: number; createdAt: string };
type Country = "Nigeria" | "Ghana" | "Kenya" | "South Africa";
export const BRANCH_SPECS: readonly BranchSpec[] = [
  { id: "lagos-head-office", name: "Lagos Head Office", country: "Nigeria", state: "Lagos", size: 78, createdAt: "2019-02-04" },
  { id: "ikoyi", name: "Ikoyi", country: "Nigeria", state: "Lagos", size: 42, createdAt: "2020-03-02" },
  { id: "abuja", name: "Abuja", country: "Nigeria", state: "FCT", size: 36, createdAt: "2019-09-16" },
  { id: "port-harcourt", name: "Port Harcourt", country: "Nigeria", state: "Rivers", size: 26, createdAt: "2021-01-18" },
  { id: "nairobi", name: "Nairobi", country: "Kenya", state: "Nairobi County", size: 22, createdAt: "2022-04-04" },
  { id: "johannesburg", name: "Johannesburg", country: "South Africa", state: "Gauteng", size: 18, createdAt: "2023-02-06" },
  { id: "accra", name: "Accra", country: "Ghana", state: "Greater Accra", size: 17, createdAt: "2021-10-11" },
  { id: "kumasi", name: "Kumasi", country: "Ghana", state: "Ashanti", size: 11, createdAt: "2023-08-14" },
];

// Cadre names come from the Cadre page, most senior first.
const CADRE_SIZES = [5, 10, 22, 46, 62, 52, 38, 15];
const CADRE_PAY = [42_000_000, 26_000_000, 16_000_000, 9_600_000, 6_000_000, 3_900_000, 2_700_000, 1_900_000];
export const CADRE_NAMES = [...DEFAULT_CADRES].sort((a, b) => a.level - b.level).map(cadre => cadre.name);
export const cadreShortName = (cadre: string) => cadre.replace(/ Cadre$/, "");
const SENIOR_CADRES = 3; // executive, senior management and management

// ─── Records ──────────────────────────────────────────────────────────────────
export type LeaveRecord = {
  id: string; employeeId: number; type: string; start: string; end: string; days: number;
  requestedOn: string; status: "Approved" | "Pending" | "Declined";
};
export type Employee = {
  id: number; firstName: string; lastName: string; email: string;
  type: string; jobRole: string; team: string; cadre: string; state: string; country: string;
  status: "Active Employee" | "Inactive Employee"; terminationStatus: string;
  department: string; branch: string; division: string; businessUnit: string;
  annualSalary: string; salary: string; category: "Fulltime" | "Outsourced";
  workArrangement: "Hybrid" | "Onsite" | "Remote";
  gender: "Female" | "Male"; dateOfBirth: string;
  createdAt: string; joinDate: string; exitDate: string | null; exitReason: string | null; lastWorkingDay: string | null;
  inactiveSince: string | null; inactiveReason: string | null;
  profile: number; documentStatus: "Complete" | "Pending Review" | "Missing"; missingDocuments: string[];
  onboardingCompletedOn: string; probationEnd: string | null;
  managerId: number | null; annualPay: number;
  staffId: string; avatar: string;
};

type NamePool = { female: readonly string[]; male: readonly string[]; last: readonly string[] };
const NAMES: Record<Country, NamePool> = {
  Nigeria: {
    female: ["Adaeze", "Blessing", "Chiamaka", "Folake", "Halima", "Ngozi", "Omolara", "Simisola", "Temitope", "Yetunde"],
    male: ["Babatunde", "Chukwudi", "Femi", "Gbenga", "Kelechi", "Nnamdi", "Obinna", "Segun", "Uche", "Yusuf"],
    last: ["Adeleke", "Balogun", "Chukwu", "Ekwueme", "Fashola", "Garba", "Obi", "Ogunleye", "Sanusi", "Umeh"],
  },
  Ghana: { female: ["Abena", "Adwoa", "Akosua", "Ama", "Efua"], male: ["Kofi", "Kojo", "Kwame", "Nana", "Yaw"], last: ["Appiah", "Asante", "Boateng", "Mensah", "Osei", "Owusu"] },
  Kenya: { female: ["Achieng", "Faith", "Mercy", "Njeri", "Wanjiru"], male: ["Brian", "Kamau", "Kevin", "Mwangi", "Otieno"], last: ["Cheruiyot", "Kariuki", "Mutua", "Omondi", "Wafula"] },
  "South Africa": { female: ["Anika", "Lerato", "Nomsa", "Zanele"], male: ["Johan", "Sipho", "Thabo", "Themba"], last: ["Botha", "Dlamini", "Mokoena", "Nkosi", "Van Wyk"] },
};
type Person = { firstName: string; lastName: string; gender: "Female" | "Male"; country: Country };

const FIRST_TEN: ReadonlyArray<readonly [string, string, "Female" | "Male"]> = [
  ["Esther", "Sosanya", "Female"], ["Chika", "Onwudi", "Female"], ["Sarah", "Nwachukwu", "Female"], ["Idris", "Lawal", "Male"], ["Ahmad", "Bako", "Male"],
  ["Eyimofe", "Dada", "Male"], ["Kenny", "Olaniyan", "Male"], ["Victoria", "Edet", "Female"], ["Folashade", "Akinola", "Female"], ["Peter", "Obaseki", "Male"],
];
const DIRECTORY_FIRST: ReadonlyArray<readonly [string, "Female" | "Male"]> = [
  ["Amina", "Female"], ["Chinedu", "Male"], ["Tolu", "Male"], ["Mariam", "Female"], ["Daniel", "Male"], ["Ifeoma", "Female"],
  ["Samuel", "Male"], ["Zainab", "Female"], ["David", "Male"], ["Grace", "Female"], ["Emeka", "Male"], ["Fatima", "Female"],
];
const DIRECTORY_LAST = ["Adeyemi", "Okafor", "Bello", "Eze", "Johnson", "Olawale", "Ibrahim", "Nwosu", "Adebayo", "Danladi"];

const HEADCOUNT = 250;
// Leavers per month: Jan 2024 – Nov 2025, then the 12 reporting months to Nov 2026.
const EARLIER_LEAVERS = [0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 2, 1, 2, 1, 2, 1, 2, 2, 1, 2, 2];
const REPORTING_LEAVERS = [2, 3, 2, 3, 1, 2, 3, 2, 2, 3, 2, 3];
const REPORTING_JOINERS = [3, 5, 4, 4, 3, 5, 4, 4, 3, 4, 4, 5];
const SHORT_STAYS = [1, 3, 5, 7]; // reporting months in which someone joined who later left within the period
const FORMER_COUNT = [...EARLIER_LEAVERS, ...REPORTING_LEAVERS].reduce((sum, count) => sum + count, 0);

function buildPeople(): Person[] {
  const people: Person[] = [
    ...FIRST_TEN.map(([firstName, lastName, gender]) => ({ firstName, lastName, gender, country: "Nigeria" as const })),
    ...Array.from({ length: 120 }, (_, index) => {
      const [firstName, gender] = DIRECTORY_FIRST[index % DIRECTORY_FIRST.length];
      return { firstName, lastName: DIRECTORY_LAST[Math.floor(index / DIRECTORY_FIRST.length)], gender, country: "Nigeria" as const };
    }),
  ];
  const supply = Object.fromEntries((Object.keys(NAMES) as Country[]).map((country, index) => {
    const pool = NAMES[country];
    const combinations = pool.last.flatMap(lastName => [
      ...pool.female.map(firstName => ({ firstName, lastName, gender: "Female" as const, country })),
      ...pool.male.map(firstName => ({ firstName, lastName, gender: "Male" as const, country })),
    ]);
    return [country, shuffled(combinations, 40 + index)];
  })) as Record<Country, Person[]>;
  const required: Array<readonly [Country, number]> = [["Nigeria", 182 - people.length], ["Ghana", 28], ["Kenya", 22], ["South Africa", 18]];
  const added = shuffled(required.flatMap(([country, count]) => supply[country].splice(0, count)), 7);
  const former = shuffled(repeat<Country>([["Nigeria", FORMER_COUNT - 14], ["Ghana", 6], ["Kenya", 5], ["South Africa", 3]]), 8)
    .map(country => supply[country].shift()!);
  return [...people, ...added, ...former];
}

const randomWeekday = (from: string, to: string, ...key: Array<string | number>) => {
  const date = addDays(from, Math.floor(chance(...key) * (daysBetween(from, to) + 1)));
  // Nearest weekday at or before the date, otherwise the first one after it.
  for (let offset = 0; offset <= 2; offset += 1) if (isWeekday(addDays(date, -offset)) && addDays(date, -offset) >= from) return addDays(date, -offset);
  for (let offset = 1; offset <= 2; offset += 1) if (isWeekday(addDays(date, offset))) return addDays(date, offset);
  return date;
};

type Slot = { department: DepartmentSpec; position: number; cadre: number };
function buildSlots(): Slot[] {
  const executiveDepartments = ["administration", "engineering", "operations", "sales", "finance-accounting"];
  const slots: Slot[] = DEPARTMENT_SPECS.flatMap(department => Array.from({ length: department.size }, (_, position) => {
    let cadre = -1;
    if (position === 0) cadre = executiveDepartments.includes(department.id) ? 0 : 1;
    else if (position === 1 && ["engineering", "operations", "sales"].includes(department.id)) cadre = 1;
    return { department, position, cadre };
  }));
  // One manager per department, then extra managers for the larger teams.
  const open = (department: DepartmentSpec) => slots.find(slot => slot.department === department && slot.cadre === -1)!;
  DEPARTMENT_SPECS.forEach(department => { open(department).cadre = 2; });
  ["engineering", "engineering", "engineering", "operations", "operations", "sales", "sales", "customer-support", "customer-support", "marketing"]
    .forEach(id => { open(DEPARTMENT_SPECS.find(department => department.id === id)!).cadre = 2; });
  const rest = shuffled(CADRE_SIZES.flatMap((size, cadre) => cadre < SENIOR_CADRES ? [] : Array.from({ length: size }, () => cadre)), 21);
  slots.filter(slot => slot.cadre === -1).forEach((slot, index) => { slot.cadre = rest[index]; });
  return slots;
}

function jobTitle(slot: Slot, id: number) {
  const { department, position, cadre } = slot;
  if (position === 0) return department.head;
  if (cadre === 1) return `Deputy Head of ${department.name}`;
  if (cadre === 2) return `${department.name} Manager`;
  if (cadre === 7) return `Graduate Trainee, ${department.name}`;
  const role = pick(department.roles, "role", id);
  return cadre === 3 ? `Senior ${role}` : cadre === 4 ? role : cadre === 5 ? `Associate ${role}` : `Junior ${role}`;
}

function buildJoinDates(): string[] {
  const span = (count: number, from: string, to: string, key: string) => Array.from({ length: count }, (_, index) => randomWeekday(from, to, "join", key, index));
  const dates = [
    ...span(60, "2019-02-04", "2021-12-17", "a"), ...span(34, "2022-01-10", "2022-12-16", "b"), ...span(38, "2023-01-09", "2023-12-15", "c"),
    ...span(36, "2024-01-08", "2024-12-13", "d"), ...span(34, "2025-01-06", "2025-11-28", "e"),
    ...REPORTING_JOINERS.flatMap((count, index) => {
      const start = addMonths("2025-12-01", index);
      return span(count, start, index === 11 ? "2026-11-23" : addDays(addMonths(start, 1), -1), `m${index}`);
    }),
  ];
  return dates.sort();
}

const REQUIRED_DOCUMENTS = ["National ID", "Signed Contract", "Academic Certificate", "Guarantor Form", "Tax Identification"];
const salaryText = (pay: number) => (pay ? `₦${pay.toLocaleString("en-NG")}.00` : "");

type Draft = {
  id: number; person: Person; slot: Slot; branch: BranchSpec; category: Employee["category"]; arrangement: Employee["workArrangement"];
  joinDate: string; exitDate: string | null; exitReason: string | null;
};

function buildEmployee(draft: Draft): Employee {
  const { id, person, slot, branch, category, arrangement, joinDate, exitDate, exitReason } = draft;
  const name = `${person.firstName} ${person.lastName}`;
  const pay = category === "Outsourced" ? 0 : Math.round(CADRE_PAY[slot.cadre] * (0.92 + chance("pay", id) * 0.2) / 60_000) * 60_000;
  const minimumAge = [40, 36, 31, 27, 24, 22, 21, 21][slot.cadre];
  const age = minimumAge + Math.floor(chance("age", id) * [16, 15, 14, 13, 12, 9, 6, 3][slot.cadre]);
  return {
    id, firstName: person.firstName, lastName: person.lastName,
    email: `${person.firstName}.${person.lastName}${id}@notchhr.io`.toLowerCase().replace(/\s+/g, ""),
    type: arrangement === "Remote" ? "remote" : "clocked",
    jobRole: jobTitle(slot, id), team: pick(slot.department.teams, "team", id), cadre: CADRE_NAMES[slot.cadre],
    state: branch.state, country: branch.country,
    status: exitDate ? "Inactive Employee" : "Active Employee", terminationStatus: exitDate ? exitReason! : "Active",
    department: slot.department.name, branch: branch.name, division: slot.department.division, businessUnit: slot.department.businessUnit,
    annualPay: pay, annualSalary: salaryText(pay), salary: pay ? "***************" : "", category, workArrangement: arrangement,
    gender: person.gender, dateOfBirth: earlier(addDays(addMonths(TODAY, -12 * age), -Math.floor(chance("dob", id) * 364)), addDays(addMonths(joinDate, -12 * 20), -Math.floor(chance("dob", id) * 300))),
    createdAt: formatDate(joinDate), joinDate, exitDate, exitReason, lastWorkingDay: null, inactiveSince: null, inactiveReason: null,
    profile: 100, documentStatus: "Complete", missingDocuments: [],
    onboardingCompletedOn: addDays(joinDate, 21 + Math.floor(chance("onboarding", id) * 20)),
    probationEnd: category === "Outsourced" ? null : addMonths(joinDate, 6),
    managerId: null, staffId: `NTH/${String(id).padStart(4, "0")}`, avatar: photoForEmployee(name, person.gender, id),
  };
}

function buildCurrent(people: Person[]): Employee[] {
  const slots = buildSlots();
  // Senior roles go to people in Nigeria, where head office is.
  const nigeria = shuffled(people.map((person, index) => ({ person, id: index + 1 })).filter(item => item.person.country === "Nigeria"), 3);
  const bySeniority = [...slots].sort((a, b) => a.cadre - b.cadre);
  const senior = bySeniority.slice(0, 15);
  const others = shuffled([...nigeria.slice(15), ...people.map((person, index) => ({ person, id: index + 1 })).filter(item => item.person.country !== "Nigeria")], 4);
  const assignments = [
    ...senior.map((slot, index) => ({ slot, ...nigeria[index] })),
    ...shuffled(bySeniority.slice(15), 5).map((slot, index) => ({ slot, ...others[index] })),
  ];
  // Longer service for more senior staff, with natural variation.
  const joinDates = buildJoinDates();
  const order = [...assignments]
    .map(item => ({ item, rank: (item.slot.position === 0 ? -200 : item.slot.cadre * 42) + chance("tenure", item.id) * 110 }))
    .sort((a, b) => a.rank - b.rank);
  const joinDateFor = new Map(order.map(({ item }, index) => [item.id, joinDates[index]]));

  const branchQueue = Object.fromEntries((Object.keys(NAMES) as Country[]).map((country, index) => [
    country, shuffled(BRANCH_SPECS.filter(branch => branch.country === country).flatMap(branch => Array.from({ length: branch.size }, () => branch)), 60 + index),
  ])) as Record<Country, BranchSpec[]>;
  const headOffice = BRANCH_SPECS[0];
  const branchFor = new Map<number, BranchSpec>();
  assignments.forEach(({ id, person, slot }) => {
    const queue = branchQueue[person.country];
    const index = slot.cadre === 0 ? queue.indexOf(headOffice) : 0;
    branchFor.set(id, queue.splice(index, 1)[0]);
  });

  // NotchHR has two employment types. Outsourced staff are supplied and paid by a
  // vendor: Entry-Level to Intermediate roles in departments that use vendors.
  // Everyone else is Fulltime, on company payroll.
  const outsourcedDepartments = ["operations", "customer-support", "administration", "procurement", "engineering", "sales"];
  const vendorRole = (slot: Slot) => slot.cadre >= 4 && slot.cadre <= 6 && outsourcedDepartments.includes(slot.department.id);
  const outsourced = new Set(shuffled(assignments.filter(item => vendorRole(item.slot)), 71).slice(0, 47).map(item => item.id));
  // A further group of non-permanent staff follows the same rule: vendor roles
  // are Outsourced, the rest are Fulltime.
  shuffled(assignments.filter(item => item.slot.cadre >= 3 && item.slot.cadre <= 6 && !outsourced.has(item.id)), 72).slice(0, 35)
    .filter(item => vendorRole(item.slot)).forEach(item => outsourced.add(item.id));
  const arrangements = shuffled(repeat<Employee["workArrangement"]>([["Onsite", 114], ["Hybrid", 96], ["Remote", 40]]), 73);

  // Record 1 (Esther) keeps her approved profile: Fulltime, joined 3 February 2025.
  const ESTHER = { id: 1, joinDate: "2025-02-03", dateOfBirth: "1993-09-02", annualSalary: 67_128_212.76 };
  const employees = assignments.map(({ id, person, slot }, index) => buildEmployee({
    id, person, slot, branch: branchFor.get(id)!, arrangement: arrangements[index],
    category: id === ESTHER.id ? "Fulltime" : outsourced.has(id) ? "Outsourced" : "Fulltime",
    joinDate: id === ESTHER.id ? ESTHER.joinDate : joinDateFor.get(id)!, exitDate: null, exitReason: null,
  })).sort((a, b) => a.id - b.id);
  const esther = employees.find(employee => employee.id === ESTHER.id)!;
  Object.assign(esther, {
    gender: "Female", dateOfBirth: ESTHER.dateOfBirth, annualPay: ESTHER.annualSalary,
    annualSalary: `₦${ESTHER.annualSalary.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`,
  });

  // Reporting lines: head of department → Managing Director, managers → head, staff → a manager.
  const slotFor = new Map(assignments.map(item => [item.id, item.slot]));
  const director = employees.find(employee => employee.jobRole === "Managing Director")!;
  employees.forEach(employee => {
    const slot = slotFor.get(employee.id)!;
    const peers = employees.filter(other => other.department === employee.department);
    const head = peers.find(other => slotFor.get(other.id)!.position === 0)!;
    const managers = peers.filter(other => slotFor.get(other.id)!.cadre === 2);
    if (employee.id === director.id) return;
    if (employee.id === head.id) employee.managerId = director.id;
    else if (slot.cadre < SENIOR_CADRES) employee.managerId = head.id;
    else employee.managerId = pick(managers, "manager", employee.id).id;
  });
  const recentJoiners = employees.filter(employee => employee.joinDate >= "2026-09-01" && slotFor.get(employee.id)!.cadre >= SENIOR_CADRES);
  shuffled(recentJoiners, 74).slice(0, 5).forEach(employee => { employee.managerId = null; });

  // Employed but not currently active.
  const settled = employees.filter(employee => employee.joinDate < "2025-06-01" && slotFor.get(employee.id)!.cadre >= SENIOR_CADRES);
  const inactiveReasons = repeat([["Extended leave of absence", 5], ["Suspended pending review", 4], ["On secondment", 3]]);
  const special = shuffled(settled, 75);
  inactiveReasons.forEach((reason, index) => {
    const employee = special[index];
    employee.status = "Inactive Employee";
    employee.inactiveReason = reason;
    employee.inactiveSince = randomWeekday("2026-06-01", "2026-11-13", "inactive", employee.id);
  });
  special.slice(12, 15).forEach((employee, index) => {
    employee.terminationStatus = "Serving Notice";
    employee.lastWorkingDay = ["2026-12-11", "2026-12-18", "2026-12-31"][index];
  });
  shuffled(employees, 76).slice(0, 27).forEach(employee => { employee.profile = 70 + Math.floor(chance("profile", employee.id) * 6) * 5; });
  shuffled(employees, 77).slice(0, 33).forEach((employee, index) => {
    employee.documentStatus = index < 14 ? "Missing" : "Pending Review";
    employee.missingDocuments = index < 14 ? [pick(REQUIRED_DOCUMENTS, "document", employee.id)] : [];
  });
  return employees;
}

function buildFormer(people: Person[]): Employee[] {
  const months = [
    ...EARLIER_LEAVERS.map((count, index) => ({ count, start: addMonths("2024-01-01", index), reporting: -1 })),
    ...REPORTING_LEAVERS.map((count, index) => ({ count, start: addMonths("2025-12-01", index), reporting: index })),
  ];
  const exits = months.flatMap(({ count, start, reporting }) => Array.from({ length: count }, (_, index) => ({
    reporting,
    date: randomWeekday(start, reporting === 11 ? "2026-11-20" : addDays(addMonths(start, 1), -1), "exit", start, index),
  })));
  const shortStayExits = new Map([[6, 0], [8, 1], [9, 2], [11, 3]]); // reporting month of exit → short-stay joiner
  const used = new Set<number>();
  return exits.map(({ date, reporting }, index) => {
    const id = HEADCOUNT + 1 + index;
    const person = people[HEADCOUNT + index];
    const department = pick(DEPARTMENT_SPECS.flatMap(spec => Array.from({ length: spec.size }, () => spec)), "former-dept", id);
    const cadre = 3 + Math.floor(chance("former-cadre", id) * 4);
    const branches = BRANCH_SPECS.filter(branch => branch.country === person.country);
    const stay = shortStayExits.get(reporting);
    const isShortStay = stay !== undefined && !used.has(stay);
    if (isShortStay) used.add(stay);
    const category = (["Fulltime", "Fulltime", "Fulltime", "Fulltime", "Outsourced"] as const)[Math.floor(chance("former-type", id) * 5)];
    const joinDate = isShortStay
      ? randomWeekday(addMonths("2025-12-01", SHORT_STAYS[stay]), addDays(addMonths("2025-12-01", SHORT_STAYS[stay] + 1), -1), "short", id)
      : randomWeekday("2019-03-01", earlier(addDays(date, -240), "2025-10-31"), "former-join", id);
    const reason = isShortStay ? "Resigned"
      : chance("reason", id) < 0.68 ? "Resigned" : chance("reason2", id) < 0.75 ? "Terminated" : "Retired";
    return buildEmployee({
      id, person, slot: { department, position: 5, cadre }, branch: pick(branches, "former-branch", id), category,
      arrangement: pick(["Onsite", "Hybrid", "Remote"] as const, "former-arrangement", id), joinDate, exitDate: date, exitReason: reason,
    });
  });
}

const PEOPLE = buildPeople();
/** Current headcount: one record per employed person. */
export const EMPLOYEES: Employee[] = buildCurrent(PEOPLE.slice(0, HEADCOUNT));
/** People who have left since January 2024. Never part of current headcount. */
export const FORMER_EMPLOYEES: Employee[] = buildFormer(PEOPLE);
export const ALL_EMPLOYEES: Employee[] = [...EMPLOYEES, ...FORMER_EMPLOYEES];
const BY_ID = new Map(ALL_EMPLOYEES.map(employee => [employee.id, employee]));
export const employeeById = (id: number) => BY_ID.get(id);
export const fullName = (employee: Pick<Employee, "firstName" | "lastName">) => `${employee.firstName} ${employee.lastName}`;
registerEmployeePhotos(ALL_EMPLOYEES.map(employee => [fullName(employee), employee.avatar]));

// ─── State of an employee on a given date ─────────────────────────────────────
export const onRecord = (employee: Employee, date: string) => employee.joinDate <= date && (!employee.exitDate || employee.exitDate > date);
export const statusOn = (employee: Employee, date: string): "Active" | "Inactive" => (employee.inactiveSince && employee.inactiveSince <= date ? "Inactive" : "Active");
export const headcountOn = (date: string, people: readonly Employee[] = ALL_EMPLOYEES) => people.filter(employee => onRecord(employee, date));
export const joinedBetween = (employee: Employee, from: string, to: string) => employee.joinDate >= from && employee.joinDate <= to;
export const leftBetween = (employee: Employee, from: string, to: string) => Boolean(employee.exitDate && employee.exitDate >= from && employee.exitDate <= to);

const ONBOARDING_STAGES = ["Documentation", "IT & Access Setup", "Orientation", "Role Training"];
export const onboardingPending = (employee: Employee, date: string) => onRecord(employee, date) && employee.onboardingCompletedOn > date;
export function onboardingStage(employee: Employee, date = TODAY) {
  if (employee.onboardingCompletedOn <= date) return "Completed";
  const progress = daysBetween(employee.joinDate, date) / daysBetween(employee.joinDate, employee.onboardingCompletedOn);
  return ONBOARDING_STAGES[Math.max(0, Math.min(ONBOARDING_STAGES.length - 1, Math.floor(progress * ONBOARDING_STAGES.length)))];
}
export function probationStatus(employee: Employee, date = TODAY) {
  if (!employee.probationEnd) return "Not applicable";
  return employee.probationEnd > date ? "On Probation" : "Confirmed";
}

// ─── Leave ────────────────────────────────────────────────────────────────────
const weekdaysIn = (from: string, to: string) => {
  let count = 0;
  for (let date = from; date <= to; date = addDays(date, 1)) if (isWeekday(date)) count += 1;
  return count;
};
function buildLeave(): LeaveRecord[] {
  const records: LeaveRecord[] = [];
  ALL_EMPLOYEES.forEach(employee => {
    let lastEnd = "";
    for (let quarter = 0; quarter < 13; quarter += 1) { // Q1 2024 – Q1 2027
      const quarterStart = addMonths("2024-01-01", quarter * 3);
      if (chance("takes-leave", employee.id, quarter) > 0.6) continue;
      const roll = chance("leave-type", employee.id, quarter);
      const type = roll < 0.58 ? "Annual Leave" : roll < 0.78 ? "Sick Leave" : roll < 0.9 ? "Casual Leave" : roll < 0.95 ? "Study Leave" : employee.gender === "Female" ? "Maternity Leave" : "Paternity Leave";
      const length = { "Annual Leave": 4 + Math.floor(chance("len", employee.id, quarter) * 8), "Sick Leave": 1 + Math.floor(chance("len", employee.id, quarter) * 3), "Casual Leave": 1 + Math.floor(chance("len", employee.id, quarter) * 2), "Study Leave": 3 + Math.floor(chance("len", employee.id, quarter) * 3), "Maternity Leave": 56, "Paternity Leave": 9 }[type]!;
      const start = randomWeekday(quarterStart, addDays(quarterStart, type === "Maternity Leave" ? 25 : 88), "leave-start", employee.id, quarter);
      const end = addDays(start, length);
      // Only while employed, active and past the first three months; unplanned leave cannot be booked ahead.
      const until = earlier(employee.exitDate ?? "2027-12-31", employee.inactiveSince ?? "2027-12-31");
      if (start <= lastEnd || start < addMonths(employee.joinDate, 3) || end >= until || (employee.lastWorkingDay && end > employee.lastWorkingDay)) continue;
      if (start > TODAY && (type === "Sick Leave" || start > addDays(TODAY, 45))) continue;
      const requestedOn = earlier(addDays(start, type === "Sick Leave" ? 0 : -(6 + Math.floor(chance("notice", employee.id, quarter) * 20))), addDays(TODAY, -1 - Math.floor(chance("recent", employee.id, quarter) * 9)));
      const status = start > TODAY && chance("approval", employee.id, quarter) < 0.35 ? "Pending" : start <= TODAY && chance("decline", employee.id, quarter) < 0.03 ? "Declined" : "Approved";
      if (status !== "Declined") lastEnd = end;
      records.push({ id: `LV-${String(records.length + 1).padStart(4, "0")}`, employeeId: employee.id, type, start, end, days: weekdaysIn(start, end), requestedOn, status });
    }
    // Every current employee has a leave history. Newer starters, not yet eligible for
    // annual leave, have a sick day (if they have been here long enough) and a casual
    // leave request for the end-of-year break.
    if (employee.exitDate || records.some(record => record.employeeId === employee.id)) return;
    const add = (type: string, start: string, end: string, requestedOn: string, status: LeaveRecord["status"]) =>
      records.push({ id: `LV-${String(records.length + 1).padStart(4, "0")}`, employeeId: employee.id, type, start, end, days: weekdaysIn(start, end), requestedOn, status });
    const sickDay = randomWeekday(addDays(employee.joinDate, 14), addDays(employee.joinDate, 40), "first-sick", employee.id);
    if (sickDay < addDays(TODAY, -2)) add("Sick Leave", sickDay, sickDay, sickDay, "Approved");
    const requestedOn = earlier(addDays(TODAY, -1 - Math.floor(chance("first-request", employee.id) * 5)), addDays(TODAY, -1));
    add("Casual Leave", "2026-12-28", "2026-12-29", requestedOn > employee.joinDate ? requestedOn : TODAY, chance("first-approval", employee.id) < 0.5 ? "Pending" : "Approved");
  });
  return records;
}
export const LEAVE_RECORDS: LeaveRecord[] = buildLeave();
const LEAVE_BY_EMPLOYEE = new Map<number, LeaveRecord[]>();
LEAVE_RECORDS.forEach(record => LEAVE_BY_EMPLOYEE.set(record.employeeId, [...(LEAVE_BY_EMPLOYEE.get(record.employeeId) ?? []), record]));
export const leaveFor = (employeeId: number) => LEAVE_BY_EMPLOYEE.get(employeeId) ?? [];
export const leaveOn = (employee: Employee, date: string) =>
  leaveFor(employee.id).find(record => record.status === "Approved" && record.start <= date && record.end >= date);
/** Active employees on approved leave on the date. Always a subset of active headcount. */
export const employeesOnLeave = (date: string, people: readonly Employee[] = ALL_EMPLOYEES) =>
  people.filter(employee => onRecord(employee, date) && statusOn(employee, date) === "Active" && leaveOn(employee, date));

// ─── Dated workforce events ───────────────────────────────────────────────────
export type WorkforceEvent = { employeeId: number; date: string; type: "Promotion" | "Confirmation" | "Transfer"; detail: string };
export type TransferEvent = {
  id: string; employeeId: number; date: string; status: "Pending Approval" | "Approved" | "Declined" | "Completed";
  from: { department: string; branch: string; role: string }; to: { department: string; branch: string; role: string }; requestedBy: string; reason: string;
};
const spread = (counts: readonly number[], first: string, last: string) => counts.flatMap((count, index) => {
  const start = addMonths(first, index);
  return Array.from({ length: count }, (_, item) => randomWeekday(start, earlier(addDays(addMonths(start, 1), -1), last), "event", first, index, item));
});
const REPORTING_TRANSFERS = [1, 1, 2, 1, 1, 2, 1, 0, 1, 2, 1, 1];
const EARLIER_TRANSFERS = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
const REPORTING_PROMOTIONS = [0, 3, 1, 0, 2, 0, 3, 1, 0, 3, 1, 2];
const EARLIER_PROMOTIONS = [2, 0, 0, 1, 0, 0, 2, 0, 0, 1, 0, 0, 3, 0, 0, 2, 0, 0, 2, 0, 0, 1, 0];

function buildTransfers(): TransferEvent[] {
  const staff = shuffled(EMPLOYEES.filter(employee => employee.joinDate < "2023-11-01" && employee.status === "Active Employee" && !CADRE_NAMES.slice(0, SENIOR_CADRES).includes(employee.cadre)), 91);
  const reasons = ["Team capacity planning", "Career development", "Relocation request", "Project staffing"];
  const otherBranch = (employee: Employee) => pick(BRANCH_SPECS.filter(branch => branch.country === employee.country && branch.name !== employee.branch), "other-branch", employee.id)?.name ?? employee.branch;
  const otherDepartment = (employee: Employee) => pick(DEPARTMENT_SPECS.filter(department => department.name !== employee.department && department.division === employee.division), "other-dept", employee.id)?.name ?? employee.department;
  const place = (employee: Employee) => ({ department: employee.department, branch: employee.branch, role: employee.jobRole });
  const elsewhere = (employee: Employee, index: number) => index % 2 === 0 && otherBranch(employee) !== employee.branch
    ? { ...place(employee), branch: otherBranch(employee) }
    : { ...place(employee), department: otherDepartment(employee) };
  const completed = [...spread(EARLIER_TRANSFERS, "2024-01-01", TODAY), ...spread(REPORTING_TRANSFERS, "2025-12-01", "2026-11-20")];
  const open: Array<readonly [TransferEvent["status"], string]> = [
    ...(["2026-12-07", "2026-12-14", "2026-12-14", "2027-01-04", "2027-01-11", "2027-01-18"].map(date => ["Pending Approval", date] as const)),
    ["Approved", "2026-12-01"], ["Approved", "2026-12-07"], ["Declined", "2026-10-19"], ["Declined", "2026-11-09"],
  ];
  return [
    // A completed transfer ends at the employee's current department and branch.
    ...completed.map((date, index) => ({ date, status: "Completed" as const, employee: staff[index], from: elsewhere(staff[index], index), to: place(staff[index]) })),
    ...open.map(([status, date], offset) => {
      const employee = staff[completed.length + offset];
      return { date, status, employee, from: place(employee), to: elsewhere(employee, offset) };
    }),
  ].map(({ employee, ...transfer }, index) => ({
    ...transfer, id: `transfer-${index + 1}`, employeeId: employee.id,
    requestedBy: pick(["HR Admin", "Line Manager", "Employee"], "requested-by", index), reason: pick(reasons, "transfer-reason", index),
  }));
}
export const TRANSFERS: TransferEvent[] = buildTransfers();

function buildEvents(): WorkforceEvent[] {
  const eligible = shuffled(EMPLOYEES.filter(employee => employee.category === "Fulltime" && employee.joinDate < "2023-06-01" && employee.cadre !== CADRE_NAMES[0] && CADRE_NAMES.indexOf(employee.cadre) < 6), 92);
  const promotions = [...spread(EARLIER_PROMOTIONS, "2024-01-01", TODAY), ...spread(REPORTING_PROMOTIONS, "2025-12-01", "2026-11-20")]
    .map((date, index): WorkforceEvent => {
      const employee = eligible[index];
      const previous = CADRE_NAMES[CADRE_NAMES.indexOf(employee.cadre) + 1];
      return { employeeId: employee.id, date, type: "Promotion", detail: `${cadreShortName(previous)} to ${cadreShortName(employee.cadre)}` };
    });
  const confirmations = ALL_EMPLOYEES
    .filter(employee => employee.probationEnd && employee.probationEnd <= TODAY && (!employee.exitDate || employee.exitDate > employee.probationEnd))
    .map((employee): WorkforceEvent => ({ employeeId: employee.id, date: employee.probationEnd!, type: "Confirmation", detail: "Probation completed" }));
  const transfers = TRANSFERS.filter(transfer => transfer.status === "Completed").map((transfer): WorkforceEvent => ({
    employeeId: transfer.employeeId, date: transfer.date, type: "Transfer",
    detail: transfer.from.branch !== transfer.to.branch ? `${transfer.from.branch} to ${transfer.to.branch}` : `${transfer.from.department} to ${transfer.to.department}`,
  }));
  return [...promotions, ...confirmations, ...transfers].sort((a, b) => a.date.localeCompare(b.date));
}
export const WORKFORCE_EVENTS: WorkforceEvent[] = buildEvents();

// ─── Approvals awaiting action ────────────────────────────────────────────────
export type ApprovalType = "Leave Requests" | "Transfer Requests" | "Promotion Requests" | "Payroll Changes" | "Exit Requests" | "Requisitions";
export type ApprovalRecord = { type: ApprovalType; employeeId: number; submittedOn: string };
const approvalPool = shuffled(EMPLOYEES.filter(employee => employee.category === "Fulltime" && employee.status === "Active Employee" && employee.joinDate < "2025-06-01"), 93);
export const PENDING_APPROVALS: ApprovalRecord[] = [
  ...LEAVE_RECORDS.filter(record => record.status === "Pending").map(record => ({ type: "Leave Requests" as const, employeeId: record.employeeId, submittedOn: record.requestedOn })),
  ...TRANSFERS.filter(transfer => transfer.status === "Pending Approval").map((transfer, index) => ({ type: "Transfer Requests" as const, employeeId: transfer.employeeId, submittedOn: addDays(TODAY, -2 - index) })),
  ...approvalPool.slice(0, 4).map((employee, index) => ({ type: "Promotion Requests" as const, employeeId: employee.id, submittedOn: addDays(TODAY, -1 - index * 2) })),
  ...approvalPool.slice(4, 7).map((employee, index) => ({ type: "Payroll Changes" as const, employeeId: employee.id, submittedOn: addDays(TODAY, -1 - index) })),
  ...EMPLOYEES.filter(employee => employee.terminationStatus === "Serving Notice").map((employee, index) => ({ type: "Exit Requests" as const, employeeId: employee.id, submittedOn: addDays(TODAY, -5 - index) })),
  ...approvalPool.slice(7, 9).map((employee, index) => ({ type: "Requisitions" as const, employeeId: employee.id, submittedOn: addDays(TODAY, -3 - index) })),
];

// ─── Attendance ───────────────────────────────────────────────────────────────
export const PUBLIC_HOLIDAYS: ReadonlyArray<{ name: string; date: string }> = [
  ...[2024, 2025, 2026, 2027].flatMap(year => [
    { name: "New Year's Day", date: `${year}-01-01` }, { name: "Workers' Day", date: `${year}-05-01` }, { name: "Democracy Day", date: `${year}-06-12` },
    { name: "Independence Day", date: `${year}-10-01` }, { name: "Christmas Day", date: `${year}-12-25` }, { name: "Boxing Day", date: `${year}-12-26` },
  ]),
  { name: "Good Friday", date: "2027-03-26" }, { name: "Easter Monday", date: "2027-03-29" },
].sort((a, b) => a.date.localeCompare(b.date));
const HOLIDAY_DATES = new Set(PUBLIC_HOLIDAYS.map(holiday => holiday.date));

export type AttendanceSummary = { present: number; late: number; veryLate: number; absent: number; expected: number; hours: number; lateMinutes: number; staffLate: number };
const attendanceCache = new Map<string, AttendanceSummary>();
/** One entry per expected employee per working day: active, on record and not on leave. */
export function attendanceBetween(from: string, to: string): AttendanceSummary {
  const last = earlier(to, addDays(TODAY, -1)); // today is still in progress
  const key = `${from}|${last}`;
  const cached = attendanceCache.get(key);
  if (cached) return cached;
  const summary: AttendanceSummary = { present: 0, late: 0, veryLate: 0, absent: 0, expected: 0, hours: 0, lateMinutes: 0, staffLate: 0 };
  const staffLate = new Set<number>();
  for (let date = from; date <= last; date = addDays(date, 1)) {
    if (!isWeekday(date) || HOLIDAY_DATES.has(date)) continue;
    ALL_EMPLOYEES.forEach(employee => {
      if (!onRecord(employee, date) || statusOn(employee, date) !== "Active" || leaveOn(employee, date)) return;
      summary.expected += 1;
      const roll = chance("attendance", employee.id, date);
      const spreadOf = chance("minutes", employee.id, date);
      // A minority of people account for most late arrivals.
      const prone = chance("late-prone", employee.id) < 0.25;
      const veryLate = 0.03 + (prone ? 0.06 : 0.002);
      const late = veryLate + (prone ? 0.22 : 0.014);
      if (roll < 0.03) { summary.absent += 1; return; }
      if (roll < veryLate) { summary.veryLate += 1; summary.lateMinutes += 31 + Math.floor(spreadOf * 45); staffLate.add(employee.id); summary.hours += 7 + spreadOf * 0.5; return; }
      if (roll < late) { summary.late += 1; summary.lateMinutes += 5 + Math.floor(spreadOf * 25); staffLate.add(employee.id); summary.hours += 7.5 + spreadOf * 0.6; return; }
      summary.present += 1;
      summary.hours += 7.8 + spreadOf * 0.7;
    });
  }
  summary.staffLate = staffLate.size;
  attendanceCache.set(key, summary);
  return summary;
}

// ─── Payroll ──────────────────────────────────────────────────────────────────
// Outsourced staff are paid by their vendor, so payroll covers Fulltime only.
const PAY_INDEX: Record<number, number> = { 2024: 0.86, 2025: 0.93, 2026: 1 };
/** The pay index applied to annual pay for a year (the rule payrollFor uses). */
export const payIndexFor = (year: number) => PAY_INDEX[year] ?? 1;
export type PayrollMonth = { payees: number; paid: number; failed: number; total: number; runs: number };
export function payrollFor(year: number, monthIndex: number): PayrollMonth {
  const date = earlier(monthEnd(year, monthIndex), TODAY);
  const payees = headcountOn(date).filter(employee => employee.annualPay > 0);
  const failed = Math.floor(chance("failed", year, monthIndex) * 4);
  return {
    payees: payees.length, failed, paid: payees.length - failed,
    total: Math.round(payees.reduce((sum, employee) => sum + employee.annualPay, 0) / 12 * (PAY_INDEX[year] ?? 1)),
    runs: 1 + Math.floor(chance("runs", year, monthIndex) * 3),
  };
}

// ─── Performance, learning and engagement ─────────────────────────────────────
export type Goal = { department: string; title: string; progress: number; status: "Done" | "On Track" | "Behind" };
const GOAL_TITLES = ["Service quality target", "Budget and cost control", "Team capability plan", "Process improvement"];
export const GOALS: Goal[] = DEPARTMENT_SPECS.flatMap(department => GOAL_TITLES.map(title => {
  const progress = Math.min(100, 45 + Math.floor(chance("goal", department.id, title) * 64));
  return { department: department.name, title, progress, status: progress === 100 ? "Done" : progress >= 60 ? "On Track" : "Behind" };
}));

export type Course = { title: string; enrolled: number; completed: number };
const courseOf = (title: string, rate: number, enrolled: readonly Employee[]): Course => ({
  title, enrolled: enrolled.length, completed: enrolled.filter(employee => chance("course", title, employee.id) < rate).length,
});
export const COURSES: Course[] = [
  courseOf("Data Protection Awareness", 1, EMPLOYEES),
  courseOf("Workplace Safety", 0.84, EMPLOYEES.filter(employee => employee.workArrangement !== "Remote")),
  courseOf("Leadership Essentials", 0.62, EMPLOYEES.filter(employee => CADRE_NAMES.indexOf(employee.cadre) <= 3)),
];

export function surveyResult(quarter: string, date: string) {
  const invited = headcountOn(date).filter(employee => statusOn(employee, date) === "Active" && daysBetween(employee.joinDate, date) >= 90);
  const responses = invited.filter(employee => chance("responded", quarter, employee.id) < 0.88).map(employee => {
    const mood = chance("mood", quarter, employee.id);
    return mood < 0.14 ? "detractor" : mood < 0.42 ? "passive" : "promoter";
  });
  const promoters = responses.filter(response => response === "promoter").length;
  const detractors = responses.filter(response => response === "detractor").length;
  return { invited: invited.length, responses: responses.length, promoters, detractors, passives: responses.length - promoters - detractors, score: Math.round((promoters - detractors) / responses.length * 100) };
}

// ─── Upcoming dates ───────────────────────────────────────────────────────────
const nextOccurrence = (iso: string, from: string) => {
  const candidate = `${from.slice(0, 4)}${iso.slice(4)}`;
  return candidate >= from ? candidate : `${Number(from.slice(0, 4)) + 1}${iso.slice(4)}`;
};
export const upcomingBirthdays = (limit: number) => EMPLOYEES
  .map(employee => ({ employee, date: nextOccurrence(employee.dateOfBirth, TODAY) }))
  .sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
export const upcomingAnniversaries = (limit: number) => EMPLOYEES
  .filter(employee => daysBetween(employee.joinDate, TODAY) > 330)
  .map(employee => ({ employee, date: nextOccurrence(employee.joinDate, TODAY) }))
  .map(item => ({ ...item, years: Number(item.date.slice(0, 4)) - Number(item.employee.joinDate.slice(0, 4)) }))
  .sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
