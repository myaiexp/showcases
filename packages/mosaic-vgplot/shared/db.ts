// The page's DuckDB-WASM; a connection, coordinator and API context per mount
//
// Mosaic's wasmConnector() fetches DuckDB from jsDelivr when it is not handed an instance, so the
// page loads DuckDB once from the package's own wasm and worker files (same-origin assets).
// Each mount gets its own connection: loadParquet/loadCSV/loadObjects create TEMP tables by
// default, and temp tables live per connection, so two cards loading "athletes" never collide and
// closing the connection drops them. Pre-aggregated tables go to a schema of the mount's own.
import { withLocalCopy } from '@/assets/download.ts';
import { bootWorker } from '@/boot-worker.ts';
import { once, onceByKey } from '@/once.ts';
import * as duckdb from '@duckdb/duckdb-wasm';
import wasmUrl from '@duckdb/duckdb-wasm/dist/duckdb-base.wasm?url';
import workerUrl from '@duckdb/duckdb-wasm/dist/duckdb-browser-base.worker.js?url';
import * as vgplot from '@uwdata/vgplot';
import { dataFile, dataFiles } from './data.ts';
import { parquetToArrowIPC } from './parquet.ts';

/**
 * The page's one DuckDB instance, started on first use; a failed start is retried by the next mount.
 * The wasm is downloaded here because DuckDB's worker drops the error of a failed download, and
 * instantiate() would then wait for good.
 */
export const pageDuckDB = once(() =>
  withLocalCopy(wasmUrl, 'application/wasm', (localWasm) =>
    bootWorker(workerUrl, async (worker) => {
      const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), worker);
      await db.instantiate(localWasm);
      // Extensions (parquet and json among them) would be fetched from extensions.duckdb.org.
      const con = await db.connect();
      await con.query(`SET autoinstall_known_extensions = false; SET autoload_known_extensions = false;`);
      await con.close();
      return db;
    }),
  ),
);

// Each bundled file is made readable once per page. A .parquet file becomes a page-wide table
// (`data/flights-200k.parquet` -> "__data_flights_200k_parquet") that the connector reads in place
// of `read_parquet('data/flights-200k.parquet')`, since DuckDB-WASM's Parquet reader is a
// downloaded extension. Other files are registered under their data/ path for read_csv().
const prepared = onceByKey();

/** The page-wide table holding a bundled parquet file's rows. */
export const parquetTable = (name: string): string => `__data_${name.replace(/\W/g, '_')}`;

function prepareFile(db: duckdb.AsyncDuckDB, name: string): Promise<void> {
  return prepared(name, async () => {
    const file = await dataFile(name);
    if (file.kind === 'text') return db.registerFileText(`data/${name}`, file.text);
    if (!name.endsWith('.parquet')) return db.registerFileBuffer(`data/${name}`, file.bytes.slice());
    const ipc = await parquetToArrowIPC(file.bytes);
    const con = await db.connect();
    try {
      await con.insertArrowFromIPCStream(ipc, { name: parquetTable(name), create: true });
    } catch (err) {
      // A table left half-made would fail the retry's CREATE.
      await con.query(`DROP TABLE IF EXISTS "${parquetTable(name)}"`).catch(() => undefined);
      throw err;
    } finally {
      await con.close();
    }
  });
}

const DATA_REF = /'data\/([\w.-]+)'/g;
// loadParquet() writes read_parquet('file'), plus named options when it is given any.
const READ_PARQUET = /read_parquet\(\s*'data\/([\w.-]+\.parquet)'[^)]*\)/gi;
const REMOTE = /'(?:https?|s3|gcs|hf):\/\//i;

/**
 * The DuckDB-WASM connector with guards in front: SQL naming a remote URL or an extension install
 * is refused before DuckDB would fetch it; a file the SQL names as 'data/<file>' is prepared from
 * the bundled copy first; and read_parquet('data/<file>') becomes that file's page-wide table.
 */
function guardedConnector(db: duckdb.AsyncDuckDB, connection: duckdb.AsyncDuckDBConnection) {
  const inner = vgplot.wasmConnector({ duckdb: db, connection });
  return {
    async query(request: { type: string; sql: string }) {
      const { sql } = request;
      if (REMOTE.test(sql)) throw new Error(`mosaic-vgplot: no network here; refused ${sql.slice(0, 120)}`);
      if (/\b(?:INSTALL|LOAD)\s+\w/i.test(sql)) {
        throw new Error('mosaic-vgplot: extensions load from the network; refused ' + sql.slice(0, 80));
      }
      const names = [...new Set([...sql.matchAll(DATA_REF)].map((m) => m[1]!))];
      for (const name of names) {
        if (!dataFiles.includes(name)) throw new Error(`no bundled data/${name}; have: ${dataFiles.join(', ')}`);
      }
      await Promise.all(names.map((n) => prepareFile(db, n)));
      const rewritten = sql.replace(READ_PARQUET, (_m, name: string) => `"${parquetTable(name)}"`);
      return inner.query({ ...request, sql: rewritten } as never);
    },
  };
}

// Anything that reaches vgplot's global coordinator is a bug here: a destructured call
// (`const { plot } = vg`) loses the API context. The global one gets a connector that says so,
// instead of its default, which would download DuckDB from a CDN.
let globalGuarded = false;
function guardGlobalCoordinator(): void {
  if (globalGuarded) return;
  globalGuarded = true;
  const global = vgplot.coordinator();
  global.databaseConnector({
    query: () =>
      Promise.reject(new Error('mosaic-vgplot: a call reached the global coordinator; call vgplot as vg.fn(), not destructured')),
  } as never);
  global.logger(null);
  // Table.requestData() prefetches its next batch through the global coordinator() (mosaic-inputs
  // 0.35). A prefetch only warms a cache, so here it resolves to nothing instead of failing.
  global.prefetch = (() => Promise.resolve(null)) as never;
}

export type VG = ReturnType<typeof vgplot.createAPIContext>;

export interface Session {
  /** The vgplot API bound to this mount's coordinator: call it as `vg.plot(...)`, never destructured. */
  vg: VG;
  coordinator: vgplot.Coordinator;
  /** Disconnects every client, drops the pre-aggregation schema and closes the connection. */
  dispose(): Promise<void>;
}

let sessions = 0;

export async function createSession(): Promise<Session> {
  guardGlobalCoordinator();
  const db = await pageDuckDB();
  const connection = await db.connect();
  const schema = `mosaic_${++sessions}`;
  const coordinator = new vgplot.Coordinator(guardedConnector(db, connection) as never, {
    logger: null,
    preagg: { schema },
  });
  const vg = vgplot.createAPIContext({ coordinator });
  let disposed = false;
  return {
    vg,
    coordinator,
    async dispose() {
      if (disposed) return;
      disposed = true;
      coordinator.clear();
      await connection.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`).catch(() => undefined);
      await connection.close().catch(() => undefined);
    },
  };
}
