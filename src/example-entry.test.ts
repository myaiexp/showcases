// Showcase and reference metadata normalised into one gallery entry
import { describe, expect, it } from 'vitest';
import { toEntry } from './example-entry.ts';
import { SHOWCASES } from './types.ts';

const base = { title: 'T', summary: 'S', tags: ['animate'], docs: ['a.md'], added: '2026-12-18' as const };

describe('toEntry', () => {
  it('gives a showcase the reserved section and pure provenance', () => {
    const e = toEntry('animejs', 'city', base, 'showcase');
    expect(e).toMatchObject({ pkg: 'animejs', slug: 'city', kind: 'showcase', section: SHOWCASES, provenance: 'pure' });
  });

  it('keeps a reference example as written', () => {
    const e = toEntry('animejs', 'timer', { ...base, section: 'Timer', provenance: 'legacy' }, 'reference');
    expect(e).toMatchObject({ kind: 'reference', section: 'Timer', provenance: 'legacy' });
  });
});
