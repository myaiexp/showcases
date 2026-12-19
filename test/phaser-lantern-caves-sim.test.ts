// Lantern Caves autopilot: plays whole caves on a bare-bones copy of the world's physics
import { describe, expect, it } from 'vitest';
import { newMemo, think } from '../packages/phaser/examples/lantern-caves/autopilot.ts';
import { CRYSTALS, generate } from '../packages/phaser/examples/lantern-caves/cave.ts';
import { LEDGE, ROCK, tileAt } from '../packages/phaser/examples/lantern-caves/reach.ts';
import {
  BUFFER_MS,
  COYOTE_MS,
  GRAVITY,
  JUMP_CUT,
  JUMP_V,
  LAMP_RATE,
  LAMP_STOCK,
  MAX_FALL,
  OIL_MAX,
  RUN,
  TILE,
  TILE_BIAS,
  drainRate,
} from '../packages/phaser/examples/lantern-caves/rules.ts';

/**
 * A bare-bones platformer physics (the world's constants; not Arcade, whose tile bias is TILE_BIAS, boxes against the grid) that plays the
 * autopilot through a cave: the guaranteed route and the jump rules had better hold up.
 */
function play(seed: number): { won: boolean; crystals: number; seconds: number } {
  const cave = generate(seed);
  const g = cave.grid;
  const dt = 1 / 60;
  const half = 6;
  const tall = 21;
  let x = (cave.start.x + 0.5) * TILE;
  let feet = (cave.start.y + 1) * TILE - 0.5;
  let vx = 0;
  let vy = 0;
  let grounded = false;
  let coyote = 0;
  let buffer = 0;
  let held = false;
  let rising = false;
  let oil = OIL_MAX;
  const got = cave.crystals.map(() => false);
  const stock = cave.lamps.map(() => LAMP_STOCK);
  const memo = newMemo();
  const rock = (cx: number, cy: number): boolean => tileAt(g, cx, cy) === ROCK;
  for (let t = 0; t < 60 * 240; t++) {
    const intent = think({ cave, x, feet, vy, grounded, oil, got, stock, open: got.every(Boolean), dt, memo });
    buffer = intent.jump && !held ? BUFFER_MS : buffer - dt * 1000;
    held = intent.jump;
    coyote = grounded ? COYOTE_MS : coyote - dt * 1000;
    if (buffer > 0 && coyote > 0) {
      vy = -JUMP_V;
      buffer = coyote = 0;
      rising = true;
    }
    if (rising && !intent.jump && vy < 0) {
      vy *= JUMP_CUT;
      rising = false;
    }
    if (vy >= 0) rising = false;
    const accel = (grounded ? 1900 : 1200) * dt;
    vx += Math.max(-accel, Math.min(accel, intent.dir * RUN - vx));
    vy = Math.min(MAX_FALL, vy + GRAVITY * dt);
    let nx = x + vx * dt;
    for (let cy = Math.floor((feet - tall) / TILE); cy <= Math.floor((feet - 0.01) / TILE); cy++) {
      if (vx > 0 && rock(Math.floor((nx + half) / TILE), cy)) [nx, vx] = [Math.floor((nx + half) / TILE) * TILE - half - 0.01, 0];
      if (vx < 0 && rock(Math.floor((nx - half) / TILE), cy)) [nx, vx] = [(Math.floor((nx - half) / TILE) + 1) * TILE + half + 0.01, 0];
    }
    x = nx;
    let nf = feet + vy * dt;
    grounded = false;
    for (const cx of [Math.floor((x - half) / TILE), Math.floor((x + half) / TILE)]) {
      if (vy > 0) {
        const cy = Math.floor(nf / TILE);
        const here = tileAt(g, cx, cy);
        if ((here === ROCK || here === LEDGE) && nf > cy * TILE && feet <= cy * TILE + 12) [nf, vy, grounded] = [cy * TILE, 0, true];
      } else if (vy < 0) {
        const cy = Math.floor((nf - tall) / TILE);
        if (rock(cx, cy)) [nf, vy] = [(cy + 1) * TILE + tall + 0.01, 0];
      }
    }
    feet = nf;
    oil -= drainRate(0) * dt;
    cave.crystals.forEach((c, i) => {
      if (Math.abs((c.x + 0.5) * TILE - x) < 15 && Math.abs((c.y + 0.5) * TILE - (feet - 14)) < 20) got[i] = true;
    });
    cave.lamps.forEach((l, i) => {
      if (stock[i]! > 0 && oil < OIL_MAX && Math.abs((l.x + 0.5) * TILE - x) < 22 && Math.abs((l.y + 0.5) * TILE - (feet - 14)) < 26) {
        const pour = Math.min(LAMP_RATE * dt, stock[i]!, OIL_MAX - oil);
        oil += pour;
        stock[i]! -= pour;
      }
    });
    const crystals = got.filter(Boolean).length;
    if (crystals === CRYSTALS && Math.abs((cave.lift.x + 0.5) * TILE - x) < 13 && Math.abs((cave.lift.y + 1) * TILE - feet) < 16) {
      return { won: true, crystals, seconds: t / 60 };
    }
    if (oil <= 0 || feet > (g.h - 1) * TILE + 6) return { won: false, crystals, seconds: t / 60 };
  }
  return { won: false, crystals: got.filter(Boolean).length, seconds: 240 };
}

describe('autopilot in a cave', () => {
  it('clears caves from several seeds: every crystal, then the lift, before the oil is gone', () => {
    for (const seed of [11, 4, 19, 33, 8, 5, 42, 77, 1966, 2632]) {
      expect(play(seed), `seed ${seed}`).toMatchObject({ won: true, crystals: CRYSTALS });
    }
  });
});

describe('physics assumptions', () => {
  it('keeps one fall step under Arcade\'s tile bias, so bodies cannot tunnel through ledges and floors', () => {
    expect(MAX_FALL / 60).toBeLessThan(TILE_BIAS);
  });
});
