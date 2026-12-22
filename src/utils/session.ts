const SESSION_COOKIE_NAME = "rivomart_session_id";
const SESSION_COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year in seconds

/**
 * Generate a random session ID
 */
function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Get cookie value by name
 */
export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null;
  }
  
  return null;
}

/**
 * Set cookie value
 */
function setCookie(name: string, value: string, maxAge: number): void {
  if (typeof document === "undefined") return;
  
  document.cookie = `${name}=${value}; max-age=${maxAge}; path=/; SameSite=lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}

/**
 * Delete cookie by name
 */
function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  
  document.cookie = `${name}=; max-age=0; path=/`;
}

/**
 * Get or create session ID from cookies
 * Creates a new session ID if one doesn't exist
 */
export function getOrCreateSessionId(): string {
  // Try to get existing session ID
  const existingSessionId = getCookie(SESSION_COOKIE_NAME);
  
  if (existingSessionId) {
    return existingSessionId;
  }
  
  // Generate new session ID
  const newSessionId = generateSessionId();
  
  // Set cookie with 1 year expiry
  setCookie(SESSION_COOKIE_NAME, newSessionId, SESSION_COOKIE_MAX_AGE);
  
  return newSessionId;
}

/**
 * Get existing session ID from cookies
 * Returns null if session ID doesn't exist
 */
export function getSessionId(): string | null {
  return getCookie(SESSION_COOKIE_NAME);
}

/**
 * Clear session ID from cookies
 */
export function clearSessionId(): void {
  deleteCookie(SESSION_COOKIE_NAME);
}
