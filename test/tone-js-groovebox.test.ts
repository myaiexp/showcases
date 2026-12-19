// Groovebox logic: step toggling, bass degrees inside the scale, queued switches on step 0, layout
import { describe, expect, it } from 'vitest';
import { PATTERNS } from '../packages/tone-js/examples/groovebox/data.ts';
import {
  advance,
  BASS_ROOT,
  bassMidi,
  createSong,
  dragDegree,
  hitsAt,
  jumpSlot,
  layoutFor,
  MAX_DEGREE,
  parsePattern,
  queueSlot,
  setDegree,
  STEPS,
  toggleStep,
} from '../packages/tone-js/examples/groovebox/pattern.ts';

const MINOR = new Set([0, 2, 3, 5, 7, 8, 10]);

describe('step grid', () => {
  it('toggles a step on and off and leaves the others alone', () => {
    const p = parsePattern(PATTERNS[0]!);
    const before = p.rows.map((r) => [...r]);
    const was = p.rows[0]![1]!;
    expect(toggleStep(p, 0, 1)).toBe(!was);
    expect(toggleStep(p, 0, 1)).toBe(was);
    expect(p.rows).toEqual(before);
  });

  it('parses every pattern to 16 steps with a bass degree each', () => {
    for (const def of PATTERNS) {
      const p = parsePattern(def);
      expect(p.rows).toHaveLength(6);
      for (const r of p.rows) expect(r).toHaveLength(STEPS);
      expect(p.degrees).toHaveLength(STEPS);
      expect(hitsAt(p, 0)).toContain(0);
    }
  });
});

describe('bass degrees', () => {
  it('maps every degree to a note of E natural minor', () => {
    for (let d = 0; d <= MAX_DEGREE; d++) expect(MINOR.has((bassMidi(d) - BASS_ROOT) % 12)).toBe(true);
    expect(bassMidi(0)).toBe(BASS_ROOT);
    expect(bassMidi(7)).toBe(BASS_ROOT + 12);
  });

  it('rises with the degree and clamps out-of-range input', () => {
    for (let d = 1; d <= MAX_DEGREE; d++) expect(bassMidi(d)).toBeGreaterThan(bassMidi(d - 1));
    expect(bassMidi(-5)).toBe(bassMidi(0));
    expect(bassMidi(99)).toBe(bassMidi(MAX_DEGREE));
    const p = parsePattern(PATTERNS[0]!);
    expect(setDegree(p, 3, 40)).toBe(MAX_DEGREE);
    expect(dragDegree(2, 18)).toBe(4);
    expect(dragDegree(2, -90)).toBe(0);
  });
});

describe('pattern slots', () => {
  it('applies a queued switch on step 0 only', () => {
    const song = createSong();
    queueSlot(song, 2);
    for (let s = 1; s < STEPS; s++) {
      expect(advance(song, s)).toBe(song.patterns[0]);
      expect(song.slot).toBe(0);
    }
    expect(advance(song, 0)).toBe(song.patterns[2]);
    expect(song.slot).toBe(2);
    expect(song.queued).toBeNull();
  });

  it('cancels a queue by asking for the playing slot, and jumps at once when stopped', () => {
    const song = createSong();
    queueSlot(song, 1);
    queueSlot(song, 0);
    expect(song.queued).toBeNull();
    jumpSlot(song, 3);
    expect(song.slot).toBe(3);
  });
});

describe('layout', () => {
  it('goes narrow under 600px', () => {
    expect(layoutFor(360)).toBe('narrow');
    expect(layoutFor(599)).toBe('narrow');
    expect(layoutFor(600)).toBe('wide');
    expect(layoutFor(1200)).toBe('wide');
  });
});
