// Open-redirect guard: only same-origin, path-absolute targets are allowed.
export function safeNext(raw: string | null | undefined, fallback = '/account'): string {
  if (!raw || typeof raw !== 'string' || raw.length > 512) return fallback;
  if (raw[0] !== '/') return fallback;
  // '//host' and '/\host' are treated as protocol-relative URLs by browsers
  if (raw[1] === '/' || raw[1] === '\\') return fallback;
  // control chars / backslashes / encoded tricks
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return fallback;
  try {
    const u = new URL(raw, 'http://localhost');
    if (u.origin !== 'http://localhost') return fallback;
  } catch { return fallback; }
  return raw;
}

// Parse localStorage JSON defensively; returns fallback on any error or wrong shape.
export function parseJSON<T>(raw: string | null, fallback: T, guard?: (v: unknown) => v is T): T {
  if (!raw) return fallback;
  try { const v = JSON.parse(raw); return guard ? (guard(v) ? v : fallback) : (v as T); } catch { return fallback; }
}
