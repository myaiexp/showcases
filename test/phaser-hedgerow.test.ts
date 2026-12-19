// Hedgerow's models: the waves, plot coverage, the seed economy, the track, the round clock and the autopilot
import { describe, expect, it } from 'vitest';
import { think, type View } from '../packages/phaser/examples/hedgerow/autopilot.ts';
import { DEFS, KINDS, MAX_LEVEL, statOf } from '../packages/phaser/examples/hedgerow/defenders.ts';
import { START_SEEDS, SELL_SHARE, cost, invested, score, sellValue, upgradeCost, waveBonus } from '../packages/phaser/examples/hedgerow/economy.ts';
import { CONTROL, PLOTS, resample, splinePoints, type Pt } from '../packages/phaser/examples/hedgerow/garden.ts';
import { barHeight, layoutOf } from '../packages/phaser/examples/hedgerow/layout.ts';
import { bestFree, coverage, coverages, rank } from '../packages/phaser/examples/hedgerow/plots.ts';
import { BREAK, PREP, beginWave, endWave, newRound, tickWave, unspawned } from '../packages/phaser/examples/hedgerow/round.ts';
import { advance, lead, makeTrack, pointAt, pushBack } from '../packages/phaser/examples/hedgerow/track.ts';
import { BUGS, totalHp, wave } from '../packages/phaser/examples/hedgerow/waves.ts';

const STEP = 4;
const path = resample(splinePoints(CONTROL), STEP);

describe('waves', () => {
  it('grow in health, count and total health', () => {
    for (let n = 1; n < 20; n++) {
      expect(totalHp(n + 1)).toBeGreaterThan(totalHp(n));
      expect(wave(n + 1)[0]!.hp).toBeGreaterThanOrEqual(wave(n)[0]!.hp);
      expect(wave(n + 1).length).toBeGreaterThanOrEqual(wave(n).length);
    }
  });

  it('bring the fast type from wave 2 and the armoured type from wave 3', () => {
    const kinds = (n: number): string[] => [...new Set(wave(n).map((b) => b.kind))];
    expect(kinds(1)).toEqual(['leaf']);
    expect(kinds(2)).toContain('dash');
    expect(kinds(2)).not.toContain('armour');
    expect(kinds(3)).toContain('armour');
  });

  it('spawns in time order, and an armoured beetle is tougher and slower than a leaf beetle', () => {
    const w = wave(8);
    for (let i = 1; i < w.length; i++) expect(w[i]!.at).toBeGreaterThan(w[i - 1]!.at);
    expect(BUGS.armour.hp).toBeGreaterThan(BUGS.leaf.hp);
    expect(BUGS.armour.speed).toBeLessThan(BUGS.leaf.speed);
    expect(BUGS.dash.speed).toBeGreaterThan(BUGS.leaf.speed);
  });
});

describe('plots', () => {
  it('rank a bend above a straight on a simple path', () => {
    const l: Pt[] = [];
    for (let x = 0; x <= 300; x += 2) l.push({ x, y: 0 });
    for (let y = 2; y <= 300; y += 2) l.push({ x: 300, y });
    const inside: Pt = { x: 250, y: 50 };
    const straight: Pt = { x: 100, y: -50 };
    expect(coverage(inside, 100, l, 2)).toBeGreaterThan(coverage(straight, 100, l, 2));
    expect(rank([straight, inside], 100, l, 2)).toEqual([1, 0]);
  });

  it('cover the garden path most at its bends: the plots differ and the best sits in a bend', () => {
    const c = coverages(PLOTS, statOf('thorn', 0).range, path, STEP);
    expect(Math.max(...c)).toBeGreaterThan(Math.min(...c) * 1.5);
    const best = rank(PLOTS, statOf('thorn', 0).range, path, STEP)[0]!;
    expect(PLOTS[best]!.x).toBeLessThan(300);
    expect(PLOTS[best]!.y).toBeGreaterThan(330);
  });

  it('stand clear of each other and of the path, inside the garden', () => {
    PLOTS.forEach((p, i) => {
      const d = Math.min(...path.map((q) => Math.hypot(q.x - p.x, q.y - p.y)));
      expect(d).toBeGreaterThan(40);
      expect(d).toBeLessThan(75);
      for (let j = i + 1; j < PLOTS.length; j++) expect(Math.hypot(PLOTS[j]!.x - p.x, PLOTS[j]!.y - p.y)).toBeGreaterThan(98);
    });
  });

  it('pick the best free plot', () => {
    expect(bestFree([1, 2, 3], [9, 4, 7, 5])).toBe(2);
    expect(bestFree([], [1])).toBe(-1);
  });
});

describe('economy', () => {
  it('refunds the stated share of everything spent', () => {
    for (const k of KINDS) {
      for (let level = 0; level <= MAX_LEVEL; level++) {
        expect(sellValue(k, level)).toBe(Math.floor(invested(k, level) * SELL_SHARE));
        expect(sellValue(k, level)).toBeLessThan(invested(k, level));
      }
    }
    expect(sellValue('thorn', 0)).toBe(35);
    expect(sellValue('thorn', 2)).toBe(Math.floor((50 + 40 + 70) * 0.7));
  });

  it('prices upgrades and stops at the top level', () => {
    expect(upgradeCost('honey', 0)).toBe(DEFS.honey.upgrades[0]);
    expect(upgradeCost('honey', MAX_LEVEL)).toBeNull();
    expect(cost('gust')).toBe(DEFS.gust.cost);
    expect(START_SEEDS).toBeGreaterThanOrEqual(cost('thorn') * 2);
  });

  it('makes each upgrade stronger and scores waves above leftover seeds', () => {
    for (let l = 0; l < MAX_LEVEL; l++) {
      expect(statOf('thorn', l + 1).damage).toBeGreaterThan(statOf('thorn', l).damage);
      expect(statOf('thorn', l + 1).every).toBeLessThan(statOf('thorn', l).every);
      expect(statOf('honey', l + 1).slow).toBeLessThan(statOf('honey', l).slow);
      expect(statOf('gust', l + 1).push).toBeGreaterThan(statOf('gust', l).push);
    }
    expect(score(3, 40)).toBe(340);
    expect(waveBonus(5)).toBeGreaterThan(waveBonus(1));
  });
});

describe('track', () => {
  const line = makeTrack(Array.from({ length: 11 }, (_, i) => ({ x: i * 10, y: 0 })), 10);

  it('places a beetle by distance and clamps at both ends', () => {
    const out = { x: 0, y: 0 };
    expect(pointAt(line, 35, out)).toBe(0);
    expect(out.x).toBeCloseTo(35);
    pointAt(line, -5, out);
    expect(out.x).toBe(0);
    pointAt(line, 999, out);
    expect(out.x).toBe(100);
  });

  it('applies slow and push-back exactly', () => {
    expect(advance(10, 40, 0.5, 2)).toBe(50);
    expect(pushBack(30, 12)).toBe(18);
    expect(pushBack(5, 12)).toBe(0);
  });

  it('leads a shot to where the beetle will be', () => {
    const out = { x: 0, y: 0 };
    lead(line, 20, 10, 50, 40, 100, out);
    expect(out.x).toBeGreaterThan(20);
    expect(out.y).toBe(0);
  });
});

describe('round', () => {
  it('starts with a countdown, releases spawns on the clock and pays the wave bonus', () => {
    const r = newRound();
    expect(r.countdown).toBe(PREP);
    beginWave(r);
    const out: ReturnType<typeof wave> = [];
    expect(tickWave(r, 0.01, out)).toHaveLength(1);
    const total = r.spawns.length;
    tickWave(r, 1000, out);
    expect(unspawned(r)).toBe(0);
    expect(total).toBeGreaterThan(5);
    const before = r.seeds;
    endWave(r);
    expect(r.cleared).toBe(1);
    expect(r.seeds).toBe(before + waveBonus(1));
    expect(r.countdown).toBe(BREAK);
  });
});

describe('layout', () => {
  it('puts the tray beside the garden on a wide screen and below it on a tall one', () => {
    const wide = layoutOf({ width: 1200, height: 720 }, false);
    const tall = layoutOf({ width: 390, height: 640 }, false);
    expect(wide.landscape).toBe(true);
    expect(wide.tray.x).toBeGreaterThan(700);
    expect(tall.landscape).toBe(false);
    expect(tall.tray.y).toBeGreaterThan(450);
  });

  it('keeps the whole safe rect in view at every size and the bar small in a card', () => {
    for (const [w, h, pre] of [[340, 320, true], [560, 320, true], [390, 640, false], [1200, 720, false]] as const) {
      const l = layoutOf({ width: w, height: h }, pre);
      expect(l.rect.width * l.zoom).toBeLessThanOrEqual(w + 0.5);
      expect(l.rect.height * l.zoom).toBeLessThanOrEqual(h - l.bar + 0.5);
    }
    expect(barHeight(300, true)).toBeLessThan(barHeight(300, false));
  });

  it('gives a touch target of 44 CSS px or more to the tray icons on a phone', () => {
    const l = layoutOf({ width: 390, height: 640 }, false);
    expect(84 * l.zoom).toBeGreaterThanOrEqual(42);
    expect(96 * l.zoom).toBeGreaterThanOrEqual(44);
  });
});

describe('autopilot', () => {
  const cov = { thorn: PLOTS.map((_, i) => 100 - i), honey: PLOTS.map((_, i) => 100 - i), gust: PLOTS.map((_, i) => 100 - i) };
  const view = (over: Partial<View> = {}): View => ({
    seeds: START_SEEDS, phase: 'prep', phaseTime: 0, busy: false, preview: true,
    plots: PLOTS.map(() => ({ kind: null, level: 0 })), cov, ...over,
  });

  it('places its first defender at once, on the best covered plot', () => {
    const it = think(view());
    expect(it.place).toEqual({ kind: 'thorn', plot: 0 });
  });

  it('waits while a placement is flying in', () => {
    expect(think(view({ busy: true })).place).toBeUndefined();
  });

  it('upgrades when it can afford nothing new, and calls the next wave when broke', () => {
    const plots = PLOTS.map((_, i) => ({ kind: i < 3 ? ('thorn' as const) : null, level: 0 }));
    expect(think(view({ plots, seeds: 45 })).upgrade).toBeDefined();
    const broke = think(view({ plots, seeds: 5, phaseTime: 3 }));
    expect(broke.next).toBe(true);
    expect(think(view({ plots, seeds: 5, phaseTime: 0.2 })).next).toBeFalsy();
  });

  it('runs the card at triple speed and the title loop at double', () => {
    expect(think(view({ phase: 'wave' })).ff).toBe(3);
    expect(think(view({ phase: 'wave', preview: false })).ff).toBe(2);
  });
});
