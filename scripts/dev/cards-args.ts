// Arguments and usage text of pnpm cards:snapshot and pnpm cards:compare
import { parseArgs, type ParseArgsConfig } from 'node:util';
import type { Snapshot } from './cards-diff.ts';

export const SNAPSHOT_USAGE = `usage: pnpm cards:snapshot <out.json> <pkg>... [options]
Mounts the packages' cards on /dev/cards.html and writes each card's result to out.json.
Needs pnpm dev running and a Chrome (caxi's own, or one on PATH).

  --base <url>          the dev server (default http://localhost:5173/)
  --limit <n>           cards per package (default 16)
  --offset <n>          cards to skip first (default 0)
  --slugs <a,b>         only these examples
  --keep <n>            cards mounted at a time (default 4; cesium and zephyr3d need 1)
  --settle <ms>         time a card gets to draw (default 600)
  --card-timeout <s>    give a package up when no card finishes for this long (default 90)

The browser renders WebGL in software; CARDS_CHROME_ARGS replaces those flags, and CARDS_CHROME
names another Chrome.

  pnpm cards:snapshot before.json d3 pts
  pnpm cards:snapshot after.json aframe --slugs geometry-box --base http://localhost:5174/
Exit codes: 0 every package finished, 1 one did not, 2 bad call or no dev server or usable browser.`;

export const COMPARE_USAGE = `usage: pnpm cards:compare <before.json> <after.json>
Lists cards that got worse and error lines that are new between two pnpm cards:snapshot files.
New warning lines are listed too, but do not fail it.

  pnpm cards:compare before.json after.json
Exit codes: 0 no regression, 1 a regression or a new error, 2 bad call or unreadable file.`;

export interface Refused {
  error: string;
}
export interface SnapshotArgs {
  out: string;
  pkgs: string[];
  /** The dev server's URL, ending in a slash. */
  base: string;
  query: Snapshot['query'];
  cardTimeoutMs: number;
}

/** node's parseArgs, with its exception turned into the first sentence of its message. */
function parse<T extends NonNullable<ParseArgsConfig['options']>>(args: readonly string[], options: T) {
  try {
    return parseArgs({ args: [...args], allowPositionals: true, options });
  } catch (err) {
    return { error: (err instanceof Error ? err.message : String(err)).split(/[.\n]/)[0]! };
  }
}

export function snapshotArgs(argv: readonly string[]): SnapshotArgs | Refused {
  const parsed = parse(argv, {
    base: { type: 'string', default: 'http://localhost:5173/' },
    limit: { type: 'string', default: '16' },
    offset: { type: 'string', default: '0' },
    // keep=4 holds most galleries well under the browser's memory cap (cards-snapshot.ts).
    keep: { type: 'string', default: '4' },
    settle: { type: 'string', default: '600' },
    slugs: { type: 'string' },
    'card-timeout': { type: 'string', default: '90' },
  });
  if ('error' in parsed) return parsed;
  const { values: opts, positionals } = parsed;
  const [out, ...pkgs] = positionals;
  if (!out || pkgs.length === 0) return { error: 'needs an output file and at least one package' };
  if (!/^https?:\/\/./.test(opts.base)) return { error: `--base must be an http(s) URL, got "${opts.base}"` };

  const numbers = { limit: 1, offset: 0, keep: 1, settle: 0, 'card-timeout': 5 };
  for (const [name, min] of Object.entries(numbers) as [keyof typeof numbers, number][]) {
    const n = Number(opts[name]);
    if (!Number.isInteger(n) || n < min) return { error: `--${name} must be an integer >= ${min}, got "${opts[name]}"` };
    numbers[name] = n;
  }
  const { 'card-timeout': cardTimeout, ...query } = numbers;
  const slugs = opts.slugs?.split(',').map((s) => s.trim()).filter(Boolean);
  return {
    out,
    pkgs,
    base: opts.base.endsWith('/') ? opts.base : `${opts.base}/`,
    query: { ...query, ...(slugs?.length ? { slugs } : {}) },
    cardTimeoutMs: cardTimeout * 1000,
  };
}

export function compareArgs(argv: readonly string[]): { before: string; after: string } | Refused {
  const parsed = parse(argv, {});
  if ('error' in parsed) return parsed;
  const [before, after, ...rest] = parsed.positionals;
  if (!before || !after || rest.length > 0) return { error: 'needs exactly two snapshot files' };
  return { before, after };
}

/** A script's parsed arguments. --help prints the usage and exits 0; a bad call explains itself and exits 2. */
export function argsOrExit<T extends object>(name: string, usage: string, read: (argv: readonly string[]) => T | Refused): T {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(usage);
    process.exit(0);
  }
  const args = read(argv);
  if ('error' in args) {
    console.error(`${name}: ${args.error}\n${usage}`);
    process.exit(2);
  }
  return args as T;
}
