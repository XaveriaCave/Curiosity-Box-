/**
 * Strict URL validation & sanitization helpers.
 * Only http:// and https:// URLs are permitted (blocks javascript:, data:, vbscript:, etc.).
 */

export function sanitizeHttpUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function isSafeHttpUrl(raw?: string | null): boolean {
  return Boolean(sanitizeHttpUrl(raw));
}

export function extractHostname(raw?: string | null): string {
  const safe = sanitizeHttpUrl(raw);
  if (!safe) return 'external';
  try {
    return new URL(safe).hostname.replace(/^www\./i, '');
  } catch {
    return 'external';
  }
}
