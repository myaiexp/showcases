// Rooftop Golf model: holes are well formed, waypoints chain, power clamps, the card sums
import { describe, expect, it } from 'vitest';
import { HOLES, PARS } from '../packages/phaser/examples/rooftop-golf/holes.ts';
import { isBlocked, lineClear, mergeRects, parseHole } from '../packages/phaser/examples/rooftop-golf/layout.ts';
import {
  card,
  fromScore,
  MAX_SPEED,
  overLabel,
  scoreWord,
  shotVelocity,
  speedAfter,
  speedForDistance,
  toScore,
} from '../packages/phaser/examples/rooftop-golf/shot.ts';

describe('rooftop golf holes', () => {
  it('has nine holes with distinct names', () => {
    expect(HOLES).toHaveLength(9);
    expect(new Set(HOLES.map((h) => h.name)).size).toBe(9);
  });

  it.each(HOLES.map((h) => [h.name, h] as const))('%s has one tee, one cup and a rectangular map', (_n, h) => {
    const text = h.map.join('');
    expect([...text].filter((c) => c === 'T')).toHaveLength(1);
    expect([...text].filter((c) => c === 'O')).toHaveLength(1);
    expect(new Set(h.map.map((s) => s.length)).size).toBe(1);
    expect(h.map[0]!.length).toBeLessThanOrEqual(16);
    expect(h.map.length).toBeLessThanOrEqual(10);
    expect(h.par).toBeGreaterThanOrEqual(2);
    const chimneys = [...text].filter((c) => c === 'a' || c === 'b').length;
    expect(chimneys === 0 || chimneys === 2).toBe(true);
    const l = parseHole(h);
    // The map is walled in: no turf touches the edge of the map or a void.
    for (let r = 0; r < l.rows; r++) {
      for (let c = 0; c < l.cols; c++) {
        if (l.at(c, r) === '#' || l.at(c, r) === ' ') continue;
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          expect(l.at(c + dc, r + dr), `${c},${r} open to the void`).not.toBe(' ');
        }
      }
    }
  });

  it.each(HOLES.map((h) => [h.name, h] as const))('%s has a waypoint chain from tee to cup on turf', (_n, h) => {
    const l = parseHole(h);
    expect(h.waypoints.length).toBeGreaterThan(0);
    for (const [c, r] of h.waypoints) expect(isBlocked(l.at(c, r)), `waypoint ${c},${r}`).toBe(false);
    const last = h.waypoints[h.waypoints.length - 1]!;
    expect({ c: last[0], r: last[1] }).toEqual(l.cup);
    // Every leg rolls clear. A waypoint on a chimney carries the ball to its twin for the next leg.
    let at = { x: l.tee.c + 0.5, y: l.tee.r + 0.5 };
    for (const [c, r] of h.waypoints) {
      const to = { x: c + 0.5, y: r + 0.5 };
      expect(lineClear(l, at, to), `leg to ${c},${r}`).toBe(true);
      at = l.a && c === l.a.c && r === l.a.r && l.b ? { x: l.b.c + 0.5, y: l.b.r + 0.5 } : to;
    }
  });

  it('merges wall tiles into rectangles that cover each wall exactly once', () => {
    for (const h of HOLES) {
      const l = parseHole(h);
      const seen = new Set<string>();
      for (const q of mergeRects(l, (ch) => ch === '#')) {
        for (let r = q.r; r < q.r + q.h; r++) {
          for (let c = q.c; c < q.c + q.w; c++) {
            const k = `${c},${r}`;
            expect(seen.has(k)).toBe(false);
            seen.add(k);
          }
        }
      }
      let walls = 0;
      for (let r = 0; r < l.rows; r++) for (let c = 0; c < l.cols; c++) if (l.at(c, r) === '#') walls++;
      expect(seen.size).toBe(walls);
    }
  });

  it('puts every mover inside the walls', () => {
    for (const h of HOLES) {
      const l = parseHole(h);
      for (const m of h.movers ?? []) {
        expect(m.x).toBeGreaterThan(0);
        expect(m.x).toBeLessThan(l.cols);
        expect(m.y).toBeGreaterThan(0);
        expect(m.y).toBeLessThan(l.rows);
        expect(m.period).toBeGreaterThan(500);
      }
    }
  });
});

describe('rooftop golf shots', () => {
  it('sends the ball away from the pull', () => {
    const s = shotVelocity({ x: -100, y: 0 });
    expect(s.x).toBeGreaterThan(0);
    expect(s.y).toBeCloseTo(0);
  });

  it('clamps power at the maximum and cancels tiny drags', () => {
    const big = shotVelocity({ x: 0, y: 5000 });
    expect(big.power).toBe(1);
    expect(Math.hypot(big.x, big.y)).toBeCloseTo(MAX_SPEED);
    expect(shotVelocity({ x: 3, y: 4 })).toEqual({ x: 0, y: 0, power: 0 });
    const half = shotVelocity({ x: 80, y: 0 });
    expect(half.power).toBeGreaterThan(0.3);
    expect(half.power).toBeLessThan(0.7);
  });

  it('finds the launch speed that rolls a distance', () => {
    const v = speedForDistance(320);
    expect(speedAfter(v, 320)).toBeGreaterThanOrEqual(0);
    expect(speedAfter(v * 0.9, 320)).toBe(0);
    const arriving = speedForDistance(320, 150);
    expect(speedAfter(arriving, 320)).toBeGreaterThan(140);
    expect(arriving).toBeGreaterThan(v);
  });

  it('names scores from -2 to +3 and a hole in one', () => {
    expect(scoreWord(2, 4)).toBe('Eagle');
    expect(scoreWord(3, 4)).toBe('Birdie');
    expect(scoreWord(4, 4)).toBe('Par');
    expect(scoreWord(5, 4)).toBe('Bogey');
    expect(scoreWord(6, 4)).toBe('Double bogey');
    expect(scoreWord(7, 4)).toBe('Triple bogey');
    expect(scoreWord(1, 3)).toBe('Hole in one');
    expect(scoreWord(9, 4)).toBe('+5');
  });

  it('sums the card against par and stores a higher-is-better score', () => {
    const c = card([2, 3, null, 4], PARS);
    expect(c).toEqual({ strokes: 9, par: PARS[0]! + PARS[1]! + PARS[3]!, over: 9 - (PARS[0]! + PARS[1]! + PARS[3]!), played: 3 });
    const all = card(PARS, PARS);
    expect(all.over).toBe(0);
    expect(all.par).toBe(PARS.reduce((a, b) => a + b, 0));
    expect(toScore(-3)).toBeGreaterThan(toScore(2));
    expect(fromScore(toScore(4))).toBe(4);
    expect(overLabel(0)).toBe('E');
    expect(overLabel(3)).toBe('+3');
    expect(overLabel(-2)).toBe('\u22122');
  });
});
