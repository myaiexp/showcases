// The G2 docs' CDN datasets, read from the repo's vendored test data
import { autoType, csvParse, tsvParse } from 'd3';

/**
 * The docs load data with `data: { type: 'fetch', value: 'https://…/penguins.json' }`. The same
 * files live in the G2 repo's `__tests__/data/`, vendored with the docs, so examples pass the
 * parsed rows inline (`data: await csv('penguins.csv')`) and never touch the network. CSVs are
 * parsed the way G2's fetch connector parses them: d3-dsv with d3.autoType.
 *
 * Which repo file stands in for which docs URL (the CDN names are UUIDs):
 *   alphabet.csv        fb9db6b7-….csv   letter, frequency
 *   stateages.csv       f129b517-….csv   state, age, population
 *   stocks.csv          551d80c6-….csv / cb99c4ab-….csv   symbol, date, price
 *   cars2.csv           2c813e2d-….csv   Name, Horsepower, Cylinders, Origin …
 *   population.csv      87b2ff47-….csv   year, age, sex, people
 */

export type Row = Record<string, any>;

// Each file is its own lazy chunk bundled as text: loading one is a module import, not a fetch.
const files = import.meta.glob<string>('../docs/repo/__tests__/data/*', { query: '?raw', import: 'default' });
const cache = new Map<string, Promise<unknown>>();

function once<T>(key: string, make: () => Promise<T>): Promise<T> {
  let hit = cache.get(key) as Promise<T> | undefined;
  if (!hit) {
    hit = make();
    cache.set(key, hit);
  }
  return hit;
}

/** The raw text of a vendored data file, e.g. "alphabet.csv". */
export function text(file: string): Promise<string> {
  const load = files[`../docs/repo/__tests__/data/${file}`];
  if (!load) return Promise.reject(new Error(`no vendored data file ${file}`));
  return load();
}

/** Rows of a CSV, typed by d3.autoType as G2's fetch connector does. Each call gets a copy. */
export const csv = async (file: string): Promise<Row[]> =>
  copy(await once(`csv:${file}`, async () => csvParse(await text(file), autoType) as Row[]));

/** Rows of a TSV, typed by d3.autoType. */
export const tsv = async (file: string): Promise<Row[]> =>
  copy(await once(`tsv:${file}`, async () => tsvParse(await text(file), autoType) as Row[]));

/** A parsed JSON file. Each call gets a fresh copy, since G2 transforms may write into data. */
export const json = async <T = any>(file: string): Promise<T> =>
  structuredClone(await once(`json:${file}`, async () => JSON.parse(await text(file)) as T));

function copy(rows: Row[]): Row[] {
  return rows.map((r) => ({ ...r }));
}
