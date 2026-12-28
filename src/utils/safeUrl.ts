/**
 * Turns user-entered text into a link that is safe to put in an href.
 * Only http and https addresses are allowed, so values such as "javascript:..." never become links.
 * A bare domain like "kcbgroup.com" is treated as https.
 */
export function toSafeUrl(value: string | undefined | null) {
  const text = (value ?? '').trim()
  if (!text) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`
  try {
    const url = new URL(withScheme)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}
