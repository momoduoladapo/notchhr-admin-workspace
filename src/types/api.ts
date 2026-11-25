// ─── Shared API types ─────────────────────────────────────────────────────────

/** Standard paginated response envelope from the backend. */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Standard sort direction. */
export type SortDirection = "asc" | "desc";

/** Standard query parameters for list endpoints. */
export interface ListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortKey?: string;
  sortDir?: SortDirection;
  [key: string]: string | number | boolean | undefined;
}

/** Standard API error shape. */
export interface ApiError {
  status: number;
  message: string;
  code?: string;
}

/** Wrapper returned by service functions — either data or an error. */
export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };
