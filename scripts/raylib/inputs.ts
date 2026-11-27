// The inputs of a raylib example's WebAssembly build, and the hash its stamp records
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/** packages/raylib/build.json: the pinned toolchain and the flags every example is built with. */
export interface BuildConfig {
  raylib: { repo: string; ref: string; commit: string };
  /** emcc version the artefacts are built with; the build refuses any other. */
  emscripten: string;
  /** make variables for raylib's own src/Makefile. */
  library: string[];
  cflags: string[];
  ldflags: string[];
}

/** The build's output inside each example folder, and its record of what went in. */
export const BUILD_DIR = 'build';
export const PROGRAM = 'program.js';
export const WASM = 'program.wasm';
export const STAMP = 'stamp.json';

export interface Stamp {
  /** inputHash() of the sources the artefacts were built from, taken before compiling. */
  inputs: string;
  emscripten: string;
  raylib: string;
  /** sha256 of build/program.js and build/program.wasm, so a stamp vouches for those exact files. */
  program: string;
  wasm: string;
}

/**
 * Bump when the build's own rules change (the emcc argument list, what is embedded, the
 * include paths in toolchain.ts): it is part of every input hash, so every build goes stale.
 */
export const BUILD_RULES = 1;

const SLUG = /^[a-z0-9][a-z0-9-]*$/;

/** C sources compiled into the program. */
export const isCompiled = (name: string): boolean => name.endsWith('.c');
/** Files placed in the program's virtual file system at /<name>, so LoadShader("x.glsl") works. */
export const isEmbedded = (name: string): boolean => name.endsWith('.glsl');

export const packageDir = (repoRoot: string): string => join(repoRoot, 'packages', 'raylib');

export function readConfig(repoRoot: string): BuildConfig {
  return JSON.parse(readFileSync(join(packageDir(repoRoot), 'build.json'), 'utf8')) as BuildConfig;
}

/** Every example slug, in name order. */
export function exampleSlugs(repoRoot: string): string[] {
  const dir = join(packageDir(repoRoot), 'examples');
  if (!existsSync(dir)) return [];
  const slugs = readdirSync(dir)
    .filter((s) => statSync(join(dir, s)).isDirectory())
    .sort();
  const bad = slugs.filter((s) => !SLUG.test(s));
  if (bad.length > 0) throw new Error(`example folder names must be kebab-case slugs: ${bad.join(', ')}`);
  return slugs;
}

export const sha256File = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');

/** Every file under dir; names starting with '.' (the build's temporary folder) are skipped. */
function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.'))
    .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
}

/** The gallery's own files at an example's root, which the C build never reads. */
const isGalleryFile = (name: string): boolean => name.endsWith('.ts') || name.endsWith('.css');

/**
 * The files one example's build can read, as absolute paths: everything in its folder at
 * any depth (an `#include "sub/x.h"` resolves through -I<example>) except build/ and the
 * gallery's own root files (meta.ts, main.ts, style.css), plus packages/raylib/shared/c.
 */
export function inputFiles(repoRoot: string, slug: string): string[] {
  const pkg = packageDir(repoRoot);
  const ex = join(pkg, 'examples', slug);
  const own = readdirSync(ex, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && e.name !== BUILD_DIR && !(e.isFile() && isGalleryFile(e.name)))
    .flatMap((e) => (e.isDirectory() ? walk(join(ex, e.name)) : [join(ex, e.name)]));
  return [...own, ...walk(join(pkg, 'shared', 'c'))].sort();
}

/** Paths a program can open in its virtual file system: root .glsl files and assets/. */
export function embeddedPaths(repoRoot: string, slug: string): Set<string> {
  const ex = join(packageDir(repoRoot), 'examples', slug);
  const root = readdirSync(ex).filter(isEmbedded);
  const assets = walk(join(ex, 'assets')).map((f) => relative(ex, f));
  return new Set([...root, ...assets]);
}

/** sha256 over build.json and every input file (path and bytes), so any change shows. */
export function inputHash(repoRoot: string, slug: string): string {
  const pkg = packageDir(repoRoot);
  const h = createHash('sha256');
  h.update(`rules ${BUILD_RULES}\0build.json\0`);
  h.update(readFileSync(join(pkg, 'build.json')));
  for (const file of inputFiles(repoRoot, slug)) {
    h.update(`\0${relative(pkg, file)}\0`);
    h.update(readFileSync(file));
  }
  return h.digest('hex');
}

export function readStamp(repoRoot: string, slug: string): Stamp | null {
  const file = join(packageDir(repoRoot), 'examples', slug, BUILD_DIR, STAMP);
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Stamp) : null;
}

/** True when the committed artefacts were built from the current sources with the pinned toolchain. */
export function isFresh(repoRoot: string, slug: string, config: BuildConfig): boolean {
  const stamp = readStamp(repoRoot, slug);
  const out = join(packageDir(repoRoot), 'examples', slug, BUILD_DIR);
  return (
    stamp !== null &&
    stamp.inputs === inputHash(repoRoot, slug) &&
    stamp.emscripten === config.emscripten &&
    stamp.raylib === config.raylib.commit &&
    existsSync(join(out, PROGRAM)) &&
    existsSync(join(out, WASM)) &&
    stamp.program === sha256File(join(out, PROGRAM)) &&
    stamp.wasm === sha256File(join(out, WASM))
  );
}
