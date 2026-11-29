export const ONE_HOUR_MS = 60 * 60 * 1000;

/**
 * Cache em memória com expiração configurável (padrão: 1 hora para chamadas ao INMET).
 */
export class MemoryTtlCache {
  constructor(ttlMs = ONE_HOUR_MS) {
    this.ttlMs = ttlMs;
    this.store = new Map();
  }

  get(key, now = Date.now()) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (now >= entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key, value, now = Date.now()) {
    this.store.set(key, {
      value,
      cachedAt: now,
      expiresAt: now + this.ttlMs,
    });
  }

  clear() {
    this.store.clear();
  }
}
