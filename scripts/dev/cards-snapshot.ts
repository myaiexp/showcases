// Records /dev/cards.html results for packages into a JSON snapshot
//
// Usage: pnpm cards:snapshot --help (cards-args.ts)
//
// Each package gets a headless Chrome of its own, so one that runs out of memory costs only its own cards, and
// two snapshots never share a page. It is driven over one WebSocket (cdp.ts), so a busy box makes
// a run slower and does not end it. The file is rewritten after every package with `done: false`
// until the last one lands, so a stalled run leaves what it had.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { onPath } from '../check/run.ts';
import { cappedCommand, detectTools } from './capped.ts';
import { argsOrExit, SNAPSHOT_USAGE, snapshotArgs } from './cards-args.ts';
import { browserFlags, findBrowser, launchBrowser, noWebglMessage, sandboxedChromes, WEBGL_PROBE, type Browser } from './cards-browser.ts';
import type { PackageRecord, Snapshot } from './cards-diff.ts';
import { watchCards } from './cards-watch.ts';
import { connect, openPage } from './cdp.ts';

const { out, pkgs, base, query, cardTimeoutMs } = argsOrExit('cards-snapshot', SNAPSHOT_USAGE, snapshotArgs);

/** Ends the run with exit code 2: nothing it could record would mean anything. */
class Refusal extends Error {}
const messageOf = (err: unknown): string => (err instanceof Error ? err.message : String(err));

const chrome = findBrowser(process.env, { onPath, sandboxed: sandboxedChromes });
const tools = detectTools();
/** The browser running now, for Ctrl-C to stop. */
let browser: Browser | null = null;

function cardsUrl(pkg: string): string {
  const params = new URLSearchParams({
    pkg,
    limit: String(query.limit),
    offset: String(query.offset),
    keep: String(query.keep),
    settle: String(query.settle),
    ...(query.slugs ? { slugs: query.slugs.join(',') } : {}),
    // An edit elsewhere in the worktree must not reload the page mid-run (still-page.ts).
    still: '',
  });
  return `${base}dev/cards.html?${params}`;
}

async function snapshotPackage(pkg: string, run: number): Promise<PackageRecord> {
  if (!chrome) throw new Refusal('no Chrome found: name one in CARDS_CHROME');
  // 16 heavy cards at once have passed 1.2 GB; past the cap Chrome dies alone, not the box's largest process.
  const command = cappedCommand([chrome], { unit: `showcases-cards-${run}`, memoryMax: '4G', swapMax: '0' }, tools);
  browser = await launchBrowser(command, browserFlags(process.env));
  try {
    const page = await openPage(await connect(browser.url));
    if (!(await page.evaluate<boolean>(WEBGL_PROBE))) throw new Refusal(noWebglMessage(process.env));
    await page.goto(cardsUrl(pkg));
    return await watchCards(page, {
      cardTimeoutMs,
      loadTimeoutMs: Math.max(cardTimeoutMs, 180_000),
      onProgress: (count, total) => console.error(`  ${pkg}: ${count}/${total ?? '?'}`),
    });
  } finally {
    await browser.close();
    browser = null;
  }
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
    throw new Refusal(`nothing answers at ${base}: start pnpm dev, or pass --base`);
  }
  const snapshot: Snapshot = {
    createdAt: new Date().toISOString(),
    commit: commit(),
    query,
    done: false,
    packages: {},
  };
  const save = (): void => writeFileSync(out, `${JSON.stringify(snapshot, null, 2)}\n`);
  process.once('SIGINT', () => {
    void Promise.resolve(browser?.close()).finally(() => process.exit(130));
  });
  for (const [run, pkg] of [...new Set(pkgs)].sort().entries()) {
    console.error(`${pkg}…`);
    snapshot.packages[pkg] = await snapshotPackage(pkg, run).catch((err: unknown) => {
      if (err instanceof Refusal) throw err;
      return { done: false, results: [], pageErrors: [], failure: messageOf(err) };
    });
    save();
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

await main().catch((err: unknown) => {
  console.error(`cards-snapshot: ${messageOf(err)}`);
  process.exit(2);
});
