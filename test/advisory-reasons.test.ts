// The parse5 advisory is ignored because no page loads parse5 (docs/advisories.md): checked on real builds
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildExample } from './build-example.ts';

const HYPERFRAMES = join(import.meta.dirname, '../packages/hyperframes/examples');

/** Examples importing the HyperFrames packages whose dependencies include parse5, by name or by path. */
const importers = readdirSync(HYPERFRAMES).filter((slug) =>
  /from '[^']*@hyperframes\/(?:core|sdk|parsers)\b/.test(readFileSync(join(HYPERFRAMES, slug, 'main.ts'), 'utf8')),
);
const inPackage = (modules: string[], name: string): string[] => modules.filter((id) => id.includes(`/node_modules/${name}/`));

describe('GHSA-wp8c-jm64-5g84: parse5 stays out of the browser', () => {
  it('finds the examples that load @hyperframes/core', () => {
    expect(importers).toContain('adapter-gsap-frames');
    expect(importers).toContain('sdk-find');
  });

  it.each([...importers.map((slug) => ['hyperframes', slug, '@hyperframes/core']), ['blockly', 'add-text-block', 'blockly']])(
    '%s/%s',
    async (pkg, slug, library) => {
      const { modules } = await buildExample(pkg!, slug!);
      expect(inPackage(modules, library!).length, `the build contains ${library}`).toBeGreaterThan(0);
      expect(inPackage(modules, 'parse5')).toEqual([]);
      expect(inPackage(modules, 'jsdom')).toEqual([]);
    },
    30_000,
  );
});
