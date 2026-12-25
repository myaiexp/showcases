// Stipple still life: relaxation keeps sites inside the bound without collapsing them, and follows the density
import { Bound, Group } from 'pts';
import { describe, expect, it } from 'vitest';
import type { Img } from 'pts';
import { paintPlate } from '../packages/pts/examples/stipple-still-life/print.ts';
import { Density, Relaxer, relaxStep, seedSites, siteBudget } from '../packages/pts/examples/stipple-still-life/relax.ts';
import { ARRANGEMENTS, clampLight, lightAt } from '../packages/pts/examples/stipple-still-life/scene.ts';

const boundOf = (w: number, h: number): Bound => Bound.fromGroup(Group.fromArray([[0, 0], [w, h]]));

function minSpacing(sites: { x: number; y: number }[]): number {
  let m = Infinity;
  for (let i = 0; i < sites.length; i++) for (let j = i + 1; j < sites.length; j++) m = Math.min(m, Math.hypot(sites[i]!.x - sites[j]!.x, sites[i]!.y - sites[j]!.y));
  return m;
}

describe('relaxation on a uniform density', () => {
  const W = 400;
  const H = 240;
  const N = 220;

  it('keeps every site inside the bound and does not collapse them', () => {
    const sites = seedSites(W, H, N, 's3');
    expect(sites).toHaveLength(N);
    const density = Density.uniform(W, H);
    const bound = boundOf(W, H);
    const before = minSpacing(sites);
    for (let i = 0; i < 25; i++) relaxStep(sites, bound, density);
    for (const s of sites) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThanOrEqual(W);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeLessThanOrEqual(H);
    }
    const unit = Math.sqrt((W * H) / N);
    expect(minSpacing(sites)).toBeGreaterThan(unit * 0.45);
    expect(minSpacing(sites)).toBeGreaterThanOrEqual(before * 0.9);
  });

  it('settles: the mean movement falls and the relaxer stops itself', () => {
    const sites = seedSites(W, H, N, 's4');
    const density = Density.uniform(W, H);
    const bound = boundOf(W, H);
    const first = relaxStep(sites, bound, density);
    let last = first;
    for (let i = 0; i < 30; i++) last = relaxStep(sites, bound, density);
    expect(last).toBeLessThan(first);
    const r = new Relaxer(200);
    const tick = (): boolean => r.tick(sites, bound, density, () => 0);
    for (let i = 0; i < 200 && !r.settled; i++) tick();
    expect(r.settled).toBe(true);
    expect(tick()).toBe(false);
    r.restart();
    expect(tick()).toBe(true);
  });
});

describe('relaxation on a varying density', () => {
  it('draws sites into the dark half', () => {
    const W = 300;
    const H = 200;
    const density = Density.uniform(W, H, 0.05);
    for (let r = 0; r < density.rows; r++) for (let c = density.cols / 2; c < density.cols; c++) density.data[r * density.cols + c] = 1;
    const bound = boundOf(W, H);
    // Seeded without the map the half is half-full; relaxing alone may only nudge that, seeding with it starts near the answer.
    const sites = seedSites(W, H, 200, 's8', density);
    const seeded = sites.filter((s) => s.x > W / 2).length;
    expect(seeded).toBeGreaterThan(160);
    for (let i = 0; i < 40; i++) relaxStep(sites, bound, density);
    const dark = sites.filter((s) => s.x > W / 2).length;
    expect(dark).toBeGreaterThan(160);
    expect(minSpacing(sites)).toBeGreaterThan(1);
  });

  it('maps pixel darkness to density: paper bare, ink dense', () => {
    const d = new Density(2, 1, 10, 5).fromPixels([255, 255, 255, 255, 0, 0, 0, 255]);
    expect(d.at(1, 1)).toBe(0);
    expect(d.at(9, 1)).toBeCloseTo(1, 5);
  });
});

describe('budget, seeding and the scene', () => {
  it('scales sites by area, lower on small screens and few cores, capped', () => {
    expect(siteBudget(560, 320, { preview: true })).toBeLessThanOrEqual(500);
    expect(siteBudget(1200, 720, { preview: false })).toBeGreaterThan(2300);
    expect(siteBudget(1200, 720, { preview: false })).toBeLessThanOrEqual(2400);
    expect(siteBudget(2400, 1400, { preview: false })).toBe(2400);
    expect(siteBudget(390, 640, { preview: false })).toBeLessThan((390 * 640) / 300);
    expect(siteBudget(1200, 720, { preview: false, cores: 2 })).toBeLessThan(siteBudget(1200, 720, { preview: false, cores: 8 }));
  });

  it('seeds reproducibly inside the bound', () => {
    const a = seedSites(300, 200, 150, 's9');
    const b = seedSites(300, 200, 150, 's9');
    expect(a.map((p) => [p.x, p.y])).toEqual(b.map((p) => [p.x, p.y]));
    expect(a.every((p) => p.x >= 0 && p.x < 300 && p.y >= 0 && p.y < 200)).toBe(true);
  });

  it('keeps the lamp in range and every item on the picture', () => {
    for (let t = 0; t < 60; t += 0.5) {
      const l = lightAt(t);
      expect(clampLight(l)).toEqual(l);
    }
    for (const a of ARRANGEMENTS) for (const it of a.items) expect(it.x).toBeGreaterThan(0.05), expect(it.x).toBeLessThan(0.95);
  });

  it('slows to every other frame when a step overruns its budget', () => {
    const W = 200;
    const H = 120;
    const sites = seedSites(W, H, 60, 's2');
    const r = new Relaxer(50, 9);
    let clock = 0;
    const slow = (): number => (clock += 20);
    const density = Density.uniform(W, H);
    const bound = boundOf(W, H);
    expect(r.tick(sites, bound, density, slow)).toBe(true);
    // The step took 20 ms (two clock reads): the next frames are skipped, then it runs again.
    expect(r.tick(sites, bound, density, slow)).toBe(false);
    expect(r.tick(sites, bound, density, slow)).toBe(false);
    expect(r.tick(sites, bound, density, slow)).toBe(true);
    const fast = new Relaxer(50, 9);
    expect(fast.tick(sites, bound, density, () => 0)).toBe(true);
    expect(fast.tick(sites, bound, density, () => 0)).toBe(true);
  });
});

it('the plate fills its canvas at any pixel ratio', () => {
  for (const ratio of [1, 2, 2.625]) {
    let scale = 1;
    const reached = { x: 0, y: 0 };
    const form = {
      fillOnly: () => form,
      points: (g: Group) => {
        for (const p of g) Object.assign(reached, { x: Math.max(reached.x, p.x * scale), y: Math.max(reached.y, p.y * scale) });
        return form;
      },
    };
    const canvas = { width: Math.floor(400 * ratio), height: Math.floor(240 * ratio) };
    const ctx = { clearRect() {}, setTransform: (a: number) => (scale = a) };
    const plate = { canvas, ctx, getForm: () => form } as unknown as Img;
    paintPlate(plate, seedSites(400, 240, 220, 'plate'), Density.uniform(400, 240), false);
    expect(reached.x / canvas.width).toBeGreaterThan(0.9);
    expect(reached.x / canvas.width).toBeLessThanOrEqual(1);
    expect(reached.y / canvas.height).toBeGreaterThan(0.9);
  }
});
