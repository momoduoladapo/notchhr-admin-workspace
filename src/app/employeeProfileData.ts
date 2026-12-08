import { CADRE_NAMES, EMPLOYEES, employeeById, formatDate, fullName, leaveFor, probationStatus, TODAY, type Employee } from "./workforce";

export type ProfileEmployeeSource = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  jobRole: string;
  cadre: string;
  state: string;
  country: string;
  status: string;
  department: string;
  branch: string;
  annualSalary: string;
  createdAt: string;
  staffId: string;
};

export type ProfileLoan = {
  reference: string;
  loanType: string;
  loanAmount: number;
  repaymentAmount: number;
  outstandingBalance: number;
  startDate: string;
  status: "Active" | "Completed" | "Pending";
};

const MANAGERS = [
  ["Michael Johnson", "Head of Operations"],
  ["Amaka Eze", "Engineering Manager"],
  ["Sarah Mensah", "Product Manager"],
  ["John Adewale", "Design Lead"],
  ["Grace Okafor", "People Operations Manager"],
] as const;

const PEOPLE = [
  ["Daniel Okafor", "Product Designer"],
  ["Grace Emmanuel", "HR Officer"],
  ["Samuel Adeyemi", "Operations Analyst"],
  ["Amina Bello", "Customer Success Officer"],
  ["Chinedu Eze", "Software Engineer"],
  ["Tolu Ibrahim", "Finance Associate"],
  ["Ngozi Okeke", "Compliance Officer"],
  ["Ibrahim Musa", "Data Analyst"],
  ["Funke Adebayo", "Product Manager"],
  ["David Nwosu", "QA Engineer"],
  ["Zainab Lawal", "People Operations Officer"],
  ["Kelvin Udo", "Business Analyst"],
] as const;

function seedFor(employee: ProfileEmployeeSource) {
  return [...`${employee.id}-${employee.email}`].reduce(
    (total, character) => ((total * 31) + character.charCodeAt(0)) >>> 0,
    17,
  );
}

function parseAmount(value: string) {
  const amount = Number(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

function round(value: number, unit = 1000) {
  return Math.round(value / unit) * unit;
}

function isoDate(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * The tax relief types in the Employee Profile (Salary and Benefits → Tax Relief). The Tax Relief
 * records use this same list, so there is one source for relief types.
 */
export const TAX_RELIEF_TYPES = ["Rent Relief", "NHIA", "NHIS", "NHF"] as const;

export function createEmployeeProfileData(employee: ProfileEmployeeSource) {
  const seed = seedFor(employee);
  const isEsther = employee.id === 1;
  // Directory employees use their own record; people opened from elsewhere fall back to illustrative values.
  const record: Employee | undefined = employeeById(employee.id);
  const role = employee.jobRole || "Operations Associate";
  const department = employee.department && employee.department !== "No Department" ? employee.department : "Operations";
  const annualSalary = parseAmount(employee.annualSalary) || round(3_600_000 + (seed % 8) * 600_000);
  const monthlySalary = annualSalary / 12;
  const monthlyTax = isEsther ? 839_102.66 : round(monthlySalary * (0.075 + (seed % 5) / 100), 100);
  const annualTax = monthlyTax * 12;
  const monthlyPension = isEsther ? 45_000 : round(monthlySalary * 0.08, 100);
  const annualPension = monthlyPension * 12;
  const fallbackManager = MANAGERS[seed % MANAGERS.length];
  const managerRecord = record?.managerId ? employeeById(record.managerId) : undefined;
  const manager = record
    ? managerRecord ? { name: fullName(managerRecord), role: managerRecord.jobRole, department: managerRecord.department } : null
    : { name: fallbackManager[0], role: fallbackManager[1], department };
  const subordinates = record
    ? EMPLOYEES.filter(item => item.managerId === record.id).map(item => ({ name: fullName(item), role: item.jobRole, department: item.department }))
    : Array.from({ length: 12 }, (_, index) => PEOPLE[(seed + index) % PEOPLE.length]).map(([name, personRole]) => ({ name, role: personRole, department }));
  // Teammates: current colleagues in the same team. Not the same as direct reports.
  const teammates = record
    ? EMPLOYEES.filter(item => item.id !== record.id && !item.exitDate && item.department === record.department && item.team === record.team)
      .sort((a, b) => CADRE_NAMES.indexOf(a.cadre) - CADRE_NAMES.indexOf(b.cadre) || fullName(a).localeCompare(fullName(b)))
      .map(item => ({ name: fullName(item), role: item.jobRole, department: item.department }))
    : subordinates;
  const leaves = leaveFor(employee.id).filter(item => item.start <= "2027-12-31").sort((a, b) => b.start.localeCompare(a.start))
    .map(item => ({ type: item.type, start: formatDate(item.start), end: formatDate(item.end), days: item.days, status: item.status }));
  const usedThisYear = (type: string) => leaveFor(employee.id)
    .filter(item => item.type === type && item.status === "Approved" && item.start.startsWith(TODAY.slice(0, 4)) && item.start <= TODAY)
    .reduce((sum, item) => sum + item.days, 0);
  const parental = record?.gender === "Male" ? ["Paternity Leave", 10] as const : ["Maternity Leave", 90] as const;
  const leaveBalances = ([["Annual Leave", 20], ["Sick Leave", 10], parental] as const).map(([type, total]) => ({ type, total, used: Math.min(total, usedThisYear(type)) }));
  // Earlier roles and study finish before the employee joined, and fit their age.
  const birthYear = Number(record?.dateOfBirth.slice(0, 4) ?? 1990 + (seed % 6));
  const joinYear = Number(record?.joinDate.slice(0, 4) ?? 2023);
  const baseRole = role.replace(/^(Senior|Associate|Junior) /, "");
  // Everyone has two earlier roles. They are placed, most recent first, in the time
  // before the employee joined; for recent graduates they are national service,
  // a graduate internship or student industrial training, so dates stay realistic.
  const graduationYear = Math.min(birthYear + 22, joinYear);
  const university = ["University of Lagos", "University of Ibadan", "Covenant University", "University of Nigeria"][seed % 4];
  const country = record?.country ?? "Nigeria";
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthOf = (year: number, month: number) => year * 12 + month;
  const monthLabel = (index: number) => `${MONTHS[index % 12]} ${Math.floor(index / 12)}`;
  const joinMonth = record ? monthOf(Number(record.joinDate.slice(0, 4)), Number(record.joinDate.slice(5, 7)) - 1) : monthOf(joinYear, 0);
  const graduationMonth = monthOf(graduationYear, 6);
  const nationalService = country === "Nigeria" ? { organisation: "National Youth Service Corps", jobRole: `Corps Member, ${department}` }
    : country === "Ghana" ? { organisation: "National Service Secretariat", jobRole: `National Service Personnel, ${department}` }
      : { organisation: ["BrightPath Solutions", "PrimeWorks Limited", "Northstar Consulting"][(seed + 1) % 3], jobRole: `Graduate Trainee, ${department}` };
  const candidates = [
    { organisation: ["BrightPath Solutions", "PrimeWorks Limited", "Northstar Consulting"][seed % 3], jobRole: record && CADRE_NAMES.indexOf(record.cadre) <= 2 ? `Senior ${department} Officer` : baseRole, start: monthOf(joinYear - 4, 0), end: monthOf(joinYear - 1, 11), standard: true },
    { organisation: "Oakridge Services", jobRole: `${department} Assistant`, start: monthOf(joinYear - 7, 0), end: monthOf(joinYear - 5, 11), standard: true },
    { ...nationalService, start: graduationMonth + 2, end: graduationMonth + 13 },
    { organisation: ["Northstar Consulting", "BrightPath Solutions", "PrimeWorks Limited"][seed % 3], jobRole: `Graduate Intern, ${department}`, start: graduationMonth + 1, end: joinMonth - 1 },
    { organisation: university, jobRole: "Student Research Assistant", start: monthOf(graduationYear, 0), end: monthOf(graduationYear, 4) },
    { organisation: "Oakridge Services", jobRole: `Industrial Trainee, ${department}`, start: monthOf(graduationYear - 1, 5), end: monthOf(graduationYear - 1, 10) },
    { organisation: "PrimeWorks Limited", jobRole: "Summer Intern", start: monthOf(graduationYear - 2, 5), end: monthOf(graduationYear - 2, 7) },
  ];
  let cursor = joinMonth;
  const earlierRoles: Array<{ id: number; organisation: string; jobRole: string; period: string }> = [];
  for (const { start, end, standard, ...item } of candidates) {
    if (earlierRoles.length === 2) break;
    const fits = end < cursor && end - start >= 2 && (!standard || Math.floor(start / 12) >= birthYear + 21);
    if (!fits) continue;
    earlierRoles.push({ id: earlierRoles.length + 2, ...item, period: `${monthLabel(start)} - ${monthLabel(end)}` });
    cursor = start;
  }
  const secondarySchool = ({
    Nigeria: ["Federal Government College Ijanikin", "Loyola Jesuit College Abuja", "Corona Secondary School Agbara", "Greensprings School Lagos"],
    Ghana: ["Achimota School", "Ghana International School"],
    Kenya: ["Braeburn School", "Hillcrest Secondary School"],
    "South Africa": ["Greenside High School", "Northcliff High School"],
  } as Record<string, string[]>)[country] ?? ["Federal Government College Ijanikin"];
  const schoolCertificate = ({ Ghana: "WASSCE", Kenya: "KCSE", "South Africa": "National Senior Certificate" } as Record<string, string>)[country] ?? "Senior School Certificate (WASSCE)";
  const cadreLevel = CADRE_NAMES.indexOf(employee.cadre);
  const loanAmount = round(monthlySalary * (2 + (seed % 3)), 10_000);
  const loanPaidMonths = 2 + (seed % 5);
  const repaymentAmount = round(loanAmount / 12, 100);
  const outstandingBalance = Math.max(0, loanAmount - repaymentAmount * loanPaidMonths);
  const phoneSuffix = String(1_000_000 + (seed % 8_999_999));
  const socialHandle = `${employee.firstName}-${employee.lastName || "profile"}-${employee.id}`.toLowerCase().replace(/[^a-z0-9-]/g, "");
  const roleLower = role.toLowerCase();
  const roleCompetency = roleLower.includes("engineer") || roleLower.includes("developer")
    ? "Software Development"
    : roleLower.includes("finance") || roleLower.includes("account")
      ? "Financial Analysis"
      : roleLower.includes("design")
        ? "Product Design"
        : roleLower.includes("hr") || roleLower.includes("people")
          ? "People Operations"
          : "Operational Planning";

  const loans: ProfileLoan[] = [
    {
      reference: `ILL-LN-${employee.id}-01`,
      loanType: seed % 2 ? "Personal Loan" : "Asset Finance",
      loanAmount,
      repaymentAmount,
      outstandingBalance,
      startDate: isoDate(2026, 2 + (seed % 5), 5 + (seed % 18)),
      status: outstandingBalance > 0 ? "Active" : "Completed",
    },
    {
      reference: `ILL-LN-${employee.id}-02`,
      loanType: "Emergency Loan",
      loanAmount: round(monthlySalary * 0.6, 5_000),
      repaymentAmount: round(monthlySalary * 0.1, 1_000),
      outstandingBalance: 0,
      startDate: isoDate(2025, 4 + (seed % 5), 8 + (seed % 12)),
      status: "Completed",
    },
  ];

  const taxHistory = ["November", "October", "September", "August"].map((month, index) => ({
    month: `${month} 2026`,
    amount: isEsther ? [839_102.66, 810_500, 795_200, 790_000][index] : monthlyTax - index * round(monthlyTax * 0.012, 10),
    status: "Processed",
  }));

  const pensionHistory = ["November", "October", "September", "August"].map((month, index) => ({
    month: `${month} 2026`,
    employee: monthlyPension,
    employer: round(monthlyPension * 1.25, 100),
    total: monthlyPension + round(monthlyPension * 1.25, 100),
    status: index === 0 ? "Pending Remittance" : "Remitted",
  }));

  return {
    illustrative: !isEsther,
    socialProfilesIllustrative: true,
    biodata: {
      phone: isEsther ? "08101799499" : `080${phoneSuffix.padStart(8, "1")}`,
      email: employee.email,
      birthday: record ? formatDate(record.dateOfBirth) : `${["January", "March", "May", "July", "October"][seed % 5]} ${4 + (seed % 23)}, ${1987 + (seed % 10)}`,
      address: `${12 + (seed % 70)} ${["Adeola Odeku", "Bourdillon", "Herbert Macaulay", "Aminu Kano", "Peter Odili"][seed % 5]} Street, ${employee.state || "Lagos"}, ${employee.country || "Nigeria"}`,
      gender: record ? record.gender : seed % 2 ? "Female" : "Male",
      linkedin: `https://www.linkedin.com/in/${socialHandle}`,
      facebook: `https://www.facebook.com/${socialHandle.replace(/-/g, ".")}`,
      instagram: `https://www.instagram.com/${socialHandle.replace(/-/g, ".")}`,
      tiktok: `https://www.tiktok.com/@${socialHandle.replace(/-/g, ".")}`,
      x: `https://x.com/${socialHandle.replace(/-/g, "_")}`,
    },
    manager,
    leaveBalances,
    probation: record ? probationStatus(record) : "Not recorded",
    suggestedCadre: cadreLevel > 1 ? CADRE_NAMES[cadreLevel - 1] : "No Suggestion",
    subordinates,
    teammates,
    salary: { monthly: monthlySalary, annual: annualSalary },
    tax: { currentMonth: monthlyTax, annual: annualTax, total: isEsther ? 5_034_615.96 : monthlyTax * 11, history: taxHistory },
    pension: {
      pfa: ["Stanbic IBTC Pension", "ARM Pension", "Leadway Pensure", "Premium Pension"][seed % 4],
      rsaId: `PEN-${String(100000 + (seed % 899999))}`,
      monthly: monthlyPension,
      annual: annualPension,
      status: "Active",
      history: pensionHistory,
    },
    loans,
    benefits: [
      { reference: `ILL-BEN-${employee.id}-01`, name: "Health Insurance", provider: seed % 2 ? "AXA Mansard HMO" : "Leadway Health", amount: round(monthlySalary * 0.025, 100) * 12, date: "2026-01-15", status: "Active" },
      { reference: `ILL-BEN-${employee.id}-02`, name: "Group Life Insurance", provider: "Leadway Assurance", amount: round(monthlySalary * 0.008, 100) * 12, date: "2026-01-15", status: "Active" },
      { reference: `ILL-BEN-${employee.id}-03`, name: "Transport Allowance", provider: "NotchHR Payroll", amount: round(monthlySalary * 0.06, 100) * 12, date: "2026-01-31", status: "Active" },
    ],
    bonuses: [
      { reference: `ILL-BON-${employee.id}-01`, type: "Performance Bonus", amount: round(monthlySalary * 0.35, 1000), date: "2026-09-30", status: "Paid" },
      { reference: `ILL-BON-${employee.id}-02`, type: "Year-end Bonus", amount: round(monthlySalary * 0.5, 1000), date: "2026-12-20", status: "Scheduled" },
    ],
    deductions: [
      { reference: `ILL-DED-${employee.id}-01`, type: "Pension Contribution", amount: monthlyPension, date: "2026-11-30", status: "Active" },
      { reference: `ILL-DED-${employee.id}-02`, type: "Employee Welfare", amount: round(monthlySalary * 0.005, 100), date: "2026-11-30", status: "Active" },
    ],
    taxReliefs: [
      { type: TAX_RELIEF_TYPES[0], amount: round(Math.min(monthlySalary * 0.05, 50_000), 100) * 12, status: "Applied" },
      { type: TAX_RELIEF_TYPES[1], amount: round(monthlySalary * 0.01, 100) * 12, status: "Applied" },
      { type: TAX_RELIEF_TYPES[2], amount: round(monthlySalary * 0.0075, 100) * 12, status: "Active" },
      { type: TAX_RELIEF_TYPES[3], amount: round(monthlySalary * 0.025, 100) * 12, status: "Active" },
    ],
    competencies: isEsther ? [
      { id: 1, competency: "Communication", proficiency: "Advanced", experience: "4 years" },
      { id: 2, competency: "Team Collaboration", proficiency: "Advanced", experience: "4 years" },
      { id: 3, competency: "Problem Solving", proficiency: "Intermediate", experience: "3 years" },
      { id: 4, competency: "Time Management", proficiency: "Advanced", experience: "4 years" },
      { id: 5, competency: "Leadership", proficiency: "Intermediate", experience: "2 years" },
    ] : [
      { id: 1, competency: roleCompetency, proficiency: seed % 3 === 0 ? "Expert" : "Advanced", experience: `${3 + (seed % 7)} years` },
      { id: 2, competency: "Communication", proficiency: "Advanced", experience: `${3 + (seed % 5)} years` },
      { id: 3, competency: "Problem Solving", proficiency: "Advanced", experience: `${2 + (seed % 6)} years` },
      { id: 4, competency: "Team Collaboration", proficiency: seed % 2 ? "Advanced" : "Intermediate", experience: `${3 + (seed % 5)} years` },
    ],
    academics: isEsther ? [
      { id: 1, institution: "University of Lagos", qualification: "Bachelor's Degree", course: "Business Administration", year: "2020" },
      { id: 2, institution: "Lagos State Polytechnic", qualification: "Diploma", course: "Business Studies", year: "2017" },
      { id: 3, institution: "Yaba College of Technology", qualification: "National Diploma", course: "Office Technology and Management", year: "2014" },
      { id: 4, institution: "Queen's College Lagos", qualification: "Senior School Certificate", course: "Commercial Studies", year: "2012" },
    ] : [
      { id: 1, institution: ["University of Lagos", "University of Ibadan", "Covenant University", "University of Nigeria"][seed % 4], qualification: "Bachelor's Degree", course: roleLower.includes("engineer") ? "Computer Science" : roleLower.includes("finance") ? "Accounting" : "Business Administration", year: String(Math.min(birthYear + 22, joinYear)) },
      { id: 2, institution: "Lagos Business School", qualification: "Professional Certificate", course: roleCompetency, year: String(Math.min(joinYear, Math.max(birthYear + 23, joinYear - (seed % 3)))) },
      { id: 3, institution: secondarySchool[seed % secondarySchool.length], qualification: schoolCertificate, course: roleLower.includes("engineer") || roleLower.includes("data") || roleLower.includes("developer") ? "Science" : roleLower.includes("finance") || roleLower.includes("account") || roleLower.includes("sales") ? "Commercial" : "Arts and Humanities", year: String(birthYear + 17) },
    ],
    workHistory: isEsther ? [
      { id: 1, organisation: "CRE8NG DIGITAL INNOVATION", jobRole: role, period: `${employee.createdAt} - Present`, supplied: true },
      { id: 2, organisation: "BrightPath Solutions", jobRole: "Administrative Assistant", period: "Jan 2022 - Jan 2025" },
      { id: 3, organisation: "PrimeWorks Ltd", jobRole: "Office Assistant", period: "Mar 2020 - Dec 2021" },
      { id: 4, organisation: "Oakridge Consulting", jobRole: "Front Desk Officer", period: "Jan 2018 - Feb 2020" },
    ] : [
      { id: 1, organisation: "CRE8NG DIGITAL INNOVATION", jobRole: role, period: `${employee.createdAt} - Present`, supplied: true },
      ...earlierRoles,
    ],
    requests: {
      cashAdvances: [
        { reference: `ILL-CA-${employee.id}-01`, amount: round(monthlySalary * 0.2, 1000), date: "2026-10-12", status: "Approved" },
        { reference: `ILL-CA-${employee.id}-02`, amount: round(monthlySalary * 0.1, 1000), date: "2026-07-05", status: "Repaid" },
      ],
      reimbursements: [
        { reference: `ILL-RE-${employee.id}-01`, description: "Client meeting transport", amount: 18_500 + (seed % 5) * 1_000, date: "2026-11-08", status: "Approved" },
        { reference: `ILL-RE-${employee.id}-02`, description: "Professional subscription", amount: 35_000 + (seed % 4) * 2_500, date: "2026-08-19", status: "Paid" },
      ],
      workTools: [
        { reference: `ILL-WT-${employee.id}-01`, item: roleLower.includes("design") ? "MacBook Pro 14”" : "Dell Latitude Laptop", issued: "2025-06-14", condition: "Good", status: "Assigned" },
        { reference: `ILL-WT-${employee.id}-02`, item: "Noise-cancelling Headset", issued: "2026-02-03", condition: "Excellent", status: "Assigned" },
      ],
      consumables: [
        { reference: `ILL-CON-${employee.id}-01`, item: "Office stationery pack", quantity: 2 + (seed % 3), date: "2026-11-04", status: "Issued" },
        { reference: `ILL-CON-${employee.id}-02`, item: "Printer toner allocation", quantity: 1, date: "2026-09-16", status: "Issued" },
      ],
    },
    attendance: [0.78, 0.9, 0.84, 0.96, 0.88, 0.16, 0.08].map((value, index) => Math.min(1, value - ((seed + index) % 4) * 0.02)),
    leaves,
    trainings: [
      { training: `${roleCompetency} Masterclass`, date: "Feb 12, 2026", duration: 6, status: "Completed" },
      { training: "Data Protection Awareness", date: "May 20, 2026", duration: 3, status: "Completed" },
      { training: "Leadership Essentials", date: "Aug 14, 2026", duration: 4, status: seed % 2 ? "Completed" : "In Progress" },
    ],
    discipline: [
      { type: "Disciplinary", reference: `ILL-DISC-${employee.id}-01`, issued: "Mar 12, 2026", category: "Attendance Review", penalty: "Verbal Guidance", description: "Attendance pattern reviewed with the employee and expectations documented.", status: "Resolved" },
    ],
    grievances: [
      { type: "Grievance", reference: `ILL-GRV-${employee.id}-01`, issued: "Jun 18, 2026", category: "Workplace Support", penalty: "No penalty", description: "Workplace support request reviewed and resolved with the employee.", status: "Resolved" },
    ],
  };
}
