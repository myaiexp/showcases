// DuckDB never gets to see a failed wasm download: its worker drops the error and instantiate() hangs
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let online = false;

vi.mock('@duckdb/duckdb-wasm', () => ({
  VoidLogger: class {},
  AsyncDuckDB: class {
    /** Like the real one: settles once the wasm has loaded, and never when it has not. */
    instantiate = (url: string): Promise<void> =>
      new Promise((resolve) => void fetch(url).then((res) => res.ok && resolve(), () => undefined));
    connect = async () => ({ query: async () => undefined, close: async () => undefined });
  },
}));
vi.mock('@uwdata/mosaic-core', () => ({}));
vi.mock('@uwdata/vgplot', () => ({}));

beforeEach(() => {
  vi.resetModules();
  online = false;
  vi.stubGlobal('Worker', class extends EventTarget {
    terminate = vi.fn();
  });
});
afterEach(() => vi.unstubAllGlobals());

const databases = {
  'embedding-atlas': () => import('../packages/embedding-atlas/shared/db.ts'),
  'mosaic-vgplot': () => import('../packages/mosaic-vgplot/shared/db.ts'),
};
const failures = {
  offline: () => Promise.reject(new TypeError('Failed to fetch')),
  'HTTP 503': async () => new Response('', { status: 503 }),
};

describe.each(Object.entries(databases))('%s', (_pkg, load) => {
  it.each(Object.entries(failures))('starts after its wasm was %s', async (_why, fail) => {
    vi.stubGlobal('fetch', vi.fn(() => (online ? Promise.resolve(new Response(new Uint8Array([0]))) : fail())));
    const { pageDuckDB } = await load();
    await expect(pageDuckDB()).rejects.toThrow();
    online = true;
    const db = await pageDuckDB();
    expect(await pageDuckDB()).toBe(db);
  });
});
