// Music Box: the spring motor model, the pin layout and its mapping onto a Part's times
import { describe, expect, it } from 'vitest';
import { TUNE } from '../packages/tone-js/examples/music-box/data.ts';
import { cellAt, layoutFor, pinAngle, PLUCK_A } from '../packages/tone-js/examples/music-box/layout.ts';
import { beatsAt, bpmOf, CAP, FLOOR, Motor, PER_TURN, simulate, TOP } from '../packages/tone-js/examples/music-box/motor.ts';
import { cardCrank, CARD_SECONDS, cardTrack } from '../packages/tone-js/examples/music-box/perform.ts';
import { Pins, stepOfTime, stepTime, STEPS, TINES } from '../packages/tone-js/examples/music-box/pins.ts';

describe('motor', () => {
  it('stores energy per turn and holds no more than a full spring', () => {
    const m = new Motor();
    expect(m.wind(1)).toBe(PER_TURN);
    expect(m.wind(100)).toBe(CAP - PER_TURN);
    expect(m.energy).toBe(CAP);
    expect(m.wind(-1)).toBe(0);
  });

  it('maps energy to tempo between the floor and the top, and 0 when spent', () => {
    expect(bpmOf(0)).toBe(0);
    expect(bpmOf(CAP)).toBe(TOP);
    expect(bpmOf(0.001)).toBeGreaterThanOrEqual(FLOOR);
    let prev = 0;
    for (let e = 0.5; e <= CAP; e += 0.5) {
      expect(bpmOf(e)).toBeGreaterThan(prev);
      prev = bpmOf(e);
    }
  });

  it('spends energy as it plays, slowing until it stops', () => {
    const m = new Motor();
    m.wind(2);
    const tempos: number[] = [];
    for (let i = 0; i < 4000 && m.running; i++) {
      tempos.push(m.bpm);
      m.step(0.05);
    }
    expect(m.running).toBe(false);
    expect(m.bpm).toBe(0);
    expect(tempos[0]!).toBeGreaterThan(tempos.at(-1)!);
    expect(Math.min(...tempos)).toBeGreaterThanOrEqual(FLOOR);
  });

  it('integrates beats and finds the stop time of a card run', () => {
    const track = cardTrack();
    expect(track.startAt).toBeGreaterThan(0);
    expect(track.stopAt).not.toBeNull();
    expect(track.stopAt!).toBeLessThan(CARD_SECONDS);
    expect(track.bpm[Math.floor(track.stopAt! * track.hz)]).toBe(0);
    // beats played equal the energy stored, divided by what each beat costs
    const total = beatsAt(track, CARD_SECONDS);
    expect(total).toBeCloseTo((cardCrank(CARD_SECONDS) * PER_TURN) / 0.9, 1);
    let prev = -1;
    for (let t = 0; t <= CARD_SECONDS; t += 0.1) {
      const b = beatsAt(track, t);
      expect(b).toBeGreaterThanOrEqual(prev);
      prev = b;
    }
    expect(beatsAt(track, CARD_SECONDS)).toBe(beatsAt(track, track.stopAt! + 0.5));
  });

  it('stays stopped when nothing is wound', () => {
    const t = simulate(() => 0, 2);
    expect(t.startAt).toBeNull();
    expect(beatsAt(t, 2)).toBe(0);
  });
});

describe('pins', () => {
  it('names a step by bars:quarters:sixteenths and back', () => {
    expect(stepTime(0)).toBe('0:0:0');
    expect(stepTime(5)).toBe('0:1:1');
    expect(stepTime(16)).toBe('1:0:0');
    expect(stepTime(31)).toBe('1:3:3');
    for (let s = 0; s < STEPS; s++) expect(stepOfTime(stepTime(s))).toBe(s);
  });

  it('loads the tune, toggles pins and lists them in step order', () => {
    const pins = new Pins();
    pins.load(TUNE);
    expect(pins.list()).toHaveLength(TUNE.length);
    expect(pins.has(0, 0)).toBe(true);
    expect(pins.toggle(0, 0)).toBe(false);
    expect(pins.has(0, 0)).toBe(false);
    expect(pins.toggle(1, 14)).toBe(true);
    const steps = pins.list().map(([s]) => s);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
  });

  it('keeps the tune on the 15 tines, 32 steps, with no pin pinned twice', () => {
    const keys = new Set(TUNE.map(([s, t]) => s * TINES + t));
    expect(keys.size).toBe(TUNE.length);
    for (const [s, t] of TUNE) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThan(STEPS);
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThan(TINES);
    }
  });
});

describe('layout', () => {
  it('puts a pin on the plucking line exactly when the drum reaches its step', () => {
    expect(pinAngle(7, 7)).toBeCloseTo(PLUCK_A);
    expect(pinAngle(8, 7)).toBeLessThan(PLUCK_A);
    expect(pinAngle(7, 7 + STEPS)).toBeCloseTo(PLUCK_A);
  });

  it('maps a point on the sheet to a step and tine, the top row being the highest tine', () => {
    const L = layoutFor(1000, 600);
    const { grid } = L;
    expect(cellAt(L, grid.x + 1, grid.y + 1, 0)).toEqual({ step: 0, tine: TINES - 1 });
    expect(cellAt(L, grid.x + grid.w - 1, grid.y + grid.h - 1, 0)).toEqual({ step: STEPS - 1, tine: 0 });
    expect(cellAt(L, grid.x - 5, grid.y + 5, 0)).toBeNull();
    const narrow = layoutFor(360, 520);
    expect(narrow.paged).toBe(true);
    expect(cellAt(narrow, narrow.grid.x + 1, narrow.grid.y + 1, 1)?.step).toBe(16);
  });
});
