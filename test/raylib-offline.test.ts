// raylib examples stay offline: no URLs or fetches, and every file a program loads is embedded
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { embeddedPaths, exampleSlugs, inputFiles, readConfig } from '../scripts/raylib/inputs.ts';

/**
 * A card must not touch the network. A raylib program reads files through Emscripten's
 * virtual file system, so the only offline way is to embed them in the wasm (`--embed-file`,
 * which `pnpm raylib-build` passes for .glsl files and assets/). `--preload-file` would
 * fetch a separate .data file, and emscripten_fetch / wget reach the network directly.
 */
const root = join(import.meta.dirname, '..');
const pkg = join(root, 'packages', 'raylib');
const slugs = exampleSlugs(root);

/** C source with comments removed, so prose about URLs or files is not a false hit. */
const stripComments = (src: string): string => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

/**
 * File names in string literals passed to raylib's Load*() calls that read a file by name.
 * A heuristic: names built at run time (a variable, TextFormat, any string with `%`) are
 * not seen, so those must be checked by hand.
 */
function loadedFiles(src: string): string[] {
  const names: string[] = [];
  for (const call of src.matchAll(/\b(Load[A-Z]\w*)\s*\(([^;]*?)\)\s*[;,)]/g)) {
    const fn = call[1] as string;
    // From memory, images, waves or meshes: the strings there are code or file-type hints.
    if (/From(Memory|Image|Wave|Mesh|Data)$/.test(fn)) continue;
    for (const lit of (call[2] as string).matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
      const s = lit[1] as string;
      if (s !== '' && !s.startsWith('.') && !s.includes('%')) names.push(s);
    }
  }
  return names;
}

describe('raylib examples make no network requests', () => {
  it('finds the examples', () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  it('builds with no preload package', () => {
    const config = readConfig(root);
    expect([...config.cflags, ...config.ldflags].join(' ')).not.toMatch(/--preload-file|FETCH|WGET/);
  });

  it.each(slugs)('%s', (slug) => {
    const dir = join(pkg, 'examples', slug);
    const embedded = embeddedPaths(root, slug);
    for (const file of inputFiles(root, slug).filter((f) => /\.(c|h|glsl)$/.test(f))) {
      const code = stripComments(readFileSync(file, 'utf8'));
      expect(code, file).not.toMatch(/https?:\/\//i);
      expect(code, file).not.toMatch(/\bemscripten_(fetch|async_wget|wget)\w*/);
      expect(code, file).not.toMatch(/\bEM_(ASM|JS|ASYNC_JS)\b/);
      for (const name of loadedFiles(code)) {
        const path = name.replace(/^\//, '');
        expect(embedded.has(path), `${file} loads "${name}", which is not embedded (only root .glsl files and assets/ are)`).toBe(true);
      }
    }
    const main = readFileSync(join(dir, 'main.ts'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
    expect(main).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|https?:\/\//);
    const glue = join(dir, 'build', 'program.js');
    if (existsSync(glue)) expect(readFileSync(glue, 'utf8'), 'a preload package fetches a .data file').not.toContain('REMOTE_PACKAGE_BASE');
    const build = join(dir, 'build');
    expect(existsSync(build), 'no build/: run pnpm raylib-build').toBe(true);
    for (const f of readdirSync(build)) expect(f, 'a .data file is fetched at run time').not.toMatch(/\.data$/);
  });
});
