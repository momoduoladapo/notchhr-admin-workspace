// ─── Authentication types ─────────────────────────────────────────────────────

/** Minimal user identity stored in the session. */
export interface SessionUser {
  id: string;
  email?: string;
  name?: string;
  role?: string;
  orgId: string;
}

/** Active session returned after a successful login. */
export interface Session {
  token: string;
  user: SessionUser;
  /** ISO timestamp — null means token does not expire on the frontend. */
  expiresAt?: string | null;
}

/** Payload sent to the login endpoint. */
export interface LoginCredentials {
  email: string;
  password: string;
}

/** Payload sent to the OTP verification endpoint. */
export interface OtpPayload {
  email: string;
  otp: string;
}

/** Payload sent to the forgot-password email step. */
export interface ForgotPasswordRequest {
  email: string;
}

/** Payload sent to the reset-password step. */
export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
}

/** Response from a successful authentication step. */
export interface AuthResponse {
  session: Session;
}
