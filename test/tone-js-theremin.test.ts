// Theremin logic: the pitch range, scale snapping and the scripted card fingers
import { describe, expect, it } from 'vitest';
import { CARD_SECONDS, FINGERS, finger } from '../packages/tone-js/examples/theremin/gesture.ts';
import { LO_HZ, SCALES, SPAN, cutoffAt, guides, pitchAt, semisToHz, snapSemis } from '../packages/tone-js/examples/theremin/pitch.ts';

describe('theremin pitch', () => {
  it('maps the field ends to the range ends, three octaves apart', () => {
    expect(pitchAt(0, 'off').hz).toBeCloseTo(LO_HZ);
    expect(pitchAt(1, 'off').hz).toBeCloseTo(LO_HZ * 8);
    expect(pitchAt(-3, 'off').hz).toBeCloseTo(LO_HZ);
    expect(pitchAt(7, 'off').hz).toBeCloseTo(LO_HZ * 8);
  });

  it('rises with x', () => {
    let last = 0;
    for (let i = 0; i <= 20; i++) {
      const hz = pitchAt(i / 20, 'off').hz;
      expect(hz).toBeGreaterThan(last);
      last = hz;
    }
  });

  it('snaps to scale frequencies', () => {
    for (const snap of ['pentatonic', 'minor'] as const) {
      const allowed = SCALES[snap];
      for (let i = 0; i <= 200; i++) {
        const { semis, hz } = pitchAt(i / 200, snap);
        expect(allowed).toContain(semis % 12);
        expect(hz).toBeCloseTo(semisToHz(semis));
        expect(semis).toBeGreaterThanOrEqual(0);
        expect(semis).toBeLessThanOrEqual(SPAN);
      }
    }
  });

  it('snaps to the nearest degree', () => {
    expect(snapSemis(0.4, 'pentatonic')).toBe(0);
    expect(snapSemis(1.8, 'pentatonic')).toBe(3);
    expect(snapSemis(11.7, 'pentatonic')).toBe(12);
    expect(snapSemis(36, 'minor')).toBe(36);
  });

  it('keeps the cutoff under 7 kHz', () => {
    expect(cutoffAt(1)).toBeLessThan(7000);
    expect(cutoffAt(0)).toBeLessThan(cutoffAt(1));
  });

  it('offers guides on scale degrees only', () => {
    for (const g of guides('minor')) expect(SCALES.minor).toContain(g.semis % 12);
    expect(guides('off').every((g) => g.x >= 0 && g.x <= 1)).toBe(true);
  });
});

describe('theremin scripted fingers', () => {
  it('stay inside the field and press for a while', () => {
    for (let i = 0; i < FINGERS; i++) {
      let down = 0;
      for (let t = 0; t <= CARD_SECONDS; t += 0.05) {
        const f = finger(i, t);
        expect(f.x).toBeGreaterThanOrEqual(0);
        expect(f.x).toBeLessThanOrEqual(1);
        expect(f.y).toBeGreaterThanOrEqual(0);
        expect(f.y).toBeLessThanOrEqual(1);
        if (f.down) down++;
      }
      expect(down).toBeGreaterThan(40);
    }
  });

  it('lift before the loop ends', () => {
    for (let i = 0; i < FINGERS; i++) expect(finger(i, CARD_SECONDS - 0.01).down).toBe(false);
  });
});
