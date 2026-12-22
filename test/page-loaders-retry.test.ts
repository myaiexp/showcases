// Page-wide engines and data load again after a failed load, instead of staying broken until reload
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** What the fake DuckDB does; each test sets the failures it wants. */
const duck = vi.hoisted(() => ({
  instantiate: [] as Array<'ok' | 'fail' | 'script-error'>,
  inserts: [] as Array<'ok' | 'fail'>,
  sql: [] as string[],
  workers: [] as Array<{ terminated: boolean }>,
}));

vi.mock('@duckdb/duckdb-wasm', () => ({
  VoidLogger: class {},
  AsyncDuckDB: class {
    worker: EventTarget;
    constructor(_logger: unknown, worker: EventTarget) {
      this.worker = worker;
    }
    instantiate(): Promise<void> {
      const next = duck.instantiate.shift() ?? 'ok';
      if (next === 'fail') return Promise.reject(new Error('wasm failed to load'));
      if (next === 'ok') return Promise.resolve();
      // As the real one does: the worker's error event drops the pending request unanswered.
      queueMicrotask(() => this.worker.dispatchEvent(new Event('error')));
      return new Promise(() => {});
    }
    connect(): Promise<unknown> {
      return Promise.resolve({
        query: async (sql: string) => void duck.sql.push(sql),
        close: async () => undefined,
        insertArrowFromIPCStream: async () => {
          if (duck.inserts.shift() === 'fail') throw new Error('insert failed');
        },
      });
    }
  },
}));
vi.mock('@uwdata/vgplot', () => ({
  coordinator: () => ({ databaseConnector: () => undefined, logger: () => undefined }),
  wasmConnector: () => ({ query: async (request: { sql: string }) => request.sql }),
  Coordinator: class {
    connector: unknown;
    constructor(connector: unknown) {
      this.connector = connector;
    }
    clear(): void {}
  },
  createAPIContext: () => ({}),
}));

beforeEach(() => {
  vi.resetModules();
  Object.assign(duck, { instantiate: [], inserts: [], sql: [], workers: [] });
  // The wasm downloads; test/duckdb-wasm-retry.test.ts covers when it does not.
  vi.stubGlobal('fetch', async () => new Response(new Uint8Array([0])));
  vi.stubGlobal(
    'Worker',
    class extends EventTarget {
      terminated = false;
      constructor() {
        super();
        duck.workers.push(this);
      }
      terminate(): void {
        this.terminated = true;
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

const databases = {
  'mosaic-vgplot': () => import('../packages/mosaic-vgplot/shared/db.ts'),
  'embedding-atlas': () => import('../packages/embedding-atlas/shared/db.ts'),
};

describe.each(Object.entries(databases))('%s DuckDB', (_pkg, load) => {
  it.each(['fail', 'script-error'] as const)('starts again after %s, with the dead worker terminated', async (how) => {
    const { pageDuckDB } = await load();
    duck.instantiate = [how];
    await expect(pageDuckDB()).rejects.toThrow();
    const db = await pageDuckDB();
    expect(await pageDuckDB()).toBe(db);
    expect(duck.workers.map((w) => w.terminated)).toEqual([true, false]);
  });
});

it('mosaic-vgplot prepares a data file again after a failed insert, dropping the half-made table', async () => {
  const { createSession, parquetTable } = await databases['mosaic-vgplot']();
  const { coordinator } = await createSession();
  const query = (coordinator as unknown as { connector: { query(r: object): Promise<string> } }).connector.query;
  const request = { type: 'arrow', sql: "SELECT * FROM read_parquet('data/athletes.parquet')" };
  duck.inserts = ['fail'];
  await expect(query(request)).rejects.toThrow('insert failed');
  expect(duck.sql).toContain(`DROP TABLE IF EXISTS "${parquetTable('athletes.parquet')}"`);
  expect(await query(request)).toBe(`SELECT * FROM "${parquetTable('athletes.parquet')}"`);
});
