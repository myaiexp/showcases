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
  /** inputHash() of the sources the artefacts were built from. */
  inputs: string;
  emscripten: string;
  raylib: string;
}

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
  return readdirSync(dir)
    .filter((s) => statSync(join(dir, s)).isDirectory())
    .sort();
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

/**
 * The files one example's build reads, as absolute paths: its .c, .h and .glsl files, an
 * `assets/` folder (embedded at /assets), and the headers in packages/raylib/shared/c.
 * The gallery's own files (meta.ts, main.ts, style.css) and build/ are not inputs.
 */
export function inputFiles(repoRoot: string, slug: string): string[] {
  const pkg = packageDir(repoRoot);
  const ex = join(pkg, 'examples', slug);
  const own = readdirSync(ex, { withFileTypes: true })
    .filter((e) => e.isFile() && (isCompiled(e.name) || e.name.endsWith('.h') || isEmbedded(e.name)))
    .map((e) => join(ex, e.name));
  return [...own, ...walk(join(ex, 'assets')), ...walk(join(pkg, 'shared', 'c'))].sort();
}

/** sha256 over build.json and every input file (path and bytes), so any change shows. */
export function inputHash(repoRoot: string, slug: string): string {
  const pkg = packageDir(repoRoot);
  const h = createHash('sha256');
  h.update('build.json\0');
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
    existsSync(join(out, WASM))
  );
}
