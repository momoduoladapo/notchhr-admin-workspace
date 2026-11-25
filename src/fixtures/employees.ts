// ─── Employee fixtures (mock adapter) ────────────────────────────────────────
// Development-only static data. Replace with real API when backend exists.
import type { EmployeeListItem, EmployeeListParams } from "@/types/employee";
import type { PaginatedResponse, ServiceResult } from "@/types/api";
import { EMPLOYEES as DIRECTORY } from "@/app/workforce";

// ── Static dataset ────────────────────────────────────────────────────────────
// The same records the employee directory shows. Export so searchService can use it.
export const EMPLOYEES: EmployeeListItem[] = DIRECTORY.map(employee => ({ ...employee, terminationStatus: "Active" as const }));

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
