// ─── Employee service ─────────────────────────────────────────────────────────
import { env } from "@/config/env";
import { apiClient } from "@/lib/apiClient";
import type { EmployeeListItem, EmployeeListParams, EmployeeProfile } from "@/types/employee";
import type { PaginatedResponse, ServiceResult } from "@/types/api";
import { mockListEmployees, mockGetEmployee } from "@/fixtures/employees";

export const employeeService = {
  /** Fetch a paginated, filtered, sorted list of employees. */
  async list(params: EmployeeListParams): Promise<ServiceResult<PaginatedResponse<EmployeeListItem>>> {
    if (env.isMockApi) return mockListEmployees(params);
    try {
      const data = await apiClient.get<PaginatedResponse<EmployeeListItem>>("/employees", {
        page: params.page,
        pageSize: params.pageSize,
        search: params.search,
        status: params.status === "All" ? undefined : params.status,
        sortKey: params.sortKey as string | undefined,
        sortDir: params.sortDir,
      });
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },

  /** Fetch a single employee's full profile. */
  async getById(id: number | string): Promise<ServiceResult<EmployeeProfile>> {
    if (env.isMockApi) return mockGetEmployee(Number(id));
    try {
      const data = await apiClient.get<EmployeeProfile>(`/employees/${id}`);
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },
};
