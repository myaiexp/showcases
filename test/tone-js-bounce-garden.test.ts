// Bounce Garden: deterministic physics, frame-stepping equals one run, longer ledge is lower, note budget
import { describe, expect, it } from 'vitest';
import { DEFAULT_BPM, GARDEN, SCALES, dropPlan } from '../packages/tone-js/examples/bounce-garden/data.ts';
import { noteForLength, foldHz, midiToHz } from '../packages/tone-js/examples/bounce-garden/scale.ts';
import { BALL_R, MAX_LEDGES, Sim, type Impact } from '../packages/tone-js/examples/bounce-garden/sim.ts';
import { Throttle } from '../packages/tone-js/examples/bounce-garden/throttle.ts';

const garden = (): Sim => {
  const s = new Sim();
  s.setLedges(GARDEN);
  for (const d of dropPlan(DEFAULT_BPM, 8)) s.queueDrop(d.t, d.dropper);
  return s;
};
const snap = (xs: Impact[]): Impact[] => xs.map((x) => ({ ...x }));

describe('sim', () => {
  it('gives identical impacts for identical inputs', () => {
    expect(snap(garden().advanceTo(8))).toEqual(snap(garden().advanceTo(8)));
  });

  it('plays the garden: every ledge-hitting cascade makes plenty of impacts', () => {
    const hits = garden().advanceTo(8);
    expect(hits.length).toBeGreaterThan(12);
    expect(new Set(hits.map((h) => h.ledge)).size).toBeGreaterThanOrEqual(5);
  });

  it('stepping frame by frame to t equals one pre-simulation to t', () => {
    const whole = snap(garden().advanceTo(8));
    const s = garden();
    const parts: Impact[] = [];
    for (let t = 0; t < 8; t += 1 / 60) parts.push(...snap(s.advanceTo(t + 1 / 60)));
    s.advanceTo(8);
    expect(parts.filter((p) => p.t <= 8 - 1e-9)).toEqual(whole.filter((p) => p.t <= parts.at(-1)!.t));
    expect(parts.length).toBe(whole.length);
  });

  it('keeps at most 12 ledges, dropping the oldest, and refuses tiny ones', () => {
    const s = new Sim();
    const first = s.addLedge(0.1, 0.5, 0.3, 0.5)!;
    for (let i = 0; i < 14; i++) s.addLedge(0.1, 0.1 + i * 0.05, 0.3, 0.1 + i * 0.05);
    expect(s.ledges.length).toBe(MAX_LEDGES);
    expect(s.ledges.some((l) => l.id === first.id)).toBe(false);
    expect(s.addLedge(0.5, 0.5, 0.51, 0.5)).toBeNull();
  });

  it('bounces a ball off a flat ledge with an impact whose speed is the fall speed', () => {
    const s = new Sim();
    s.addLedge(0.1, 0.5, 0.3, 0.5);
    s.queueDrop(0, 0);
    const hits = s.advanceTo(2);
    expect(hits[0]!.speed).toBeGreaterThan(0.5);
    expect(hits[0]!.y).toBeLessThan(0.5);
  });
});

describe('aspect', () => {
  const wide = (): Sim => {
    const s = new Sim();
    s.setAspect(9 / 16);
    s.setLedges(GARDEN);
    for (const d of dropPlan(DEFAULT_BPM, 8)) s.queueDrop(d.t, d.dropper);
    return s;
  };

  it('is deterministic and plays at 16:9 and on a phone', () => {
    expect(snap(wide().advanceTo(8))).toEqual(snap(wide().advanceTo(8)));
    expect(wide().advanceTo(8).length).toBeGreaterThan(12);
    const tall = new Sim();
    tall.setAspect(2);
    tall.setLedges(GARDEN);
    for (const d of dropPlan(DEFAULT_BPM, 8)) tall.queueDrop(d.t, d.dropper);
    expect(tall.advanceTo(8).length).toBeGreaterThan(8);
  });

  it('maps the preset into world units and re-maps ledges when the aspect changes', () => {
    const s = new Sim();
    s.setAspect(0.5);
    s.setLedges([[0.1, 0.4, 0.3, 0.4]]);
    expect(s.ledges[0]!.y1).toBeCloseTo(0.2);
    s.setAspect(1);
    expect(s.ledges[0]!.y1).toBeCloseTo(0.4);
    expect(s.ledges[0]!.len).toBeCloseTo(0.2);
  });

  it('a ball on a flat ledge is a true circle: it rests R above it at any aspect', () => {
    const s = new Sim();
    s.setAspect(0.5);
    s.addLedge(0.1, 0.4, 0.5, 0.4);
    s.queueDrop(0, 0);
    expect(s.advanceTo(1)[0]!.y).toBeCloseTo(0.4 - BALL_R, 2);
  });
});

describe('scale', () => {
  it('a longer ledge gives a lower or equal pitch on every scale', () => {
    for (let sc = 0; sc < SCALES.length; sc++) {
      let prev = Infinity;
      for (let len = 0.05; len <= 0.6; len += 0.01) {
        const n = noteForLength(len, sc);
        expect(n).toBeLessThanOrEqual(prev);
        prev = n;
      }
    }
  });

  it('folds into a range and keeps the pitch class', () => {
    const hz = foldHz(midiToHz(81), 82, 165);
    expect(hz).toBeGreaterThan(82);
    expect(hz).toBeLessThanOrEqual(165);
    expect(Math.round(12 * Math.log2(midiToHz(81) / hz)) % 12).toBe(0);
  });
});

describe('throttle', () => {
  it('lets one voice sound only once per gap and never exceeds the window budget', () => {
    const th = new Throttle(3, 6);
    let played = 0;
    for (let i = 0; i < 400; i++) if (th.take(i % 3, i * 0.005, 0.5) >= 0) played++;
    // 2 seconds of hammering: far fewer notes than the 400 attempts.
    expect(played).toBeLessThanOrEqual(2 / 0.25 * 7 + 7);
    expect(played).toBeGreaterThan(20);
  });

  it('drops a quiet note when the window is full but admits a clearly louder one', () => {
    const th = new Throttle(1, 6, 0.01, 1, 3);
    for (let i = 0; i < 3; i++) expect(th.take(0, i * 0.02, 0.6)).toBeGreaterThanOrEqual(0);
    expect(th.take(0, 0.1, 0.5)).toBe(-1);
    expect(th.take(0, 0.12, 0.95)).toBeGreaterThanOrEqual(0);
  });
});
