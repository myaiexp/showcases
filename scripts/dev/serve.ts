// pnpm dev: bundles dependencies outside the dev server, then runs it capped
// Usage: pnpm dev [--force] [--replace] [<vite args>...]     (raw Vite, none of this: pnpm exec vite)
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { unwatchFile, watchFile } from 'node:fs';
import { constants } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCK_TIMEOUT_STATUS, sharedLock } from '../check/run.ts';
import { EXIT_NEW_DEPENDENCY, EXIT_RESTART, EXIT_STALE_BUNDLE } from './bundle-guard.ts';
import { cappedCommand, detectTools } from './capped.ts';
import { clearMarker, depsKey, isPrepared, keyInputs } from './deps-key.ts';
import { extraDepsFile } from './extra-deps.ts';
import { DEV_CAP, parseArgs, PREBUNDLE_CAP, prebundleArgv } from './serve-plan.ts';
import { release, self, update } from './server-record.ts';
import { claimOrReuse } from './server-reuse.ts';

/**
 * Why this exists (idea #8526): the dev server ran out of its 4 GB heap during gallery
 * builds, and once took a deploy down with it. Its dependency scan was failing, so it
 * bundled dependencies page by page, all of them again each time, inside itself. The scan
 * is fixed in vite.config.ts; this keeps the bundling out of the server altogether
 * (prebundle.ts, bundle-guard.ts) and runs both in capped scopes (capped.ts).
 *
 * A worktree serves one dev server (idea #9011): where one already runs, this prints its
 * URL on stdout and exits 0, and --replace stops it first (server-reuse.ts).
 */

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const VITE = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
const PREBUNDLE = path.join(ROOT, 'scripts', 'dev', 'prebundle.ts');
const POLL_MS = 1000;
/** How long a server that was told to stop gets to close before it is killed. */
const STOP_GRACE_MS = 10_000;
/** Files whose edits change the bundle. Run-time finds stop the server themselves. */
const WATCHED = keyInputs(ROOT);

const log = (msg: string) => console.log(`dev: ${msg}`);
const args = parseArgs(process.argv.slice(2));
if ('refused' in args) {
  log(args.refused);
  process.exit(2);
}
if ('print' in args) {
  if (args.print !== '--version' && args.print !== '-v') {
    console.log('pnpm dev [--force] [--replace] [<vite options>...]\n');
    console.log('  --force    bundle the dependencies afresh, outside the server');
    console.log("  --replace  stop this worktree's running dev server and start a new one\n");
    console.log('Vite options (--mode and --config are refused):\n');
  }
  process.exit(spawnSync(process.execPath, [VITE, args.print], { stdio: 'inherit' }).status ?? 1);
}
const me = self();
const tools = detectTools();
const lock = sharedLock(ROOT);

/**
 * Brings this worktree's dependency bundle up to date. False when that failed. Repeats
 * while the key moved during a bundle (a config saved mid-bundle): a server started on a
 * config newer than its bundle would bundle at startup, where the guard cannot stop it.
 */
function prepare(): boolean {
  for (;;) {
    const key = depsKey(ROOT);
    if (!prepareOnce(key)) return false;
    if (depsKey(ROOT) === key) return true;
    log('the lockfile or Vite config changed while bundling: bundling again');
  }
}

function prepareOnce(key: string): boolean {
  const argv = prebundleArgv({ prepared: isPrepared(ROOT, key), lock, tools }, [process.execPath, PREBUNDLE]);
  if (!argv) return true;
  if (argv[0] === 'flock' && lock && spawnSync('flock', ['-n', lock, 'true']).status !== 0) {
    log(`waiting for another worktree's heavy step to finish before bundling (${lock})`);
  }
  const res = spawnSync(argv[0]!, argv.slice(1), { stdio: 'inherit' });
  if (res.status === 0) return (bundledSinceStart = true);
  if (res.status === LOCK_TIMEOUT_STATUS) log(`gave up waiting for ${lock}`);
  else if (res.signal && res.signal !== 'SIGKILL') {
    log(`bundling dependencies was stopped (${res.signal})`);
    return false;
  } else if (res.signal === 'SIGKILL') {
    log(
      `bundling dependencies was killed, most likely for memory (cap ${PREBUNDLE_CAP.memoryMax}, ` +
        'and it is first in line when the box runs out). Run pnpm dev again once the box is quieter.',
    );
  } else log('bundling dependencies failed (the error is above).');
  log('not starting the dev server: it would bundle inside itself instead. Raw Vite: pnpm exec vite');
  return false;
}

let child: ChildProcess | null = null;
let killTimer: NodeJS.Timeout | undefined;
let runningKey = '';
/** The bundle the next server starts on was made just now, not found from an earlier run. */
let bundledSinceStart = false;
let phase: 'running' | 'restarting' | 'stopping' = 'running';

function startVite(viteArgs: readonly string[]): void {
  runningKey = depsKey(ROOT);
  const fresh = bundledSinceStart;
  bundledSinceStart = false;
  const [cmd, ...rest] = cappedCommand([process.execPath, VITE, ...viteArgs], DEV_CAP, tools);
  // SHOWCASES_DEV_LAUNCHER turns on scripts/dev/bundle-guard.ts; the pid lets the server
  // record its URL under this launcher's claim (scripts/dev/server-record-plugin.ts).
  child = spawn(cmd!, rest, {
    stdio: 'inherit',
    env: { ...process.env, SHOWCASES_DEV_LAUNCHER: '1', SHOWCASES_DEV_LAUNCHER_PID: String(process.pid) },
  });
  child.on('exit', (code, signal) => onViteExit(code, signal, fresh));
}

/** Asks the server to stop, and kills it if it has not closed in STOP_GRACE_MS. */
function stopVite(signal: NodeJS.Signals): void {
  if (!child) return;
  child.kill(signal);
  clearTimeout(killTimer);
  const stuck = child;
  killTimer = setTimeout(() => stuck.kill('SIGKILL'), STOP_GRACE_MS);
}

function finish(code: number): never {
  for (const rel of WATCHED) unwatchFile(path.join(ROOT, rel));
  release(ROOT, me);
  process.exit(code);
}

function restart(): void {
  phase = 'running';
  if (!prepare()) finish(1);
  startVite(viteArgs);
}

function onViteExit(code: number | null, signal: NodeJS.Signals | null, fresh: boolean): void {
  child = null;
  // Its URL is gone with it; a second pnpm dev waits for the next server's.
  update(ROOT, me, ({ holder }) => ({ holder }));
  clearTimeout(killTimer);
  if (phase === 'restarting') return restart();
  if (phase === 'running' && code === EXIT_RESTART) return restart();
  if (phase === 'running' && code === EXIT_STALE_BUNDLE) {
    // A bundle made just now and still rejected would be rejected again after another one.
    if (!fresh) {
      clearMarker(ROOT);
      return restart();
    }
    log('Vite rejects even the bundle just made for it. Raw Vite bundles inside itself: pnpm exec vite');
  }
  if (phase === 'running' && code === EXIT_NEW_DEPENDENCY) {
    // The guard records the id first, which changes the key. An unchanged key means Vite
    // asked again for an id it was already told to bundle: restarting would only repeat it.
    if (depsKey(ROOT) !== runningKey) {
      log('bundling it outside the dev server, then starting it again (open pages reload)');
      return restart();
    }
    log(
      `the dev server met a dependency already listed in ${extraDepsFile(ROOT)} and still ` +
        'not bundled. Look for an optimizeDeps warning above about it.',
    );
  }
  if (phase === 'running' && signal === 'SIGKILL') {
    log(
      `the dev server was killed (SIGKILL), most likely at its ${DEV_CAP.memoryMax} memory cap or as the ` +
        "box's first OOM victim (serving every gallery needs about 3 GB). Run pnpm dev again.",
    );
  }
  finish(code ?? (signal ? 128 + constants.signals[signal] : 0));
}

/**
 * A changed lockfile, Vite config or Vite plugin means a new bundle. The guard stops the
 * server when Vite restarts it for a config change; the lockfile only this poll sees.
 */
function onInputChange(rel: string): void {
  if (phase !== 'running' || !child) return;
  let key: string;
  try {
    key = depsKey(ROOT);
  } catch {
    return; // Mid-write (pnpm replaces the lockfile); the next poll sees the final file.
  }
  if (key === runningKey) return;
  log(`${rel} changed, so the dependency bundle is out of date: restarting the dev server around a fresh one`);
  phase = 'restarting';
  stopVite('SIGTERM');
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
  process.on(signal, () => {
    phase = 'stopping';
    if (child) stopVite(signal);
    else finish(128 + constants.signals[signal]);
  });
}

const { viteArgs, force, replace } = args;
const start = await claimOrReuse({ root: ROOT, replace, me, log: (msg) => console.error(`dev: ${msg}`) });
if ('reuse' in start) {
  console.error(`dev: this worktree's dev server already runs; reusing it (pnpm dev --replace restarts it)`);
  console.log(start.reuse);
  process.exit(0);
}
if ('failed' in start) {
  console.error(`dev: ${start.failed}`);
  process.exit(1);
}
if (!tools.systemdRun) log('no user systemd here, so the dev server runs without a memory cap');
if (force) clearMarker(ROOT);
if (!prepare()) finish(1);
for (const rel of WATCHED) watchFile(path.join(ROOT, rel), { interval: POLL_MS }, () => onInputChange(rel));
startVite(viteArgs);
