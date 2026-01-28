/**
 * Utility functions for managing cookies
 */

/**
 * Get a cookie value by name
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

/**
 * Set a cookie with a specified expiration time
 */
export function setCookie(name: string, value: string, minutes: number) {
  if (typeof document === 'undefined') return
  const expires = new Date(Date.now() + minutes * 60 * 1000).toUTCString()
  document.cookie = `${name}=${value}; path=/; expires=${expires}; samesite=lax`
}

/**
 * Remove a cookie
 */
export function removeCookie(name: string) {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax`
}

/**
 * Get the last activity timestamp
 */
export function getLastActivity(): number {
  const val = getCookie('last_activity')
  return val ? new Date(val).getTime() : Date.now()
}

/**
 * Update the last activity timestamp
 */
export function updateLastActivity() {
  const now = new Date().toISOString()
  setCookie('last_activity', now, 30)
} 
