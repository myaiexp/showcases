// Neon Arena models: wave budgets, spawn plans, repulsion and lead aiming
import { describe, expect, it } from 'vitest';
import { COST, budget, spawnPlan, waveSpec } from '../packages/phaser/examples/neon-arena/waves.ts';
import { Run } from '../packages/phaser/examples/neon-arena/run.ts';
import { leadAim, repel, wallPush } from '../packages/phaser/examples/neon-arena/steer.ts';

const total = (n: number, seed: number): number => waveSpec(n, seed).reduce((s, g) => s + g.count * COST[g.kind], 0);

describe('neon-arena waves', () => {
  it('budgets strictly grow with the wave number', () => {
    for (const seed of [1, 7, 99]) {
      for (let n = 1; n < 40; n++) expect(total(n + 1, seed)).toBeGreaterThan(total(n, seed));
    }
  });

  it('spends exactly the budget', () => {
    for (let n = 1; n <= 30; n++) expect(total(n, 3)).toBe(budget(n));
  });

  it('has turrets on every fifth wave and only then', () => {
    for (let n = 1; n <= 30; n++) {
      const has = waveSpec(n, 5).some((g) => g.kind === 'turret' && g.count > 0);
      expect(has).toBe(n % 5 === 0);
    }
  });

  it('introduces splitters at wave 2 and dashers at wave 3', () => {
    const kinds = (n: number): string[] => waveSpec(n, 2).map((g) => g.kind);
    expect(kinds(1)).toEqual(['drifter']);
    expect(kinds(2)).toContain('splitter');
    expect(kinds(2)).not.toContain('dasher');
    expect(kinds(3)).toContain('dasher');
  });

  it('plans every enemy once, in time order, at a valid portal, the same for a seed', () => {
    for (const n of [1, 4, 5, 12, 15]) {
      const plan = spawnPlan(n, 11, 8);
      expect(plan.length).toBe(waveSpec(n, 11).reduce((s, g) => s + g.count, 0));
      for (let i = 1; i < plan.length; i++) expect(plan[i]!.t).toBeGreaterThanOrEqual(plan[i - 1]!.t);
      for (const s of plan) expect(s.portal).toBeGreaterThanOrEqual(0);
      for (const s of plan.filter((p) => p.kind !== 'turret')) expect(s.portal).toBeLessThan(8);
      expect(spawnPlan(n, 11, 8)).toEqual(plan);
    }
    expect(spawnPlan(6, 1, 8)).not.toEqual(spawnPlan(6, 2, 8));
  });
});

describe('neon-arena steering', () => {
  it('repel points away from a lone threat and fades at the radius', () => {
    const r = repel({ x: 0, y: 0 }, [{ x: 100, y: 0 }], 300);
    expect(r.x).toBeLessThan(0);
    expect(Math.abs(r.y)).toBeLessThan(1e-9);
    expect(repel({ x: 0, y: 0 }, [{ x: 400, y: 0 }], 300)).toEqual({ x: 0, y: 0 });
    const heavy = repel({ x: 0, y: 0 }, [{ x: 100, y: 0, w: 3 }], 300);
    expect(Math.abs(heavy.x)).toBeCloseTo(3 * Math.abs(r.x));
  });

  it('wallPush points into the arena near an edge', () => {
    expect(wallPush({ x: 20, y: 500 }, 1000, 100).x).toBeGreaterThan(0);
    expect(wallPush({ x: 980, y: 500 }, 1000, 100).x).toBeLessThan(0);
    expect(wallPush({ x: 500, y: 500 }, 1000, 100)).toEqual({ x: 0, y: 0 });
  });

  it('leadAim intercepts a constant-velocity target within 1px', () => {
    const cases = [
      { from: { x: 0, y: 0 }, speed: 600, target: { x: 400, y: 100 }, vel: { x: -80, y: 120 } },
      { from: { x: 500, y: 500 }, speed: 700, target: { x: 100, y: 900 }, vel: { x: 150, y: -60 } },
      { from: { x: 10, y: 10 }, speed: 300, target: { x: 300, y: 10 }, vel: { x: 0, y: 0 } },
    ];
    for (const c of cases) {
      const p = leadAim(c.from, c.speed, c.target, c.vel)!;
      expect(p).not.toBeNull();
      const t = Math.hypot(p.x - c.from.x, p.y - c.from.y) / c.speed;
      const at = { x: c.target.x + c.vel.x * t, y: c.target.y + c.vel.y * t };
      expect(Math.hypot(at.x - p.x, at.y - p.y)).toBeLessThan(1);
    }
  });

  it('leadAim gives up on a target that outruns the shot', () => {
    expect(leadAim({ x: 0, y: 0 }, 100, { x: 100, y: 0 }, { x: 300, y: 0 })).toBeNull();
  });
});

describe('neon-arena run rules', () => {
  it('the multiplier climbs with unbroken kills and resets on a hit', () => {
    const r = new Run();
    for (let i = 0; i < 12; i++) r.award(10);
    expect(r.mult).toBe(3);
    expect(r.hit()).toBe('life');
    expect(r.mult).toBe(1);
    expect(r.lives).toBe(2);
  });

  it('a shield soaks hits and the grace period ignores them', () => {
    const r = new Run();
    r.shield = 5;
    expect(r.hit()).toBe('shield');
    expect(r.lives).toBe(3);
    r.shield = 0;
    expect(r.hit()).toBe('life');
    expect(r.hit()).toBe('ignored');
  });

  it('the last life ends the run', () => {
    const r = new Run();
    r.lives = 1;
    expect(r.hit()).toBe('dead');
  });
});
