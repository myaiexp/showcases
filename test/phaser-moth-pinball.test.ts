// Moth pinball rules: target bank, lanes, lock and multiball, ball save, multiplier cap
import { describe, expect, it } from 'vitest';
import { BALLS, BANK, LANTERN_MS, MULT_CAP, POINTS, SAVE_MS, createTable } from '../packages/phaser/examples/moth-pinball/table.ts';
import { BALL_R, BUMPERS, FLIPPERS, W } from '../packages/phaser/examples/moth-pinball/geometry.ts';

const bank = (t: ReturnType<typeof createTable>) => Array.from({ length: BANK }, (_, i) => t.hit(`target:${i}`)).flat();

describe('moth table rules', () => {
  it('a full drop-target bank lights the lantern and resets the bank', () => {
    const t = createTable();
    for (let i = 0; i < BANK - 1; i++) expect(t.hit(`target:${i}`)).toEqual([]);
    expect(t.state.down.filter(Boolean)).toHaveLength(BANK - 1);
    const ev = t.hit(`target:${BANK - 1}`);
    expect(ev.map((e) => e.type)).toEqual(['lantern']);
    expect(t.state.lanternMs).toBe(LANTERN_MS);
    expect(t.state.down.every((d) => !d)).toBe(true);
    expect(t.state.mult).toBe(2);
  });

  it('a target that is already down scores nothing', () => {
    const t = createTable();
    t.hit('target:1');
    const s = t.state.score;
    t.hit('target:1');
    expect(t.state.score).toBe(s);
  });

  it('the lantern burns down with the clock', () => {
    const t = createTable();
    bank(t);
    t.tick(LANTERN_MS - 1);
    expect(t.state.lanternMs).toBe(1);
    t.tick(5);
    expect(t.state.lanternMs).toBe(0);
  });

  it('three lit lanes raise the multiplier and reset', () => {
    const t = createTable();
    t.hit('lane:0');
    t.hit('lane:0');
    t.hit('lane:1');
    expect(t.state.mult).toBe(1);
    const ev = t.hit('lane:2');
    expect(ev.map((e) => e.type)).toEqual(['lanes']);
    expect(t.state.mult).toBe(2);
    expect(t.state.lanes.some(Boolean)).toBe(false);
  });

  it('the bonus multiplier scales points and caps', () => {
    const t = createTable();
    const before = t.state.score;
    t.hit('bumper:0');
    expect(t.state.score - before).toBe(POINTS.bumper);
    for (let i = 0; i < 10; i++) bank(t);
    expect(t.state.mult).toBe(MULT_CAP);
    const s = t.state.score;
    t.hit('spinner');
    expect(t.state.score - s).toBe(POINTS.spinner * MULT_CAP);
  });

  it('one lock holds the ball, two start multiball', () => {
    const t = createTable();
    t.launch();
    expect(t.hit('lock').map((e) => e.type)).toEqual(['lock']);
    expect(t.state.locked).toBe(1);
    expect(t.state.multiball).toBe(false);
    expect(t.hit('lock').map((e) => e.type)).toEqual(['lock', 'multiball']);
    expect(t.state.multiball).toBe(true);
    expect(t.state.locked).toBe(0);
    expect(t.state.inPlay).toBe(2);
    // The lock stays shut while the balls are loose.
    expect(t.hit('lock')).toEqual([]);
  });

  it('multiball ends when one ball is left, and losing one of two costs no ball', () => {
    const t = createTable();
    t.hit('lock');
    t.hit('lock');
    expect(t.drain().map((e) => e.type)).toEqual(['multiballEnd']);
    expect(t.state.multiball).toBe(false);
    expect(t.state.ballsLeft).toBe(BALLS);
  });

  it('a drain inside the save window returns the ball once', () => {
    const t = createTable();
    t.launch();
    t.tick(SAVE_MS - 100);
    expect(t.drain().map((e) => e.type)).toEqual(['ballSave']);
    expect(t.state.ballsLeft).toBe(BALLS);
    expect(t.state.inPlay).toBe(1);
    t.launch();
    expect(t.state.saveMs).toBe(0);
    expect(t.drain().map((e) => e.type)).toEqual(['ball']);
    expect(t.state.ballsLeft).toBe(BALLS - 1);
  });

  it('the save runs out and says so', () => {
    const t = createTable();
    t.launch();
    expect(t.tick(SAVE_MS).map((e) => e.type)).toEqual(['saveEnd']);
    expect(t.drain().map((e) => e.type)).toEqual(['ball']);
  });

  it('the save does not start until the plunger is released', () => {
    const t = createTable();
    t.tick(5000);
    expect(t.state.saveMs).toBe(0);
  });

  it('the last drain ends the game, and the multiplier resets with each ball', () => {
    const t = createTable();
    bank(t);
    expect(t.state.mult).toBe(2);
    t.launch();
    t.tick(SAVE_MS);
    t.drain();
    expect(t.state.mult).toBe(1);
    for (let b = 1; b < BALLS; b++) {
      t.launch();
      t.tick(SAVE_MS);
      const ev = t.drain();
      expect(ev.map((e) => e.type)).toEqual([b === BALLS - 1 ? 'over' : 'ball']);
    }
    expect(t.state.over).toBe(true);
    const s = t.state.score;
    t.hit('bumper:1');
    expect(t.state.score).toBe(s);
  });

  it('reset starts a new game', () => {
    const t = createTable();
    bank(t);
    t.reset();
    expect(t.state.score).toBe(0);
    expect(t.state.ballsLeft).toBe(BALLS);
  });
});

describe('moth table layout', () => {
  it('keeps the bumpers on the table and the flippers apart', () => {
    for (const b of BUMPERS) expect(b.x).toBeGreaterThan(30);
    for (const b of BUMPERS) expect(b.x).toBeLessThan(W - 60);
    const [l, r] = FLIPPERS;
    expect(r!.px - l!.px).toBeGreaterThan(BALL_R * 4);
  });
});
