// Tests for isFresh: every input or artefact change makes a raylib build stale, gallery files don't
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { inputHash, isFresh, readConfig, sha256File, type BuildConfig, type Stamp } from './inputs.ts';

const SLUG = 'demo';
const EX = `examples/${SLUG}`;
const CONFIG: BuildConfig = {
  raylib: { repo: 'https://example.invalid/raylib', ref: '5.5', commit: 'abc123' },
  emscripten: '4.0.0',
  library: [],
  cflags: ['-Os'],
  ldflags: [],
};

let root = '';
const at = (path: string): string => join(root, 'packages/raylib', path);

function put(path: string, text: string): void {
  mkdirSync(dirname(at(path)), { recursive: true });
  writeFileSync(at(path), text);
}

function stamp(change: Partial<Stamp> = {}): void {
  const fresh: Stamp = {
    inputs: inputHash(root, SLUG),
    emscripten: CONFIG.emscripten,
    raylib: CONFIG.raylib.commit,
    program: sha256File(at(`${EX}/build/program.js`)),
    wasm: sha256File(at(`${EX}/build/program.wasm`)),
  };
  put(`${EX}/build/stamp.json`, JSON.stringify({ ...fresh, ...change }));
}

const fresh = (): boolean => isFresh(root, SLUG, readConfig(root));

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'raylib-inputs-'));
  put('build.json', JSON.stringify(CONFIG));
  put('shared/c/ui.h', '#define UI 1\n');
  put(`${EX}/main.c`, 'int main(void) { return 0; }\n');
  put(`${EX}/lib/deep/util.h`, '#define UTIL 1\n');
  put(`${EX}/glow.glsl`, 'void main() {}\n');
  put(`${EX}/assets/level.txt`, 'level 1\n');
  put(`${EX}/main.ts`, 'export const a = 1;\n');
  put(`${EX}/meta.ts`, 'export default {};\n');
  put(`${EX}/style.css`, 'a { color: red }\n');
  put(`${EX}/build/program.js`, 'var Module;\n');
  put(`${EX}/build/program.wasm`, 'wasm bytes');
  stamp();
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('isFresh', () => {
  it('accepts a build whose stamp matches its sources, toolchain and artefacts', () => {
    expect(fresh()).toBe(true);
  });

  it.each([
    'build.json',
    'shared/c/ui.h',
    `${EX}/main.c`,
    `${EX}/lib/deep/util.h`,
    `${EX}/glow.glsl`,
    `${EX}/assets/level.txt`,
    `${EX}/build/program.js`,
    `${EX}/build/program.wasm`,
  ])('is stale after an edit to %s', (path) => {
    appendFileSync(at(path), '\n');
    expect(fresh()).toBe(false);
  });

  it.each(['shared/c/new.h', `${EX}/extra.c`, `${EX}/lib/main.ts`])('is stale after adding %s', (path) => {
    put(path, 'x');
    expect(fresh()).toBe(false);
  });

  it.each(['shared/c/ui.h', `${EX}/build/stamp.json`, `${EX}/build/program.js`, `${EX}/build/program.wasm`])(
    'is stale without %s',
    (path) => {
      rmSync(at(path));
      expect(fresh()).toBe(false);
    },
  );

  // The stamp's own record is compared too: build.json's hash alone would not notice these.
  it.each<[string, Partial<Stamp>]>([
    ['emscripten version', { emscripten: '3.1.0' }],
    ['raylib commit', { raylib: 'def456' }],
  ])('is stale when the stamp records another %s', (_name, change) => {
    stamp(change);
    expect(fresh()).toBe(false);
  });

  it.each([`${EX}/main.ts`, `${EX}/meta.ts`, `${EX}/style.css`])('stays fresh after an edit to %s', (path) => {
    appendFileSync(at(path), '\n');
    expect(fresh()).toBe(true);
  });

  it("ignores the build's own dot-named temporary folder", () => {
    put(`${EX}/.build-tmp/out.c`, 'x');
    expect(fresh()).toBe(true);
  });
});
