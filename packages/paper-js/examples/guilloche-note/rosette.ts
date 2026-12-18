// A rosette: a lace of hypotrochoids in one ink, an epitrochoid heart in the other, and a small emblem
import paper from 'paper';
import { smoothClosed, swellProfile, trochoid, type Quality } from './curves.ts';

/** Hero lines per rosette: the few that get a stroke profile. A profile's outline costs ~180 ms a line. */
const HEROES = 2;

export interface RosetteSpec {
  /** Outer radius in px. */
  radius: number;
  /** Lobes of the outer lace; the heart uses two fewer. */
  lobes: number;
  /** Pen reach in rolling-circle radii: how deep the loops cut. */
  reach: number;
  /** Lines in the outer family. */
  lines: number;
  /** 0 draws even lines, 1 swells and thins them hard. */
  swell: number;
  inkA: string;
  inkB: string;
  quality: Quality;
}

function style(path: paper.Path, color: string, width: number): void {
  path.strokeColor = new paper.Color(color);
  path.strokeWidth = width;
  path.strokeJoin = 'round';
  path.strokeCap = 'round';
  path.fillColor = null;
}

/** Replaces the group's lines with a rosette centred on the group's origin. Each line is its own Path. */
export function buildRosette(group: paper.Group, spec: RosetteSpec): void {
  group.removeChildren();
  const { quality, lobes, reach, radius, swell } = spec;
  const n = quality === 'full' ? spec.lines : Math.ceil(spec.lines / 2);
  const family = (kind: 'hypo' | 'epi', lobeCount: number, count: number, rMax: number, reachMax: number, color: string, width: number, heroes: boolean, spread: [number, number]): void => {
    const waves = kind === 'hypo' ? lobeCount - 1 : lobeCount + 1;
    for (let i = 0; i < count; i++) {
      const f = count > 1 ? i / (count - 1) : 1;
      const hero = heroes && i % Math.max(1, Math.floor(count / HEROES)) === 1;
      const path = trochoid({
        kind,
        lobes: lobeCount,
        reach: reachMax * (spread[0] + (1 - spread[0]) * f),
        reachMax,
        radius: rMax,
        rotation: (i * 360) / (waves * count),
        // Hero lines are built at draft density: an outline's cost grows with its segments.
        quality: hero ? 'draft' : quality,
      });
      // Plain lines get a cheap swell of their own: every third one is heavier.
      style(path, color, width * (1 + 0.9 * swell * (i % 3 === 0 ? 1 : 0)));
      if (hero) path.data = { hero: true, index: i };
      group.addChild(path);
    }
  };
  // Each family nests in the hole of the one outside it: a trochoid's innermost radius is (a - d) / (a + d) of its outermost.
  const hole = (a: number, d: number): number => Math.min(0.9, Math.max(0.15, (a - d) / (a + d)));
  const heartLobes = Math.max(3, lobes - 2);
  const heartR = radius * hole(lobes - 1, reach) * 0.96;
  family('hypo', lobes, n, radius, reach, spec.inkA, 0.5, true, [1, 1]);
  family('epi', heartLobes, Math.ceil(n * 0.55), heartR, reach * 0.8, spec.inkB, 0.45, false, [1, 1]);
  emblem(group, heartR * hole(heartLobes + 1, reach * 0.8) * 0.9, spec.inkA, spec.inkB);
}

/** A portrait-free emblem: a ringed twelve-point star with a lamp at its heart. */
function emblem(group: paper.Group, r: number, inkA: string, inkB: string): void {
  const ring = new paper.Path.Circle({ center: [0, 0], radius: r, insert: false });
  style(ring, inkA, 1.1);
  const inner = new paper.Path.Circle({ center: [0, 0], radius: r * 0.86, insert: false });
  style(inner, inkA, 0.4);
  const star = new paper.Path.Star({ center: [0, 0], points: 12, radius1: r * 0.8, radius2: r * 0.46, insert: false });
  star.fillColor = new paper.Color(inkB);
  star.strokeColor = null;
  const lamp = smoothClosed([0, 1, 2, 3, 4, 5].map((i) => new paper.Point(Math.cos((i * Math.PI) / 3) * r * 0.26, Math.sin((i * Math.PI) / 3) * r * 0.26)));
  lamp.fillColor = new paper.Color('#f4ecd2');
  lamp.strokeColor = null;
  group.addChildren([ring, inner, star, lamp]);
}

/** The hero lines still waiting for their stroke profile, outermost first. */
export function pendingHeroes(group: paper.Group): paper.Path[] {
  return group.children.filter((c): c is paper.Path => !!(c.data as { hero?: boolean }).hero && !(c as paper.Path).strokeProfile?.length);
}

/** Gives one line its swelling and thinning pen, `swell` 0..1: the engraver's hand, costing one outline. */
export function engrave(path: paper.Path, swell: number): void {
  const i = (path.data as { index: number }).index;
  path.strokeWidth = 0.8;
  path.strokeProfile = swellProfile(path.length, 4, (i * 0.618) % 1, swell);
}
