// The network uses (test/network-use.ts) that examples may keep, each with the reason it is safe in a card
import type { NetworkUse } from './network-use.ts';

export interface AllowedUse {
  /** The use as networkUses() names it: 'fetch', a host, or 'load from <host>'. */
  use: string;
  /** The one file it is allowed in; left out for a host the whole package may name. */
  file?: string;
  /** Why no card sends a request to another site. */
  why: string;
}

const LINK = 'a link target: requested only when the reader clicks';
const SAMPLE = 'sample input that is parsed or shown, never requested';
const NAMESPACE = 'an XML namespace name';
const BUNDLED = "fetches the package's own asset from this site (a Vite ?url import)";
const BLOB = 'fetches only blob: URLs the example makes';

export const NETWORK_ALLOWLIST: Readonly<Record<string, readonly AllowedUse[]>> = {
  cesium: [{ use: 'www.opengis.net', why: NAMESPACE }],
  d2: ['apple.com', 'microsoft.com', 'google.com'].map((use) => ({ use, why: LINK })),
  'deck-gl': [{ use: 'www.opengis.net', why: NAMESPACE }],
  echarts: [{ use: 'echarts.apache.org', why: LINK }],
  galacean: [{ use: 'fetch', file: 'examples/assets-custom-loader/main.ts', why: BLOB }],
  leaflet: [{ use: 'www.naturalearthdata.com', why: LINK }],
  marked: [
    ...['async-hooks', 'async-link-checker', 'import-url-extension'].map((slug) => ({
      use: 'fetch',
      file: `examples/${slug}/main.ts`,
      why: BLOB,
    })),
    ...['a.org', 'c.fi', 'd.fi', 'g.fi', 'l.fi', 'x.y'].map((use) => ({ use, why: SAMPLE })),
  ],
  mermaid: ['mermaid.js.org', 'mermaidchart.atlassian.net', 'github.com'].map((use) => ({ use, why: LINK })),
  'opentype-js': [{ use: 'fetch', file: 'shared/fonts.ts', why: BUNDLED }],
  perspective: [{ use: 'fetch', file: 'shared/setup.ts', why: BUNDLED }],
  pretext: [{ use: 'fetch', file: 'examples/layout-in-a-worker/worker.ts', why: BUNDLED }],
  shiki: [{ use: 'shiki.style', why: SAMPLE }],
  sigma: [{ use: 'www.gexf.net', why: NAMESPACE }],
  spark: [
    { use: 'sparkjs.dev', file: 'shared/subjects.ts', why: "the docs' butterfly.spz: full views only, cards build a stand-in" },
  ],
  vizzu: [{ use: 'fetch', file: 'shared/setup.ts', why: BUNDLED }],
  zod: ['192.168.0.1', 'ada.dev', 'evil.org', 'mase.fi', 'zombo.com'].map((use) => ({ use, why: SAMPLE })),
};

const covers = (entry: AllowedUse, found: NetworkUse & { file: string }): boolean =>
  entry.use === found.use && (entry.file === undefined || entry.file === found.file);

/** The uses no entry covers, and the entries that no longer cover anything, one line each. */
export function networkProblems(
  found: readonly (NetworkUse & { file: string })[],
  allowed: readonly AllowedUse[],
): string[] {
  const uncovered = found.filter((use) => !allowed.some((entry) => covers(entry, use)));
  const stale = allowed.filter((entry) => !found.some((use) => covers(entry, use)));
  return [
    ...uncovered.map(({ file, line, use }) => `${file}:${line}: ${use}`),
    ...stale.map(({ use, file }) => `test/network-allowlist.ts: '${use}'${file ? ` in ${file}` : ''} is no longer used`),
  ];
}
