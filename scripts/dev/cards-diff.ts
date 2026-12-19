// Cards snapshot format and the before/after comparison cards-compare.ts prints

/** One card as /dev/cards.html reports it (src/dev/cards.ts CardResult). */
export interface CardRecord {
  slug: string;
  status: string;
  mountMs: number;
  error?: string;
  errors?: string[];
  /** console.warn calls; snapshots from before warnings were recorded have none. */
  warnings?: string[];
}

export interface PackageRecord {
  /** False when the page never finished: the browser stalled, or the page itself failed. */
  done: boolean;
  results: CardRecord[];
  pageErrors: string[];
  pageWarnings?: string[];
  /** Why the package has no results (page never loaded, no such package). */
  failure?: string;
}

export interface Snapshot {
  createdAt: string;
  commit: string;
  query: { limit: number; offset: number; keep: number; settle: number; slugs?: string[] };
  /** True only once every package was recorded; a partial file stays false. */
  done: boolean;
  packages: Record<string, PackageRecord>;
}

export interface StatusChange {
  key: string;
  before: string;
  after: string;
  error?: string;
}

export interface Comparison {
  regressions: StatusChange[];
  fixed: StatusChange[];
  newErrors: { key: string; lines: string[] }[];
  /** New console.warn lines: reported, but they do not make the comparison fail. */
  newWarnings: { key: string; lines: string[] }[];
  /** Cards in before that after does not have. */
  missing: string[];
  added: { key: string; status: string }[];
  /** Which snapshots ('before', 'after') did not finish. */
  incomplete: string[];
  ok: boolean;
}

/** Higher is worse. Unknown statuses rank with THROW. WARN only appears in a `&warn=fail` sweep. */
const RANK: Record<string, number> = { OK: 0, WARN: 1, EMPTY: 2, 'CLEANUP-THROW': 3, THROW: 4 };
const rank = (status: string): number => RANK[status] ?? 4;

function cards(s: Snapshot): Map<string, CardRecord> {
  const map = new Map<string, CardRecord>();
  for (const [pkg, rec] of Object.entries(s.packages)) {
    for (const r of rec.results) map.set(`${pkg}/${r.slug}`, r);
  }
  return map;
}

/** Lines in `after` not in `before`, counting repeats: a second copy of an old line is new. */
function newLines(before: readonly string[], after: readonly string[]): string[] {
  const left = new Map<string, number>();
  for (const line of before) left.set(line, (left.get(line) ?? 0) + 1);
  return after.filter((line) => {
    const n = left.get(line) ?? 0;
    if (n > 0) left.set(line, n - 1);
    return n === 0;
  });
}

const byKey = (a: { key: string }, b: { key: string }): number => a.key.localeCompare(b.key);

export function compareSnapshots(before: Snapshot, after: Snapshot): Comparison {
  const was = cards(before);
  const now = cards(after);
  const regressions: StatusChange[] = [];
  const fixed: StatusChange[] = [];
  const newErrors: Comparison['newErrors'] = [];
  const newWarnings: Comparison['newWarnings'] = [];
  const added: Comparison['added'] = [];

  for (const [key, r] of now) {
    const old = was.get(key);
    if (!old) {
      added.push({ key, status: r.status });
      continue;
    }
    if (rank(r.status) > rank(old.status)) {
      regressions.push({ key, before: old.status, after: r.status, ...(r.error ? { error: r.error } : {}) });
    } else if (rank(r.status) < rank(old.status)) {
      fixed.push({ key, before: old.status, after: r.status });
    }
    const lines = newLines(old.errors ?? [], r.errors ?? []);
    if (lines.length > 0) newErrors.push({ key, lines });
    const warned = newLines(old.warnings ?? [], r.warnings ?? []);
    if (warned.length > 0) newWarnings.push({ key, lines: warned });
  }
  for (const [pkg, rec] of Object.entries(after.packages)) {
    const old = before.packages[pkg];
    if (!old) continue;
    const lines = newLines(old.pageErrors, rec.pageErrors);
    if (lines.length > 0) newErrors.push({ key: `${pkg} (page)`, lines });
    const warned = newLines(old.pageWarnings ?? [], rec.pageWarnings ?? []);
    if (warned.length > 0) newWarnings.push({ key: `${pkg} (page)`, lines: warned });
  }

  const missing = [...was.keys()].filter((k) => !now.has(k)).sort();
  const incomplete = [before.done ? null : 'before', after.done ? null : 'after'].filter((x) => x !== null);
  return {
    regressions: regressions.sort(byKey),
    fixed: fixed.sort(byKey),
    newErrors: newErrors.sort(byKey),
    newWarnings: newWarnings.sort(byKey),
    missing,
    added: added.sort(byKey),
    incomplete,
    ok: regressions.length === 0 && newErrors.length === 0 && missing.length === 0 && incomplete.length === 0,
  };
}

const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

export function formatComparison(c: Comparison): string {
  const out: string[] = [];
  const section = (title: string, lines: string[]): void => {
    if (lines.length > 0) out.push(`${title}:`, ...lines.map((l) => `  ${l}`));
  };
  section('Unfinished snapshot', c.incomplete);
  section(
    'Regressions',
    c.regressions.map((r) => `${r.key}: ${r.before} -> ${r.after}${r.error ? ` (${r.error})` : ''}`),
  );
  section(
    'New error lines',
    c.newErrors.flatMap((e) => [`${e.key}:`, ...e.lines.map((l) => `  ${l}`)]),
  );
  section(
    'New warning lines',
    c.newWarnings.flatMap((e) => [`${e.key}:`, ...e.lines.map((l) => `  ${l}`)]),
  );
  section('Missing from after', c.missing);
  section('Fixed', c.fixed.map((r) => `${r.key}: ${r.before} -> ${r.after}`));
  section('New in after', c.added.map((a) => `${a.key}: ${a.status}`));
  out.push(
    `${plural(c.regressions.length, 'regression')}, ${plural(c.newErrors.length, 'card')} with new errors, ` +
      `${plural(c.newWarnings.length, 'card')} with new warnings, ${c.missing.length} missing, ${c.fixed.length} fixed${c.ok ? ': OK' : ''}`,
  );
  return out.join('\n');
}
