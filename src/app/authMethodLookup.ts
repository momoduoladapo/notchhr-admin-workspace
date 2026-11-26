export type AuthenticationMethod =
  | { type: "password" }
  | { type: "sso"; org: string; provider: "microsoft" | "google" };

export type MockSsoOutcome = "success" | "cancelled" | "failed";

export type MockAuthProfile = {
  email: string;
  organisationIds: string[];
  sso?: {
    org: string;
    provider: "microsoft" | "google";
    outcome: MockSsoOutcome;
  };
  demoPreference?: "clear" | string;
  demoLabel: {
    en: string;
    fr: string;
  };
  demoDetail: {
    en: string;
    fr: string;
  };
};

const MOCK_SSO_ORGS: Record<string, { org: string; provider: "microsoft" | "google" }> = {
  "acme.com":      { org: "Acme Corporation",  provider: "microsoft" },
  "contoso.com":   { org: "Contoso Ltd",        provider: "microsoft" },
  "fabrikam.com":  { org: "Fabrikam Inc",       provider: "microsoft" },
  "microsoft.com": { org: "Microsoft Corp",     provider: "microsoft" },
  "outlook.com":   { org: "Microsoft Account",  provider: "microsoft" },
  "stripe.com":    { org: "Stripe Inc",         provider: "google" },
  "google.com":    { org: "Google LLC",         provider: "google" },
  "alphabet.com":  { org: "Alphabet Inc",       provider: "google" },
  "github.com":    { org: "GitHub Inc",         provider: "google" },
  "shopify.com":   { org: "Shopify Inc",        provider: "google" },
};

export const DEMO_AUTH_PROFILES: MockAuthProfile[] = [
  {
    email: "single@notchhr.io",
    organisationIds: ["notchhr-000"],
    demoPreference: "clear",
    demoLabel: { en: "One organisation", fr: "Une organisation" },
    demoDetail: {
      en: "Password sign-in; organisation is selected automatically.",
      fr: "Connexion par mot de passe ; l’organisation est sélectionnée automatiquement.",
    },
  },
  {
    email: "returning@notchhr.io",
    organisationIds: ["mtn-001", "dangote-002", "flutterwave-003"],
    demoPreference: "dangote-002",
    demoLabel: { en: "Multiple, saved organisation", fr: "Plusieurs, organisation enregistrée" },
    demoDetail: {
      en: "Returns automatically to Dangote Industries.",
      fr: "Retour automatique vers Dangote Industries.",
    },
  },
  {
    email: "firsttime@notchhr.io",
    organisationIds: ["mtn-001", "dangote-002", "flutterwave-003"],
    demoPreference: "clear",
    demoLabel: { en: "First-time, multiple organisations", fr: "Première connexion, plusieurs organisations" },
    demoDetail: {
      en: "Organisation selection is required once.",
      fr: "La sélection d’une organisation est requise une seule fois.",
    },
  },
  {
    email: "unavailable@notchhr.io",
    organisationIds: ["dangote-002", "flutterwave-003"],
    demoPreference: "mtn-001",
    demoLabel: { en: "Saved organisation unavailable", fr: "Organisation enregistrée indisponible" },
    demoDetail: {
      en: "Falls back to the first available organisation and updates the preference.",
      fr: "Sélectionne la première organisation disponible et met à jour la préférence.",
    },
  },
  {
    email: "sso.success@notchhr.io",
    organisationIds: ["notchhr-000"],
    sso: { org: "NotchHR", provider: "microsoft", outcome: "success" },
    demoPreference: "clear",
    demoLabel: { en: "SSO success", fr: "Réussite SSO" },
    demoDetail: {
      en: "Offers SSO or password; SSO completes with a mock success.",
      fr: "Propose le SSO ou le mot de passe ; le SSO aboutit à une réussite simulée.",
    },
  },
  {
    email: "sso.cancel@notchhr.io",
    organisationIds: ["notchhr-000"],
    sso: { org: "NotchHR", provider: "google", outcome: "cancelled" },
    demoPreference: "clear",
    demoLabel: { en: "SSO cancellation", fr: "Annulation SSO" },
    demoDetail: {
      en: "Demonstrates cancellation and password fallback.",
      fr: "Démontre l’annulation et le recours au mot de passe.",
    },
  },
  {
    email: "sso.failure@notchhr.io",
    organisationIds: ["notchhr-000"],
    sso: { org: "NotchHR", provider: "microsoft", outcome: "failed" },
    demoPreference: "clear",
    demoLabel: { en: "SSO failure", fr: "Échec SSO" },
    demoDetail: {
      en: "Demonstrates failure, retry, and password fallback.",
      fr: "Démontre l’échec, la nouvelle tentative et le recours au mot de passe.",
    },
  },
];

function getEmailDomain(email: string) {
  return email.trim().toLowerCase().split("@")[1] ?? "";
}

function wait(delayMs: number) {
  return new Promise(resolve => globalThis.setTimeout(resolve, delayMs));
}

export function getMockAuthProfile(email: string): MockAuthProfile {
  const normalizedEmail = email.trim().toLowerCase();
  const exact = DEMO_AUTH_PROFILES.find(profile => profile.email === normalizedEmail);
  if (exact) return exact;

  const sso = MOCK_SSO_ORGS[getEmailDomain(normalizedEmail)];
  return {
    email: normalizedEmail,
    organisationIds: [
      "mtn-001",
      "dangote-002",
      "flutterwave-003",
      "notchhr-000",
    ],
    ...(sso ? { sso: { ...sso, outcome: "success" as const } } : {}),
    demoLabel: { en: "Custom email", fr: "Adresse personnalisée" },
    demoDetail: {
      en: "Uses the mock configuration associated with the email domain.",
      fr: "Utilise la configuration simulée associée au domaine de l’adresse e-mail.",
    },
  };
}

// Frontend-only adapter. Replace this function body with the backend lookup
// when the authentication-method endpoint is available.
export async function lookupAuthenticationMethod(email: string, delayMs = 900): Promise<AuthenticationMethod> {
  await wait(delayMs);
  const domain = getEmailDomain(email);

  if (domain === "lookup-error.test") {
    throw new Error("We couldn't check your sign-in method. Please try again.");
  }

  const sso = getMockAuthProfile(email).sso ?? MOCK_SSO_ORGS[domain];
  return sso ? { type: "sso", ...sso } : { type: "password" };
}

export async function simulateEmailAuthentication(password: string, delayMs = 1200) {
  await wait(delayMs);
  if (password === "simulate-error") {
    throw new Error("We couldn't authenticate your email and password. Check your details and try again.");
  }
}

export async function simulateSsoAuthentication(
  outcome: MockSsoOutcome,
  delayMs = 1200,
): Promise<MockSsoOutcome> {
  await wait(delayMs);
  return outcome;
}
