const LAST_ORGANISATION_KEY_PREFIX = "notchhr-last-organisation:";

function organisationPreferenceKey(email: string) {
  return `${LAST_ORGANISATION_KEY_PREFIX}${email.trim().toLowerCase()}`;
}

export function saveLastUsedOrganisation(email: string, organisationId: string) {
  try {
    localStorage.setItem(organisationPreferenceKey(email), organisationId);
  } catch {
    // The active session still uses the selected organisation when storage is unavailable.
  }
}

export function readLastUsedOrganisation(email: string) {
  try {
    return localStorage.getItem(organisationPreferenceKey(email));
  } catch {
    return null;
  }
}

export function clearLastUsedOrganisation(email: string) {
  try {
    localStorage.removeItem(organisationPreferenceKey(email));
  } catch {
    // The demo remains usable when storage is unavailable.
  }
}
