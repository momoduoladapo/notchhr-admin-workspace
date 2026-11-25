// ─── Auth fixtures (mock adapter) ────────────────────────────────────────────
// Used only when VITE_MOCK_API=true or VITE_API_BASE_URL is empty.
// Replace by wiring authService to the real backend.
import type { Session, LoginCredentials, OtpPayload, ForgotPasswordRequest, ResetPasswordPayload } from "@/types/auth";
import type { ServiceResult } from "@/types/api";

const MOCK_DELAY = 1000;
const delay = (ms = MOCK_DELAY) => new Promise<void>(r => setTimeout(r, ms));

/** Build a mock session for development. */
export function buildMockSession(orgId = "notchhr-000", email = "admin@notchhr.io"): Session {
  return {
    token: "mock-dev-token",
    user: {
      id: "mock-user-001",
      email,
      name: "Demo Admin",
      role: "admin",
      orgId,
    },
    expiresAt: null,
  };
}

// ── Mock implementations ──────────────────────────────────────────────────────
// These accept any valid-looking inputs so the demo flow works without a backend.

export async function mockLogin(
  _credentials: LoginCredentials
): Promise<ServiceResult<{ message: string }>> {
  await delay();
  return { ok: true, data: { message: "OTP sent to your email address." } };
}

export async function mockVerifyOtp(
  _payload: OtpPayload
): Promise<ServiceResult<Session>> {
  await delay(800);
  return { ok: true, data: buildMockSession() };
}

export async function mockForgotPassword(
  _payload: ForgotPasswordRequest
): Promise<ServiceResult<{ message: string }>> {
  await delay();
  return { ok: true, data: { message: "Verification code sent." } };
}

export async function mockResetPassword(
  _payload: ResetPasswordPayload
): Promise<ServiceResult<{ message: string }>> {
  await delay(800);
  return { ok: true, data: { message: "Password updated successfully." } };
}
