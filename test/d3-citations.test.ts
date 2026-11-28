// Checks that every D3 API name an example tags is named in the docs files it cites
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadPackage } from './tree.ts';

/*
 * D3 tags are API names as the docs write them ('geoOrthographic', 'arc.cornerRadius',
 * 'selection.join'), so a tag whose last segment never appears in the cited docs means the
 * page that documents it is missing from meta.docs (or the name is wrong). Free-text tags
 * (with spaces or dashes) are not checked.
 */

/** A dotted identifier path, optionally a call: 'scaleLinear', 'zoom.scaleExtent', 'd3.pointer()'. */
const IDENT = /^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*(?:\(\))?$/;

const lastSegment = (tag: string): string => tag.replace(/\(\)$/, '').split('.').pop() ?? tag;
const escape = (s: string): string => s.replace(/[$]/g, '\\$&');

const pkg = await loadPackage('d3');
const pure = pkg.examples.filter((e) => e.meta.provenance === 'pure');

describe('d3 citations', () => {
  it.each(pure.map((e) => [e.slug, e] as const))('%s cites the docs for every API name it tags', (_slug, ex) => {
    const cited = ex.meta.docs.map((f) => readFileSync(join(pkg.dir, 'docs', f), 'utf8')).join('\n');
    const missing = ex.meta.tags
      .filter((t) => IDENT.test(t))
      .filter((t) => !new RegExp(`(?<![\\w$])${escape(lastSegment(t))}(?![\\w$])`).test(cited));
    expect(missing, 'add the docs file that documents these tags to meta.docs').toEqual([]);
  });
});
