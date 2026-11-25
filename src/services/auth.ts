// ─── Auth service ──────────────────────────────────────────────────────────────
// Wraps authentication API calls.
// In mock mode returns fixture data; replace with apiClient calls when backend exists.
import { env } from "@/config/env";
import { apiClient } from "@/lib/apiClient";
import type { Session, LoginCredentials, OtpPayload, ForgotPasswordRequest, ResetPasswordPayload } from "@/types/auth";
import type { ServiceResult } from "@/types/api";
import { mockLogin, mockVerifyOtp, mockForgotPassword, mockResetPassword } from "@/fixtures/auth";

export const authService = {
  /**
   * Step 1: Submit email + password.
   * On success the backend typically returns a temporary token and sends an OTP.
   */
  async requestLogin(credentials: LoginCredentials): Promise<ServiceResult<{ message: string }>> {
    if (env.isMockApi) return mockLogin(credentials);
    try {
      const data = await apiClient.post<{ message: string }>("/auth/login", credentials);
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },

  /**
   * Step 2: Submit the OTP to get a full session token.
   */
  async verifyOtp(payload: OtpPayload): Promise<ServiceResult<Session>> {
    if (env.isMockApi) return mockVerifyOtp(payload);
    try {
      const data = await apiClient.post<Session>("/auth/verify-otp", payload);
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },

  /** Trigger a password reset email. */
  async forgotPassword(payload: ForgotPasswordRequest): Promise<ServiceResult<{ message: string }>> {
    if (env.isMockApi) return mockForgotPassword(payload);
    try {
      const data = await apiClient.post<{ message: string }>("/auth/forgot-password", payload);
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },

  /** Reset the password using a verified OTP. */
  async resetPassword(payload: ResetPasswordPayload): Promise<ServiceResult<{ message: string }>> {
    if (env.isMockApi) return mockResetPassword(payload);
    try {
      const data = await apiClient.post<{ message: string }>("/auth/reset-password", payload);
      return { ok: true, data };
    } catch (e: unknown) {
      return { ok: false, error: { status: 500, message: String(e) } };
    }
  },

  /** Invalidate the session server-side. */
  async logout(): Promise<void> {
    if (env.isMockApi) return;
    try { await apiClient.post("/auth/logout"); } catch { /* best-effort */ }
  },
};
