// ─── Employee fixtures (mock adapter) ────────────────────────────────────────
// Development-only static data. Replace with real API when backend exists.
import type { EmployeeListItem, EmployeeListParams } from "@/types/employee";
import type { PaginatedResponse, ServiceResult } from "@/types/api";
import { employeePhoto } from "@/app/components/EmployeeAvatar";

// ── Static dataset ────────────────────────────────────────────────────────────
// Sourced from the original AllEmployeesPage data. Export so searchService can use it.
export const EMPLOYEES: EmployeeListItem[] = [
  { id: 1,  firstName: "Odunola",   lastName: "Oseni",    email: "ooseni705@gmail.com",       type: "clocked", jobRole: "Manager of Quality Assurance", team: "TEST TEAM 2026",    cadre: "MY HOUR",      state: "Benue",  country: "Nigeria", status: "Active Employee",   terminationStatus: "Active",     department: "SpaceX",          branch: "eeffff",       annualSalary: "₦1,200.00",        category: "", createdAt: "Apr 10, 2023", profile: 100, salary: "***********",        staffId: "23409",      avatar: employeePhoto("Odunola Oseni") },
  { id: 2,  firstName: "Chika",     lastName: "Oseni",    email: "ooseni@atb.tech",            type: "clocked", jobRole: "Back-end Developer",           team: "",                  cadre: "",             state: "",       country: "",        status: "Active Employee",   terminationStatus: "Active",     department: "MOBILE",          branch: "eeffff",       annualSalary: "₦3,600,000.00",    category: "", createdAt: "Apr 25, 2023", profile: 100, salary: "***************",    staffId: "LAC/2025",   avatar: employeePhoto("Chika Oseni") },
  { id: 3,  firstName: "Sarah",     lastName: "NewOrg",   email: "sarah@myxalary.com",         type: "clocked", jobRole: "",                             team: "",                  cadre: "consultant 1", state: "",       country: "",        status: "Inactive Employee", terminationStatus: "Terminated", department: "MOBILE",          branch: "IKOYI BRANCH", annualSalary: "",                 category: "", createdAt: "May 8, 2023",  profile: 93,  salary: "*********",         staffId: "Testfghj",   avatar: employeePhoto("Sarah NewOrg") },
  { id: 4,  firstName: "Idris",     lastName: "Adeniji",  email: "soyebola@atb.tech",          type: "clocked", jobRole: "Marketing Executive",          team: "",                  cadre: "",             state: "Lagos",  country: "Norway",  status: "Inactive Employee", terminationStatus: "Terminated", department: "INTELLECTUAL P",  branch: "IKOYI BRANCH", annualSalary: "₦3,600,000.00",    category: "", createdAt: "May 15, 2023", profile: 100, salary: "***************",    staffId: "1",          avatar: employeePhoto("Idris Adeniji") },
  { id: 5,  firstName: "Ahmad",     lastName: "Adeniji",  email: "idrisade@atbtechsoft.com",   type: "clocked", jobRole: "Quality Manager",              team: "TEST TEAM 2026",    cadre: "consultant 1", state: "Lagos",  country: "Norway",  status: "Active Employee",   terminationStatus: "Active",     department: "SpaceX",          branch: "HYBRID",       annualSalary: "₦7,200.00",        category: "", createdAt: "May 15, 2023", profile: 100, salary: "***********",        staffId: "2",          avatar: employeePhoto("Ahmad Adeniji") },
  { id: 6,  firstName: "Eyimofe",   lastName: "Adeniji",  email: "bayp@gmail.com",             type: "clocked", jobRole: "",                             team: "FOOD PRODUCTION TEAM", cadre: "SUPREME",   state: "Lagos",  country: "Norway",  status: "Active Employee",   terminationStatus: "Active",     department: "Simeon Group",    branch: "No Branch",    annualSalary: "₦7,200.00",        category: "", createdAt: "May 15, 2023", profile: 100, salary: "***********",        staffId: "3",          avatar: employeePhoto("Eyimofe Adeniji") },
  { id: 7,  firstName: "Kenny",     lastName: "Adeniji",  email: "baypokocha@gmail.com",       type: "clocked", jobRole: "Business Analyst",             team: "",                  cadre: "MY HOUR",      state: "Lagos",  country: "Nigeria", status: "Active Employee",   terminationStatus: "Active",     department: "MOBILE",          branch: "HYBRID",       annualSalary: "₦3,600,000.00",    category: "", createdAt: "May 15, 2023", profile: 100, salary: "***************",    staffId: "4",          avatar: employeePhoto("Kenny Adeniji") },
  { id: 8,  firstName: "Victoria",  lastName: "Adeniji",  email: "victoria.adeniji@company.ng",type: "clocked", jobRole: "HR Specialist",                team: "",                  cadre: "",             state: "Abuja",  country: "Nigeria", status: "Active Employee",   terminationStatus: "Active",     department: "HR & Admin",      branch: "HQ",           annualSalary: "₦4,800,000.00",    category: "", createdAt: "Jun 1, 2023",  profile: 100, salary: "***************",    staffId: "5",          avatar: employeePhoto("Victoria Adeniji") },
  { id: 9,  firstName: "Folashade", lastName: "Adeniji",  email: "fola.adeniji@company.ng",    type: "clocked", jobRole: "Financial Analyst",            team: "",                  cadre: "",             state: "Lagos",  country: "Nigeria", status: "Active Employee",   terminationStatus: "Active",     department: "Finance",         branch: "HQ",           annualSalary: "₦6,000,000.00",    category: "", createdAt: "Jun 8, 2023",  profile: 100, salary: "***************",    staffId: "6",          avatar: employeePhoto("Folashade Adeniji") },
  { id: 10, firstName: "Peter",     lastName: "Peter",    email: "peter.peter@company.ng",     type: "clocked", jobRole: "Operations Lead",              team: "",                  cadre: "",             state: "Lagos",  country: "Nigeria", status: "Active Employee",   terminationStatus: "Active",     department: "Operations",      branch: "HQ",           annualSalary: "₦5,400,000.00",    category: "", createdAt: "Jun 12, 2023", profile: 100, salary: "***************",    staffId: "7",          avatar: employeePhoto("Peter Peter") },
  { id: 11, firstName: "Amaka",     lastName: "Eze",      email: "amaka.eze@company.ng",       type: "clocked", jobRole: "Engineering Manager",          team: "",                  cadre: "Professional", state: "Lagos",  country: "Nigeria", status: "Active Employee",   terminationStatus: "Active",     department: "Engineering",     branch: "HQ",           annualSalary: "₦9,600,000.00",    category: "", createdAt: "Jan 3, 2020",  profile: 100, salary: "*****************",  staffId: "ENG001",     avatar: employeePhoto("Amaka Eze") },
];

// ── Mock adapter ──────────────────────────────────────────────────────────────

const delay = (ms = 350) => new Promise<void>(r => setTimeout(r, ms));

export async function mockListEmployees(
  params: EmployeeListParams
): Promise<ServiceResult<PaginatedResponse<EmployeeListItem>>> {
  await delay();

  const { page, pageSize, search = "", status = "All", sortKey, sortDir = "asc" } = params;

  // Filter
  const lower = search.toLowerCase();
  let filtered = EMPLOYEES.filter(e => {
    const matchQ =
      !lower ||
      e.firstName.toLowerCase().includes(lower) ||
      e.lastName.toLowerCase().includes(lower) ||
      e.email.toLowerCase().includes(lower) ||
      e.staffId.toLowerCase().includes(lower) ||
      e.jobRole.toLowerCase().includes(lower) ||
      e.department.toLowerCase().includes(lower) ||
      e.branch.toLowerCase().includes(lower);
    const matchS = status === "All" || e.status === status;
    return matchQ && matchS;
  });

  // Sort
  if (sortKey) {
    filtered = [...filtered].sort((a, b) => {
      const av = String(a[sortKey as keyof EmployeeListItem] ?? "").toLowerCase();
      const bv = String(b[sortKey as keyof EmployeeListItem] ?? "").toLowerCase();
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }

  // Paginate
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const data = filtered.slice(start, start + pageSize);

  return {
    ok: true,
    data: { data, total, page: safePage, pageSize, totalPages },
  };
}

export async function mockGetEmployee(
  id: number
): Promise<ServiceResult<EmployeeListItem>> {
  await delay(200);
  const emp = EMPLOYEES.find(e => e.id === id);
  if (!emp) {
    return { ok: false, error: { status: 404, message: "Employee not found." } };
  }
  return { ok: true, data: emp };
}
