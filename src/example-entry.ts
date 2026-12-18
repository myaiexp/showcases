// Turns a meta.ts or showcase.ts default export into one gallery entry shape

import { type ExampleKind, type ExampleMeta, SHOWCASES, type ShowcaseMeta } from './types.ts';

export interface ExampleEntry extends ExampleMeta {
  pkg: string;
  slug: string;
  kind: ExampleKind;
}

/** The metadata file each kind lives in, by file name. */
export const META_FILE: Readonly<Record<ExampleKind, string>> = { reference: 'meta.ts', showcase: 'showcase.ts' };

/**
 * A showcase gets the reserved `SHOWCASES` section and `provenance: 'pure'` (showcases are
 * always built from the docs alone), so ordering, grouping and search treat both kinds alike.
 */
export function toEntry(pkg: string, slug: string, meta: ExampleMeta | ShowcaseMeta, kind: ExampleKind): ExampleEntry {
  if (kind === 'reference') return { ...(meta as ExampleMeta), pkg, slug, kind };
  return { ...meta, section: SHOWCASES, provenance: 'pure', pkg, slug, kind };
}
