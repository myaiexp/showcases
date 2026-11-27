// Compiles raylib examples' C to WebAssembly, here or on another machine over ssh
// Usage: pnpm raylib-build [--host <ssh-host>] [--force] [<slug>...]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exampleSlugs, isFresh, readConfig } from './inputs.ts';
import { checkEmcc, compileExample, compileSlots, ensureLibrary, pool } from './toolchain.ts';

const repoRoot = join(import.meta.dirname, '..', '..');

interface Args {
  host: string | null;
  force: boolean;
  slugs: string[];
}

function parseArgs(argv: string[]): Args {
  const args: Args = { host: null, force: false, slugs: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i] as string;
    if (a === '--host') args.host = argv[++i] ?? null;
    else if (a === '--force') args.force = true;
    else if (a.startsWith('-')) throw new Error(`unknown flag ${a}`);
    else args.slugs.push(a);
  }
  if (args.host !== null && !/^[A-Za-z0-9][\w.@-]*$/.test(args.host)) throw new Error('--host needs an ssh host name');
  return args;
}

/** Named slugs (all must exist); else every stale example, or every example with --force. */
function select(args: Args): string[] {
  const config = readConfig(repoRoot);
  const all = exampleSlugs(repoRoot);
  if (args.slugs.length > 0) {
    const unknown = args.slugs.filter((s) => !all.includes(s));
    if (unknown.length > 0) throw new Error(`no such example: ${unknown.join(', ')}`);
    return args.slugs;
  }
  return args.force ? all : all.filter((s) => !isFresh(repoRoot, s, config));
}

async function buildHere(slugs: string[]): Promise<boolean> {
  const config = readConfig(repoRoot);
  checkEmcc(config);
  const lib = ensureLibrary(config);
  const results = await pool(slugs, compileSlots(), (slug) => compileExample(repoRoot, slug, config, lib));
  for (const r of results) {
    if (r.ok) {
      const kb = (n = 0): string => `${Math.round(n / 1024)} KB`;
      console.log(`  built ${r.slug}: wasm ${kb(r.wasmBytes)}, js ${kb(r.jsBytes)}`);
      if (r.output.trim()) console.log(indent(r.output));
    } else {
      console.error(`  FAILED ${r.slug}\n${indent(r.output)}`);
    }
  }
  const failed = results.filter((r) => !r.ok).length;
  console.log(`${results.length - failed}/${results.length} built`);
  return failed === 0;
}

const indent = (text: string): string =>
  text
    .trim()
    .split('\n')
    .map((l) => `    ${l}`)
    .join('\n');

/**
 * ssh options for one build: every ssh and rsync call shares one master connection. A
 * copy-back per example used to open ~90 connections in a row, and the link to the desktop
 * (a tailnet with a reverse-tunnel fallback) dropped partway through.
 */
let sockDir = '';

function sshOptions(): string[] {
  sockDir = mkdtempSync(join(tmpdir(), 'raylib-ssh-'));
  const sock = sockDir;
  return ['-o', 'BatchMode=yes', '-o', 'ControlMaster=auto', '-o', `ControlPath=${sock}/master`, '-o', 'ControlPersist=120', '-o', 'ServerAliveInterval=15'];
}

let sshOpts: string[] = [];

const ssh = (host: string, command: string): string =>
  execFileSync('ssh', [...sshOpts, host, command], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });

/** rsync over the shared connection, tried twice: a dropped link should not cost a whole build. */
function rsync(args: string[], stdio: 'inherit' | 'pipe'): void {
  const run = (): void => {
    execFileSync('rsync', ['-e', `ssh ${sshOpts.join(' ')}`, ...args], { cwd: repoRoot, stdio: ['ignore', stdio, 'pipe'] });
  };
  try {
    run();
  } catch {
    run();
  }
}

/**
 * Sends build.json, shared/, scripts/raylib/ and the named examples' sources to a fresh
 * directory on `host`, builds there (sourcing ~/emsdk/emsdk_env.sh when it exists), and
 * copies each example's build/ back. Old builds stay out of the upload: the remote side
 * is told exactly what to build. A build counts only if it comes back fresh against the
 * local sources. The remote directory is removed afterwards.
 */
function buildOn(host: string, slugs: string[]): boolean {
  sshOpts = sshOptions();
  const dir = ssh(host, 'mktemp -d').trim();
  if (!/^\/tmp\/[\w.-]+$/.test(dir) || dir.includes('..')) throw new Error(`unexpected mktemp output from ${host}: ${dir}`);
  try {
    const paths = ['packages/raylib/build.json', 'packages/raylib/shared/', 'scripts/raylib/', ...slugs.map((s) => `packages/raylib/examples/${s}/`)];
    // Anchored at the transfer root, so only each example's own build/, .build-new-* and
    // gallery files (main.ts, meta.ts, style.css) stay behind, at no other depth.
    const excludes = ['build/', '.build-new-*', '*.ts', '*.css'].map((p) => `--exclude=/packages/raylib/examples/*/${p}`);
    rsync(['-a', '--relative', ...excludes, ...paths, `${host}:${dir}/`], 'inherit');
    const env = '[ -f "$HOME/emsdk/emsdk_env.sh" ] && . "$HOME/emsdk/emsdk_env.sh" >/dev/null 2>&1';
    let ok = true;
    try {
      execFileSync('ssh', [...sshOpts, host, `cd ${dir} && { ${env}; true; } && node scripts/raylib/build.ts ${slugs.join(' ')}`], {
        stdio: 'inherit',
      });
    } catch {
      ok = false;
    }
    for (const s of slugs) {
      try {
        rsync(['-a', '--delete', `${host}:${dir}/packages/raylib/examples/${s}/build/`, `packages/raylib/examples/${s}/build/`], 'pipe');
      } catch {
        // Nothing to copy when that example failed to build; the freshness check below decides.
      }
    }
    const config = readConfig(repoRoot);
    const stale = slugs.filter((s) => !isFresh(repoRoot, s, config));
    if (stale.length > 0) {
      console.error(`not fresh after the build (failed, not copied back, or edited meanwhile): ${stale.join(' ')}`);
      ok = false;
    }
    return ok;
  } finally {
    try {
      ssh(host, `rm -rf -- ${dir}`);
    } catch (err) {
      console.warn(`could not remove ${host}:${dir}: ${err instanceof Error ? err.message : err}`);
    }
    try {
      execFileSync('ssh', [...sshOpts, '-O', 'exit', host], { stdio: 'ignore' });
    } catch {
      // The master connection may already be gone; ControlPersist ends it soon anyway.
    }
    rmSync(sockDir, { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  for (const s of args.slugs) if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) throw new Error(`not an example slug: ${s}`);
  const slugs = select(args);
  if (slugs.length === 0) {
    console.log('every raylib build is fresh (pass slugs or --force to rebuild)');
    return;
  }
  console.log(`building ${slugs.length} example(s)${args.host ? ` on ${args.host}` : ''}: ${slugs.join(' ')}`);
  const ok = args.host ? buildOn(args.host, slugs) : await buildHere(slugs);
  if (!ok) process.exit(1);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
