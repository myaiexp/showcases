// raylib build steps on this machine: check emcc, build the library, compile
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import {
  BUILD_DIR,
  type BuildConfig,
  inputHash,
  isCompiled,
  isEmbedded,
  packageDir,
  PROGRAM,
  sha256File,
  STAMP,
  type Stamp,
  WASM,
} from './inputs.ts';

/** Per-user cache for raylib's source and the built library, shared by every worktree. */
export function cacheRoot(): string {
  return join(process.env['XDG_CACHE_HOME'] || join(homedir(), '.cache'), 'showcases-raylib');
}

/** Throws unless `emcc` is on PATH and is the pinned version. */
export function checkEmcc(config: BuildConfig): void {
  let line: string;
  try {
    line = execFileSync('emcc', ['--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n')[0] ?? '';
  } catch {
    throw new Error(
      `emcc not found. Install Emscripten ${config.emscripten} with emsdk (emsdk install ${config.emscripten} && emsdk activate ${config.emscripten}), source emsdk_env.sh, or build on a machine that has it: --host <ssh-host>`,
    );
  }
  const found = /\) (\d+\.\d+\.\d+)/.exec(line)?.[1];
  if (found !== config.emscripten) {
    throw new Error(`emcc is ${found ?? line}, build.json pins ${config.emscripten}: emsdk install ${config.emscripten} && emsdk activate ${config.emscripten}`);
  }
}

/** The environment without GIT_* variables, so a git hook up the chain cannot redirect a clone. */
function cleanEnv(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
}

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', args, { cwd, env: cleanEnv(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });

export interface Library {
  /** raylib's src/ directory: raylib.h, raymath.h, rlgl.h for the include path. */
  src: string;
  /** libraylib.web.a built from that source with build.json's `library` variables. */
  archive: string;
}

/**
 * raylib's src/ at the pinned commit, built once per (commit, make variables, emcc). It is
 * built in a temporary directory and renamed into place, so two builds racing for the same
 * key both finish and one result wins. Only src/ and LICENSE are checked out: the repo's
 * examples/ folder is never fetched (CLAUDE.md, purity rule).
 */
export function ensureLibrary(config: BuildConfig): Library {
  const key = createHash('sha256')
    .update(JSON.stringify([config.raylib.commit, config.library, config.emscripten]))
    .digest('hex')
    .slice(0, 16);
  const root = cacheRoot();
  const dir = join(root, `lib-${key}`);
  const lib: Library = { src: join(dir, 'raylib', 'src'), archive: join(dir, 'libraylib.web.a') };
  if (existsSync(lib.archive)) return lib;

  mkdirSync(root, { recursive: true });
  const tmp = mkdtempSync(join(root, 'tmp-'));
  try {
    const src = join(tmp, 'raylib');
    const { repo, ref, commit } = config.raylib;
    console.log(`raylib: fetching ${repo} ${ref} (src/ only)`);
    execFileSync('git', ['-c', 'advice.detachedHead=false', 'clone', '--quiet', '--depth=1', '--filter=blob:none', '--sparse', '--branch', ref, '--', repo, src], {
      env: cleanEnv(),
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    git(src, 'sparse-checkout', 'set', '--no-cone', '/src/', '/LICENSE');
    const head = git(src, 'rev-parse', 'HEAD').trim();
    if (head !== commit) throw new Error(`${repo} ${ref} is ${head} now, build.json pins ${commit}: the tag moved`);
    console.log(`raylib: building libraylib.web.a (${config.library.join(' ')})`);
    execFileSync('make', ['-C', join(src, 'src'), `-j${navigatorCores()}`, ...config.library, `RAYLIB_RELEASE_PATH=${tmp}`], {
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    try {
      renameSync(tmp, dir);
    } catch (err) {
      // Another build got there first; its library is the same one.
      if (!existsSync(lib.archive)) throw err;
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  return lib;
}

function navigatorCores(): number {
  return Math.max(1, (globalThis.navigator?.hardwareConcurrency ?? 4) - 1);
}

/** Runs a command, collecting its output; resolves with the exit code and that output. */
function run(cmd: string, args: string[]): Promise<{ code: number; output: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', (d: Buffer) => (output += d.toString()));
    child.stderr.on('data', (d: Buffer) => (output += d.toString()));
    child.on('error', reject);
    child.on('close', (code) => resolve({ code: code ?? 1, output }));
  });
}

export interface Built {
  slug: string;
  ok: boolean;
  /** emcc's warnings or errors, if it printed any. */
  output: string;
  wasmBytes?: number;
  jsBytes?: number;
}

/**
 * Compiles one example into examples/<slug>/build/: every .c in the folder linked against
 * the library, .glsl files and assets/ embedded into the wasm (no separate .data fetch),
 * then the stamp. The old build is replaced only when the new one succeeded.
 */
export async function compileExample(repoRoot: string, slug: string, config: BuildConfig, lib: Library): Promise<Built> {
  const pkg = packageDir(repoRoot);
  const ex = join(pkg, 'examples', slug);
  const names = readdirSync(ex);
  const sources = names.filter(isCompiled).map((n) => join(ex, n));
  if (sources.length === 0) return { slug, ok: false, output: `${slug} has no .c file` };
  const embeds = names.filter(isEmbedded).flatMap((n) => ['--embed-file', `${join(ex, n)}@/${n}`]);
  if (existsSync(join(ex, 'assets')) && statSync(join(ex, 'assets')).isDirectory()) {
    embeds.push('--embed-file', `${join(ex, 'assets')}@/assets`);
  }
  // Hashed before compiling: a source edited during the compile then reads as stale.
  const inputs = inputHash(repoRoot, slug);
  // A sibling of build/, so the finished folder can be renamed into place (rename cannot
  // cross file systems). The leading dot keeps it out of inputFiles().
  const tmp = mkdtempSync(join(ex, '.build-new-'));
  try {
    const args = [
      ...sources,
      '-o',
      join(tmp, PROGRAM),
      ...config.cflags,
      `-I${lib.src}`,
      `-I${join(pkg, 'shared', 'c')}`,
      // Paths in assert() messages and the like name the repo, not the build machine.
      `-ffile-prefix-map=${repoRoot}=.`,
      lib.archive,
      ...config.ldflags,
      ...embeds,
    ];
    const { code, output } = await run('emcc', args);
    if (code !== 0) return { slug, ok: false, output };
    const stamp: Stamp = {
      inputs,
      emscripten: config.emscripten,
      raylib: config.raylib.commit,
      program: sha256File(join(tmp, PROGRAM)),
      wasm: sha256File(join(tmp, WASM)),
    };
    writeFileSync(join(tmp, STAMP), `${JSON.stringify(stamp, null, 2)}\n`);
    const out = join(ex, BUILD_DIR);
    rmSync(out, { recursive: true, force: true });
    renameSync(tmp, out);
    return { slug, ok: true, output, wasmBytes: statSync(join(out, WASM)).size, jsBytes: statSync(join(out, PROGRAM)).size };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Runs fn over items, `limit` at a time, keeping their order in the result. */
export async function pool<T, R>(items: readonly T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i] as T);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

export const compileSlots = navigatorCores;
