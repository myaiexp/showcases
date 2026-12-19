// The smart home panel's pure logic: thermostat steps, slider maths, the lock ring, scene targets
import { describe, expect, it } from 'vitest';
import { ROOMS, SCENES, sceneTargets } from '../packages/motion/examples/smart-home/data.ts';
import {
  HOLD_BEFORE_REPEAT,
  LOCK_HOLD,
  REPEAT_EVERY,
  TEMP_MAX,
  TEMP_MIN,
  allLocked,
  arcProgress,
  levelFromOffset,
  levelFromY,
  nextTemp,
  pct,
  ringFill,
  stepSize,
  summary,
  thermoMode,
  yFromLevel,
} from '../packages/motion/examples/smart-home/model.ts';

describe('thermostat stepping', () => {
  it('steps half a degree on a press and its first repeats, then speeds up', () => {
    expect([0, 1, 3].map(stepSize)).toEqual([0.5, 0.5, 0.5]);
    expect([4, 9].map(stepSize)).toEqual([1, 1]);
    expect([10, 40].map(stepSize)).toEqual([2, 2]);
  });
  it('a held button covers the range faster than the same number of taps', () => {
    let held = 20;
    for (let n = 1; n <= 12; n++) held = nextTemp(held, 1, n);
    expect(held).toBe(TEMP_MAX);
    let taps = 20;
    for (let n = 0; n < 12; n++) taps = nextTemp(taps, 1, 0);
    expect(taps).toBe(26);
  });
  it('snaps to half degrees and stays in range', () => {
    expect(nextTemp(21.2, 1, 0)).toBe(21.5);
    expect(nextTemp(TEMP_MAX, 1, 20)).toBe(TEMP_MAX);
    expect(nextTemp(TEMP_MIN, -1, 20)).toBe(TEMP_MIN);
  });
  it('holds before it repeats, and repeats faster than it holds', () => {
    expect(REPEAT_EVERY).toBeLessThan(HOLD_BEFORE_REPEAT);
  });
  it('draws the arc from the setpoint', () => {
    expect(arcProgress(TEMP_MIN)).toBe(0);
    expect(arcProgress(TEMP_MAX)).toBe(1);
    expect(arcProgress((TEMP_MIN + TEMP_MAX) / 2)).toBeCloseTo(0.5);
    expect(arcProgress(99)).toBe(1);
  });
  it('names heating, cooling or holding against the room temperature', () => {
    expect(thermoMode(23, 20)).toBe('heating');
    expect(thermoMode(18, 20)).toBe('cooling');
    expect(thermoMode(20.2, 20)).toBe('holding');
  });
});

describe('slider maths', () => {
  it('maps a handle position to a level and back', () => {
    expect(levelFromY(0, 200)).toBe(1);
    expect(levelFromY(200, 200)).toBe(0);
    expect(levelFromY(50, 200)).toBeCloseTo(0.75);
    for (const l of [0, 0.2, 0.5, 1]) expect(levelFromY(yFromLevel(l, 160), 160)).toBeCloseTo(l);
  });
  it('clamps an elastic overshoot and survives an empty track', () => {
    expect(levelFromY(-30, 200)).toBe(1);
    expect(levelFromY(260, 200)).toBe(0);
    expect(levelFromY(10, 0)).toBe(0);
    expect(yFromLevel(0.5, 0)).toBe(0);
  });
  it('turns a drag offset into a level: up is brighter', () => {
    expect(levelFromOffset(0.5, -100, 200)).toBeCloseTo(1);
    expect(levelFromOffset(0.5, 50, 200)).toBeCloseTo(0.25);
    expect(levelFromOffset(0.2, 400, 200)).toBe(0);
  });
  it('formats percentages', () => {
    expect(pct(0.456)).toBe('46%');
    expect(pct(2)).toBe('100%');
  });
});

describe('the lock ring', () => {
  it('fills while locking and drains while unlocking', () => {
    expect(ringFill(0.25, false)).toBe(0.25);
    expect(ringFill(0.25, true)).toBe(0.75);
    expect(ringFill(2, false)).toBe(1);
  });
  it('needs a 1.2 s hold', () => {
    expect(LOCK_HOLD).toBe(1.2);
  });
  it('all locked only when every door is', () => {
    expect(allLocked([true, true])).toBe(true);
    expect(allLocked([true, false])).toBe(false);
    expect(allLocked([])).toBe(false);
  });
});

describe('scenes', () => {
  it('give every room a full target inside the device ranges', () => {
    for (const s of SCENES) {
      for (const r of ROOMS) {
        const t = sceneTargets(s.id, r.id);
        expect(t.light).toBeGreaterThanOrEqual(0);
        expect(t.light).toBeLessThanOrEqual(1);
        expect(t.open).toBeGreaterThanOrEqual(0);
        expect(t.open).toBeLessThanOrEqual(1);
        expect(t.temp).toBeGreaterThanOrEqual(TEMP_MIN);
        expect(t.temp).toBeLessThanOrEqual(TEMP_MAX);
      }
    }
  });
  it('Night locks every door and darkens every room; Morning opens them', () => {
    const night = ROOMS.map((r) => sceneTargets('night', r.id));
    expect(night.every((t) => t.locked && t.light <= 0.1 && t.open === 0)).toBe(true);
    const morning = ROOMS.map((r) => sceneTargets('morning', r.id));
    expect(morning.every((t) => !t.locked && t.open >= 0.9)).toBe(true);
  });
  it('return copies, so a caller cannot change a scene', () => {
    const t = sceneTargets('movie', 'living');
    t.light = 1;
    expect(sceneTargets('movie', 'living').light).toBe(0.08);
  });
  it('summarise a room in one line', () => {
    expect(summary({ light: 0.7, temp: 21.5, open: 1, locked: false })).toBe('Lights 70% · 21.5°');
    expect(summary({ light: 0, temp: 18, open: 0, locked: true })).toBe('Lights off · 18.0°');
  });
});
