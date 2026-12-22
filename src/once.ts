// Loads something once per page and shares it; a failed load is forgotten, so the next call retries

/**
 * A cache of loads by key: `load(key, make)` runs `make` the first time a key is asked for and hands
 * every caller the same promise. A rejected promise is dropped before its callers hear of it. The
 * page lives as long as the reader stays on the site, so a kept one would break a gallery until reload.
 */
export function onceByKey<K = string>(): <T>(key: K, make: () => Promise<T>) => Promise<T> {
  const cache = new Map<K, Promise<unknown>>();
  return <T>(key: K, make: () => Promise<T>): Promise<T> => {
    const hit = cache.get(key) as Promise<T> | undefined;
    if (hit) return hit;
    const pending = make();
    cache.set(key, pending);
    pending.catch(() => cache.delete(key));
    return pending;
  };
}

/** `make`, run on the first call and shared by every later one until it fails. */
export function once<T>(make: () => Promise<T>): () => Promise<T> {
  const load = onceByKey<null>();
  return () => load(null, make);
}
