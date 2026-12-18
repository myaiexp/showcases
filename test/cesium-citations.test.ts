// Every name a CesiumJS example imports from 'cesium' appears in the docs files it cites
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isMetaFile, metaFileOf } from './meta-file.ts';

/**
 * `meta.docs` is the purity declaration (CLAUDE.md): the vendored files an example was built
 * from. Cesium's API reference is the JSDoc in each class's own source file, so a class an
 * example imports but whose file it does not cite (or mention in a cited file) is an API used
 * without a declared source. Vendored docs are committed (redistribute: true), so CI can read them.
 */
const root = join(import.meta.dirname, '../packages/cesium');

function importedNames(src: string): string[] {
  const names: string[] = [];
  for (const m of src.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*'cesium'/g)) {
    for (const part of m[1]!.split(',')) {
      const name = part.replace(/^\s*type\s+/, '').split(/\s+as\s+/)[0]!.trim();
      if (name) names.push(name);
    }
  }
  return names;
}

const examples = readdirSync(join(root, 'examples')).map((slug) => {
  const dir = join(root, 'examples', slug);
  const meta = readFileSync(metaFileOf(dir).path, 'utf8');
  const docs = [...meta.matchAll(/['"](repo\/[^'"]+)['"]/g)].map((m) => m[1]!);
  const code = readdirSync(dir)
    .filter((f) => f.endsWith('.ts') && !isMetaFile(f))
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .join('\n');
  return { slug, docs, names: [...new Set(importedNames(code))] };
});

describe('cesium examples cite the docs of what they import', () => {
  it('finds the examples', () => {
    expect(examples.length).toBeGreaterThan(1);
  });

  it.each(examples)('$slug', ({ docs, names }) => {
    const paths = docs.map((d) => join(root, 'docs', d));
    if (!paths.every((p) => existsSync(p))) return; // vendored docs absent: the integrity test reports refs
    const text = paths.map((p) => readFileSync(p, 'utf8')).join('\n');
    const missing = names.filter((n) => !new RegExp(`\\b${n}\\b`).test(text));
    expect(missing, 'imported from cesium but not in any cited docs file').toEqual([]);
  });
});
