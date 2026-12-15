export const ONBOARDING_STORAGE_KEY = 'kilowash:onboarding:v1';

/** Returns true when first-visit onboarding cues were already completed or dismissed. */
export function hasSeenOnboarding(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'seen';
  } catch {
    return false;
  }
}

/** Persists first-visit completion without throwing in restricted storage modes. */
export function markOnboardingSeen(): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'seen');
  } catch {
    // Ignore storage errors in private browsing or restricted iframes.
  }
}
