// ─── HTTP API client ───────────────────────────────────────────────────────────
// Centralised fetch wrapper used by all service modules.
// Attach real backend URL via VITE_API_BASE_URL in .env.
import { env } from "@/config/env";
import type { ApiError } from "@/types/api";

// ── Logout callback ────────────────────────────────────────────────────────────
// Set by AuthProvider so the client can trigger logout on 401.
let onUnauthorized: (() => void) | null = null;

export function registerUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

// ── Core request function ──────────────────────────────────────────────────────

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Additional query parameters appended to the URL. */
  params?: Record<string, string | number | boolean | undefined>;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  if (env.isMockApi || !env.apiBaseUrl) {
    throw new Error(
      `API client called in mock mode for path: ${path}. ` +
        "Use the service's mock adapter instead."
    );
  }

  const { body, params, headers: extraHeaders, ...rest } = options;

  // Build URL with query params
  const url = new URL(`${env.apiBaseUrl}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
  }

  // Read token from localStorage
  const token =
    typeof localStorage !== "undefined"
      ? localStorage.getItem(env.tokenKey)
      : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extraHeaders ?? {}),
  };

  const response = await fetch(url.toString(), {
    ...rest,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (response.status === 401) {
    onUnauthorized?.();
    const err: ApiError = { status: 401, message: "Session expired. Please sign in again." };
    throw err;
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const json = await response.json();
      message = json?.message ?? message;
    } catch {
      // non-JSON error body — keep default message
    }
    const err: ApiError = { status: response.status, message };
    throw err;
  }

  // 204 No Content
  if (response.status === 204) return undefined as unknown as T;

  return response.json() as Promise<T>;
}

// ── Convenience helpers ────────────────────────────────────────────────────────

export const apiClient = {
  get: <T>(path: string, params?: RequestOptions["params"]) =>
    request<T>(path, { method: "GET", params }),

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body }),

  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body }),

  delete: <T>(path: string) =>
    request<T>(path, { method: "DELETE" }),
};
