/**
 * Defensive wrappers around Web Storage. Private windows, blocked cookies or quota errors
 * must never break the site, so every access is guarded and falls back silently.
 */
const PREFIX = 'mls:';

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

function area(kind: 'local' | 'session'): Storage | null {
  return safe(() => (kind === 'local' ? window.localStorage : window.sessionStorage), null);
}

function makeStore(kind: 'local' | 'session') {
  return {
    get(key: string): string | null {
      return safe(() => area(kind)?.getItem(PREFIX + key) ?? null, null);
    },
    set(key: string, value: string): void {
      safe(() => area(kind)?.setItem(PREFIX + key, value), undefined);
    },
    getJson<T>(key: string, fallback: T): T {
      const raw = this.get(key);
      if (raw === null) return fallback;
      return safe(() => JSON.parse(raw) as T, fallback);
    },
    setJson(key: string, value: unknown): void {
      this.set(key, JSON.stringify(value));
    }
  };
}

export const localStore = makeStore('local');
export const sessionStore = makeStore('session');
