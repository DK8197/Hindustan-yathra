export const COOKIE_CONSENT_KEY = 'hy_cookie_consent';
export const COOKIE_CONSENT_VALUE = 'accepted';
export const COOKIE_CONSENT_EVENT = 'hy:cookie-consent-accepted';

export function hasAcceptedCookies(): boolean {
  if (typeof window === 'undefined') return true;

  try {
    if (window.localStorage.getItem(COOKIE_CONSENT_KEY) === COOKIE_CONSENT_VALUE) {
      return true;
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }

  return document.cookie
    .split(';')
    .some((part) => part.trim() === `${COOKIE_CONSENT_KEY}=${COOKIE_CONSENT_VALUE}`);
}

export function acceptCookieGuidelines(): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, COOKIE_CONSENT_VALUE);
  } catch {
    // Ignore storage access errors.
  }

  const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_CONSENT_KEY}=${COOKIE_CONSENT_VALUE}; path=/; max-age=31536000; SameSite=Lax${secureFlag}`;
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
}
