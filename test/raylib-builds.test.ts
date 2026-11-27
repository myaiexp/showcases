// raylib examples: each has its C program, and its committed build matches that source
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleSlugs, inputHash, isFresh, readConfig, readStamp } from '../scripts/raylib/inputs.ts';

/**
 * CI has no Emscripten, so the WebAssembly is built on a machine that has it
 * (`pnpm raylib-build`) and committed. The stamp beside it records a hash of everything the
 * build read. When this fails, the C (or build.json, or shared/c) changed after the last
 * build: run `pnpm raylib-build` (add `--host desktop` on the VPS) and commit build/.
 */
const root = join(import.meta.dirname, '..');
const pkg = join(root, 'packages', 'raylib');
const config = readConfig(root);
const slugs = exampleSlugs(root);

describe('raylib builds', () => {
  it('finds the examples', () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  it('compiles the raylib version the docs were vendored from', () => {
    const source = JSON.parse(readFileSync(join(pkg, 'docs', 'SOURCE.json'), 'utf8')) as { sources: { ref?: string }[] };
    expect(source.sources.map((s) => s.ref)).toContain(config.raylib.ref);
    expect(readFileSync(join(pkg, 'package.ts'), 'utf8')).toContain(`--branch ${config.raylib.ref} `);
  });

  it.each(slugs)('%s', (slug) => {
    const dir = join(pkg, 'examples', slug);
    expect(existsSync(join(dir, 'main.c')), 'main.c is the program').toBe(true);
    const main = readFileSync(join(dir, 'main.ts'), 'utf8');
    expect(main).toContain("from './build/program.js?url'");
    expect(main).toContain("from './build/program.wasm?url'");
    expect(main).toMatch(/raylibExample\(program, wasm/);
    const stamp = readStamp(root, slug);
    expect(stamp, 'no build: run pnpm raylib-build').not.toBeNull();
    expect(stamp?.inputs, 'build is older than its sources: run pnpm raylib-build').toBe(inputHash(root, slug));
    expect(isFresh(root, slug, config)).toBe(true);
  });
});
