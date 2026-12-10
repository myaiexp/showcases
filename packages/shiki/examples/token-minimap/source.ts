// The long TypeScript file the minimap draws: a small LRU cache with events
export const source = `/**
 * A least-recently-used cache with size limits and change events.
 */
type Listener<K, V> = (key: K, value: V | undefined) => void

export interface CacheOptions {
  /** Maximum number of entries kept. */
  max: number
  /** Entries older than this many ms are treated as missing. */
  ttl?: number
}

interface Entry<V> {
  value: V
  at: number
}

export class LruCache<K, V> {
  #map = new Map<K, Entry<V>>()
  #listeners = new Set<Listener<K, V>>()
  #hits = 0
  #misses = 0

  constructor(private readonly options: CacheOptions) {
    if (options.max < 1) throw new RangeError('max must be at least 1')
  }

  get size(): number {
    return this.#map.size
  }

  get hitRate(): number {
    const total = this.#hits + this.#misses
    return total === 0 ? 0 : this.#hits / total
  }

  get(key: K): V | undefined {
    const entry = this.#map.get(key)
    if (!entry || this.#expired(entry)) {
      this.#misses++
      if (entry) this.delete(key)
      return undefined
    }
    // Re-insert to mark as most recently used.
    this.#map.delete(key)
    this.#map.set(key, entry)
    this.#hits++
    return entry.value
  }

  set(key: K, value: V): this {
    this.#map.delete(key)
    this.#map.set(key, { value, at: Date.now() })
    while (this.#map.size > this.options.max) {
      const oldest = this.#map.keys().next().value as K
      this.delete(oldest)
    }
    this.#emit(key, value)
    return this
  }

  delete(key: K): boolean {
    const had = this.#map.delete(key)
    if (had) this.#emit(key, undefined)
    return had
  }

  clear(): void {
    for (const key of [...this.#map.keys()]) this.delete(key)
    this.#hits = this.#misses = 0
  }

  on(listener: Listener<K, V>): () => void {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  *entries(): IterableIterator<[K, V]> {
    for (const [key, entry] of this.#map) {
      if (!this.#expired(entry)) yield [key, entry.value]
    }
  }

  #expired(entry: Entry<V>): boolean {
    const { ttl } = this.options
    return ttl !== undefined && Date.now() - entry.at > ttl
  }

  #emit(key: K, value: V | undefined): void {
    for (const listener of this.#listeners) listener(key, value)
  }
}

// Usage
const cache = new LruCache<string, number>({ max: 3, ttl: 60_000 })
cache.on((key, value) => console.log(key, value === undefined ? 'evicted' : 'set'))
for (const word of ['a', 'b', 'c', 'd', 'a']) cache.set(word, word.length)
console.log([...cache.entries()], cache.hitRate.toFixed(2))
`;
