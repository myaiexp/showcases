// Records /dev/cards.html results for packages into a JSON snapshot, through caxi
//
// Usage: pnpm cards:snapshot <out.json> <pkg>... [--base <url>] [--limit N] [--offset N]
//                            [--keep N] [--settle MS] [--slugs a,b] [--card-timeout S]
// Needs `pnpm dev` running (--base, default http://localhost:5173/) and caxi on PATH.
// Compare two snapshots with `pnpm cards:compare before.json after.json`.
//
// Each run drives its own named caxi browser, so two snapshots never share a page, and stops
// it at the end to free the box-wide Chrome slot. That browser renders WebGL in software;
// CHROME_DEVTOOLS_AXI_CHROME_ARGS replaces its flags (cards-browser.ts). The file is rewritten after every package
// with `done: false` until the last one lands, so a stalled run leaves what it had.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { onPath } from '../check/run.ts';
import { browserEnv, noWebglMessage, WEBGL_PROBE } from './cards-browser.ts';
import type { CardRecord, PackageRecord, Snapshot } from './cards-diff.ts';

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    base: { type: 'string', default: 'http://localhost:5173/' },
    limit: { type: 'string', default: '16' },
    offset: { type: 'string', default: '0' },
    // keep=4 holds most galleries well under caxi's memory cap; cesium and zephyr3d need 1.
    keep: { type: 'string', default: '4' },
    settle: { type: 'string', default: '600' },
    slugs: { type: 'string' },
    'card-timeout': { type: 'string', default: '90' },
  },
});

const fail = (msg: string): never => {
  console.error(`cards-snapshot: ${msg}`);
  process.exit(2);
};
const int = (name: string, raw: string, min: number): number => {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min) fail(`--${name} must be an integer >= ${min}, got "${raw}"`);
  return n;
};

const [out, ...pkgs] = positionals;
if (!out || pkgs.length === 0) {
  fail('usage: cards-snapshot <out.json> <pkg>... (see the header of scripts/dev/cards-snapshot.ts)');
}
if (!onPath('caxi')) fail('caxi is not on PATH');
const base = opts.base.endsWith('/') ? opts.base : `${opts.base}/`;
const query: Snapshot['query'] = {
  limit: int('limit', opts.limit, 1),
  offset: int('offset', opts.offset, 0),
  keep: int('keep', opts.keep, 1),
  settle: int('settle', opts.settle, 0),
  ...(opts.slugs ? { slugs: opts.slugs.split(',').map((s) => s.trim()).filter(Boolean) } : {}),
};
const cardTimeoutMs = int('card-timeout', opts['card-timeout'], 5) * 1000;

const env = browserEnv(process.env, process.pid);
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

function caxi(...args: string[]): { ok: boolean; out: string } {
  const r = spawnSync('caxi', args, { env, encoding: 'utf8', timeout: 150_000 });
  const text = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
  return { ok: r.status === 0 && !/^error:/m.test(text), out: text };
}

/** Selects the tab showing `url`. A cold Vite page outlasts caxi open's 10 s navigation
 *  timeout, which leaves the tab loading but no page selected. */
function select(url: string): boolean {
  // `caxi pages` rows read `<id>,<url>,<selected>`.
  for (const row of caxi('pages').out.split('\n')) {
    const line = row.trim();
    const first = line.indexOf(',');
    const last = line.lastIndexOf(',');
    if (first > 0 && last > first && line.slice(first + 1, last) === url) {
      return caxi('selectpage', line.slice(0, first)).ok;
    }
  }
  return false;
}

/** Evaluates `expr` (which must produce a JSON string) on the page showing `url`. */
function read<T>(url: string, expr: string): T | null {
  let r = caxi('eval', expr, '--full');
  if (!r.ok && /No page is currently selected/.test(r.out) && select(url)) r = caxi('eval', expr, '--full');
  if (!r.ok) return null;
  try {
    const first: unknown = JSON.parse(r.out);
    return (typeof first === 'string' ? JSON.parse(first) : first) as T;
  } catch {
    return null;
  }
}

interface PageState {
  href: string;
  ready: boolean;
  finished: boolean;
  failed: string | null;
  count: number;
  total: number | null;
}
const STATE = `JSON.stringify(window.__cards ? { href: location.href, ready: true, finished: window.__cards.finished,
  failed: window.__cards.failed, count: window.__cards.results.length, total: window.__cards.total }
  : { href: location.href, ready: false })`;

/** Opens the cards page; up to 3 tries, since a lost Chrome-slot race also reads as "never loaded". */
async function load(url: string): Promise<boolean> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    caxi('open', url);
    const until = Date.now() + 90_000;
    while (Date.now() < until) {
      const s = read<PageState>(url, STATE);
      if (s?.ready && s.href === url) return true;
      await sleep(2000);
    }
    console.error(`  page never loaded (try ${attempt} of 3)`);
    caxi('stop');
  }
  return false;
}

async function snapshotPackage(pkg: string, run: number): Promise<PackageRecord> {
  const params = new URLSearchParams({
    pkg,
    limit: String(query.limit),
    offset: String(query.offset),
    keep: String(query.keep),
    settle: String(query.settle),
    ...(query.slugs ? { slugs: query.slugs.join(',') } : {}),
    run: String(run),
    // An edit elsewhere in the worktree must not reload the page mid-run (still-page.ts).
    still: '',
  });
  const url = `${base}dev/cards.html?${params}`;
  if (!(await load(url))) return { done: false, results: [], pageErrors: [], failure: 'cards page never loaded' };
  const probe = read<{ webgl: boolean }>(url, WEBGL_PROBE);
  if (!probe?.webgl) {
    caxi('stop');
    fail(probe ? noWebglMessage(env) : 'the browser did not answer whether it has WebGL');
  }

  let lastCount = -1;
  let lastProgress = Date.now();
  for (;;) {
    const s = read<PageState>(url, STATE);
    if (s?.failed) return { done: false, results: [], pageErrors: [], failure: s.failed };
    if (s?.finished) break;
    if (s && s.count !== lastCount) {
      lastCount = s.count;
      lastProgress = Date.now();
      process.stderr.write(`  ${pkg}: ${s.count}/${s.total ?? '?'}\n`);
    }
    // Per card, not per page: one stuck card fails the page, a long gallery does not.
    if (Date.now() - lastProgress > cardTimeoutMs) {
      const partial = read<Pick<PackageRecord, 'results' | 'pageErrors' | 'pageWarnings'>>(
        url,
        'JSON.stringify({ results: window.__cards.results, pageErrors: window.__cards.pageErrors, pageWarnings: window.__cards.pageWarnings })',
      );
      const failure = `no card finished in ${cardTimeoutMs / 1000}s`;
      return { done: false, ...(partial ?? { results: [], pageErrors: [] }), failure };
    }
    await sleep(3000);
  }
  const final = read<Pick<PackageRecord, 'results' | 'pageErrors' | 'pageWarnings'>>(
    url,
    'window.__cards.unmount().then((results) => JSON.stringify({ results, pageErrors: window.__cards.pageErrors, pageWarnings: window.__cards.pageWarnings }))',
  );
  if (!final) return { done: false, results: [], pageErrors: [], failure: 'could not read the results after unmount' };
  return { done: true, ...final };
}

function commit(): string {
  const sha = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
  const dirty = spawnSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).stdout.trim();
  return dirty ? `${sha}-dirty` : sha;
}

async function main(): Promise<void> {
  try {
    await fetch(`${base}dev/cards.html`);
  } catch {
    fail(`nothing answers at ${base}: start pnpm dev, or pass --base`);
  }
  const snapshot: Snapshot = {
    createdAt: new Date().toISOString(),
    commit: commit(),
    query,
    done: false,
    packages: {},
  };
  const save = (): void => writeFileSync(out!, `${JSON.stringify(snapshot, null, 2)}\n`);
  const stop = (): void => void caxi('stop');
  process.once('SIGINT', () => {
    stop();
    process.exit(130);
  });
  try {
    // One at a time on one page: concurrent loads in one browser corrupt each other's results.
    for (const pkg of [...new Set(pkgs)].sort()) {
      console.error(`${pkg}…`);
      snapshot.packages[pkg] = await snapshotPackage(pkg, Date.now());
      save();
    }
  } finally {
    stop();
  }
  snapshot.done = Object.values(snapshot.packages).every((p) => p.done);
  save();
  const counts = new Map<string, number>();
  for (const p of Object.values(snapshot.packages)) {
    for (const r of p.results) counts.set(r.status, (counts.get(r.status) ?? 0) + 1);
  }
  const failures = Object.entries(snapshot.packages).filter(([, p]) => p.failure);
  console.log(
    `${out}: ${[...counts].map(([s, n]) => `${n} ${s}`).join(', ') || 'no cards'}` +
      (failures.length ? `; unfinished: ${failures.map(([k, p]) => `${k} (${p.failure})`).join(', ')}` : ''),
  );
  process.exit(snapshot.done ? 0 : 1);
}

await main();
