// ─── Search service ───────────────────────────────────────────────────────────
import { env } from "@/config/env";
import { apiClient } from "@/lib/apiClient";
import type { ServiceResult } from "@/types/api";

export interface SearchEmployeeResult {
  id: number;
  name: string;
  role: string;
  department: string;
  avatar?: string;
}

export interface SearchResults {
  employees: SearchEmployeeResult[];
  hasMore: boolean;
}

export const searchService = {
  /** Full-text search across employees. Debounce on the call site. */
  async query(q: string): Promise<ServiceResult<SearchResults>> {
    if (!q.trim()) {
      return { ok: true, data: { employees: [], hasMore: false } };
    }
    if (env.isMockApi) {
      await new Promise(r => setTimeout(r, 150));
      // Filter the mock employee list
      const { EMPLOYEES } = await import("@/fixtures/employees");
      const lower = q.toLowerCase();
      const matched = EMPLOYEES
        .filter(
          e =>
            `${e.firstName} ${e.lastName}`.toLowerCase().includes(lower) ||
            e.email.toLowerCase().includes(lower) ||
            e.jobRole.toLowerCase().includes(lower) ||
            e.department.toLowerCase().includes(lower)
        )
        .slice(0, 8)
        .map(e => ({
          id: e.id,
          name: `${e.firstName} ${e.lastName}`,
          role: e.jobRole,
          department: e.department,
          avatar: e.avatar,
        }));
      return { ok: true, data: { employees: matched, hasMore: matched.length === 8 } };
    }
    try {
      const data = await apiClient.get<SearchResults>("/search", { q });
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },
};
