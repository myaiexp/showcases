// Bundled .parquet files decoded with hyparquet, re-encoded as Arrow IPC
//
// DuckDB-WASM ships its Parquet reader as an extension it downloads from extensions.duckdb.org,
// so offline `read_parquet()` does not exist. db.ts hands DuckDB each file as an Arrow stream
// instead, which DuckDB-WASM reads without any extension. Column types follow the file's own
// schema, so a DATE stays a DATE and a SMALLINT a SMALLINT.
import * as fl from '@uwdata/flechette';
import { parquetMetadata, parquetReadObjects, parquetSchema } from 'hyparquet';
import type { SchemaElement } from 'hyparquet';

function arrowType(el: SchemaElement): fl.DataType | undefined {
  const logical = el.logical_type;
  const converted = el.converted_type;
  if (logical?.type === 'DATE' || converted === 'DATE') return fl.dateDay();
  if (logical?.type === 'TIMESTAMP' || converted === 'TIMESTAMP_MILLIS' || converted === 'TIMESTAMP_MICROS') {
    return fl.timestamp(fl.TimeUnit.MILLISECOND);
  }
  if (logical?.type === 'STRING' || converted === 'UTF8') return fl.dictionary(fl.utf8());
  if (logical?.type === 'INTEGER') {
    const bits = logical.bitWidth;
    if (bits === 8) return fl.int8();
    if (bits === 16) return fl.int16();
    if (bits === 64) return fl.int64();
    return fl.int32();
  }
  if (converted === 'INT_8') return fl.int8();
  if (converted === 'INT_16') return fl.int16();
  switch (el.type) {
    case 'BOOLEAN':
      return fl.bool();
    case 'INT32':
      return fl.int32();
    case 'INT64':
      return fl.int64();
    case 'FLOAT':
      return fl.float32();
    case 'DOUBLE':
      return fl.float64();
    case 'BYTE_ARRAY':
      return fl.binary();
    default:
      return undefined;
  }
}

/** Arrow IPC stream bytes holding every row and column of a parquet file. */
export async function parquetToArrowIPC(bytes: Uint8Array): Promise<Uint8Array> {
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const metadata = parquetMetadata(buffer);
  const leaves = parquetSchema(metadata).children.map((c) => c.element);
  const rows = await parquetReadObjects({ file: buffer, metadata, utf8: true });
  const columns: Record<string, unknown[]> = {};
  const types: Record<string, fl.DataType> = {};
  for (const el of leaves) {
    const values = rows.map((r) => (r as Record<string, unknown>)[el.name] ?? null);
    const type = arrowType(el);
    // DATE values come back as JS Dates; dateDay wants them as Dates too, so they pass through.
    columns[el.name] = type?.typeId === fl.Type.Int && (type as fl.IntType).bitWidth === 64
      ? values.map((v) => (v == null ? null : BigInt(v as bigint)))
      : values;
    if (type) types[el.name] = type;
  }
  const table = fl.tableFromArrays(columns as Record<string, never>, { types });
  const ipc = fl.tableToIPC(table, { format: 'stream' });
  if (!ipc) throw new Error('could not encode the parquet file as Arrow');
  return ipc;
}
