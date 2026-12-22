// The docs' datasets from the Mosaic repo's data/, bundled as lazy chunks
//
// The docs load data with `vg.loadParquet("athletes", "data/athletes.parquet")`, a path on the docs
// site. Here every vendored file is its own lazy module, so loading one is a module import, never a
// network request of the example's own. Binary files arrive as base64 data URLs (Vite `?inline`).
import { onceByKey } from '@/once.ts';

const binary = import.meta.glob<string>('../docs/repo/data/*.parquet', { query: '?inline', import: 'default' });
const text = import.meta.glob<string>('../docs/repo/data/*.json', { query: '?raw', import: 'default' });

const PREFIX = '../docs/repo/data/';

/** Every file name under the docs' data/ folder that this gallery bundles, e.g. "athletes.parquet". */
export const dataFiles: readonly string[] = [...Object.keys(binary), ...Object.keys(text)]
  .map((k) => k.slice(PREFIX.length))
  .sort();

export type DataFile = { kind: 'buffer'; bytes: Uint8Array } | { kind: 'text'; text: string };

function decodeDataUrl(url: string): Uint8Array {
  const b64 = url.slice(url.indexOf(',') + 1);
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

const loaded = onceByKey();

/** Loads one bundled file by its name under data/ ("athletes.parquet"). */
export function dataFile(name: string): Promise<DataFile> {
  return loaded(name, async (): Promise<DataFile> => {
    const bin = binary[PREFIX + name];
    if (bin) return { kind: 'buffer', bytes: decodeDataUrl(await bin()) };
    const txt = text[PREFIX + name];
    if (txt) return { kind: 'text', text: await txt() };
    throw new Error(`no bundled data file "data/${name}"; have: ${dataFiles.join(', ')}`);
  });
}

/** A bundled JSON file parsed, for marks given data arrays directly (GeoJSON, TopoJSON). */
export async function dataJSON<T = unknown>(name: string): Promise<T> {
  const file = await dataFile(name);
  if (file.kind !== 'text') throw new Error(`data/${name} is not a text file`);
  return JSON.parse(file.text) as T;
}
