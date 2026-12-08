// Compares two cards snapshots, failing on regressions and new errors
// Usage: pnpm cards:compare <before.json> <after.json>
import { readFileSync } from 'node:fs';
import { compareSnapshots, formatComparison, type Snapshot } from './cards-diff.ts';

function load(path: string): Snapshot {
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    console.error(`cards-compare: cannot read ${path}: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(2);
  }
  if (typeof data !== 'object' || data === null || typeof (data as Snapshot).packages !== 'object') {
    console.error(`cards-compare: ${path} is not a cards snapshot (pnpm cards:snapshot writes one)`);
    process.exit(2);
  }
  return data as Snapshot;
}

const [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) {
  console.error('usage: cards-compare <before.json> <after.json>');
  process.exit(2);
}
const before = load(beforePath);
const after = load(afterPath);
console.log(`before ${before.commit} (${before.createdAt}), after ${after.commit} (${after.createdAt})`);
const comparison = compareSnapshots(before, after);
console.log(formatComparison(comparison));
process.exit(comparison.ok ? 0 : 1);
