// Comparing two cards snapshots: regressions, new error lines, fixes, missing cards
import { describe, expect, it } from 'vitest';
import { compareSnapshots, formatComparison, type Snapshot } from './cards-diff.ts';

const snap = (packages: Snapshot['packages'], done = true): Snapshot => ({
  createdAt: '2026-12-08T00:00:00Z',
  commit: 'abc1234',
  query: { limit: 16, offset: 0, keep: 4, settle: 600 },
  done,
  packages,
});

const card = (slug: string, status: string, extra: object = {}) => ({ slug, status, mountMs: 10, ...extra });

describe('compareSnapshots', () => {
  it('flags a card that got worse and one with new error lines, by key not by order', () => {
    const before = snap({
      g6: { done: true, results: [card('a', 'OK'), card('b', 'OK'), card('c', 'OK', { errors: ['old'] })], pageErrors: [] },
    });
    const after = snap({
      g6: {
        done: true,
        results: [card('c', 'OK', { errors: ['old', 'new one'] }), card('b', 'OK'), card('a', 'THROW', { error: 'boom' })],
        pageErrors: [],
      },
    });
    const diff = compareSnapshots(before, after);
    expect(diff.regressions).toEqual([{ key: 'g6/a', before: 'OK', after: 'THROW', error: 'boom' }]);
    expect(diff.newErrors).toEqual([{ key: 'g6/c', lines: ['new one'] }]);
    expect(diff.fixed).toEqual([]);
    expect(diff.ok).toBe(false);
  });

  it('reports fixes, missing and added cards, and new page errors', () => {
    const before = snap({
      g6: { done: true, results: [card('a', 'THROW'), card('gone', 'OK')], pageErrors: ['same'] },
    });
    const after = snap({
      g6: { done: true, results: [card('a', 'OK'), card('fresh', 'EMPTY')], pageErrors: ['same', 'late timer'] },
    });
    const diff = compareSnapshots(before, after);
    expect(diff.fixed).toEqual([{ key: 'g6/a', before: 'THROW', after: 'OK' }]);
    expect(diff.missing).toEqual(['g6/gone']);
    expect(diff.added).toEqual([{ key: 'g6/fresh', status: 'EMPTY' }]);
    expect(diff.newErrors).toEqual([{ key: 'g6 (page)', lines: ['late timer'] }]);
    expect(diff.ok).toBe(false);
  });

  it('ranks CLEANUP-THROW worse than OK but EMPTY to THROW as a regression too', () => {
    const before = snap({ p: { done: true, results: [card('a', 'OK'), card('b', 'EMPTY')], pageErrors: [] } });
    const after = snap({ p: { done: true, results: [card('a', 'CLEANUP-THROW'), card('b', 'THROW')], pageErrors: [] } });
    expect(compareSnapshots(before, after).regressions.map((r) => r.key)).toEqual(['p/a', 'p/b']);
  });

  it('is not ok when either snapshot is unfinished, and ok when nothing changed', () => {
    const same = { p: { done: true, results: [card('a', 'OK')], pageErrors: [] } };
    expect(compareSnapshots(snap(same), snap(same)).ok).toBe(true);
    const partial = compareSnapshots(snap(same), snap(same, false));
    expect(partial.ok).toBe(false);
    expect(partial.incomplete).toEqual(['after']);
  });

  it('lists new warnings without failing the comparison, and ranks WARN between OK and EMPTY', () => {
    const before = snap({ p: { done: true, results: [card('a', 'OK', { warnings: ['old'] }), card('b', 'WARN')], pageErrors: [] } });
    const after = snap({
      p: {
        done: true,
        results: [card('a', 'OK', { warnings: ['old', 'deprecated'] }), card('b', 'EMPTY')],
        pageErrors: [],
        pageWarnings: ['page warn'],
      },
    });
    const diff = compareSnapshots(before, after);
    expect(diff.newWarnings).toEqual([
      { key: 'p (page)', lines: ['page warn'] },
      { key: 'p/a', lines: ['deprecated'] },
    ]);
    expect(diff.regressions).toEqual([{ key: 'p/b', before: 'WARN', after: 'EMPTY' }]);
    const quiet = snap({ p: { done: true, results: [card('a', 'OK')], pageErrors: [] } });
    const warned = snap({ p: { done: true, results: [card('a', 'OK', { warnings: ['w'] })], pageErrors: [] } });
    expect(compareSnapshots(quiet, warned).ok).toBe(true);
    expect(compareSnapshots(quiet, snap({ p: { done: true, results: [card('a', 'WARN')], pageErrors: [] } })).ok).toBe(false);
    expect(formatComparison(compareSnapshots(quiet, warned))).toContain('1 card with new warnings');
  });

  it('formats a readable report', () => {
    const before = snap({ p: { done: true, results: [card('a', 'OK')], pageErrors: [] } });
    const after = snap({ p: { done: true, results: [card('a', 'THROW', { error: 'boom' })], pageErrors: [] } });
    const text = formatComparison(compareSnapshots(before, after));
    expect(text).toContain('p/a: OK -> THROW (boom)');
    expect(text).toContain('1 regression');
  });
});
