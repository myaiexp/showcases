// The gallery's live state: lamps (UIDraggers), their light, what they reach, and the lamps' own drift
import { Circle, Group, Pt, UIDragger, UIShape } from 'pts';
import { coverage, floorRings, litBy, visibility, type Coverage } from './light.ts';
import { buildScene, canStand, nearestStand, type Rect, type Scene } from './scene.ts';

/** Shadow booleans cost a few ms: they follow the lamps at most this often (ms). */
const COVERAGE_EVERY = 55;

export interface Gallery {
  scene: Scene;
  layout: number;
  lamps: UIDragger[];
  /** Visibility polygon per lamp. */
  polys: Group[];
  cover: Coverage;
  /** Per artwork, the lamps that see it. */
  seen: number[][];
  /** Eased 0..1 glow per artwork, and the eased "ready" banner. */
  glow: number[];
  ready: number;
  selected: number;
  /** True while the lamps drift on their own (until the reader touches the piece). */
  auto: boolean;
  /** Re-lays the room out for a new rectangle (and a new layout when `layout` is given). */
  setRoom(rect: Rect, layout?: number): void;
  /** Moves a lamp to `x, y` if that is a legal spot, sliding along walls when it is not. */
  moveLamp(i: number, x: number, y: number): void;
  /** Advances the drift, the glow easing and, when something moved, the light. `t` in seconds. */
  tick(t: number, dt: number, now: number): void;
  allLit(): boolean;
}

export function createGallery(count: number, hitRadius: number, seed = 1): Gallery {
  const lamps = Array.from({ length: count }, () => new UIDragger(Circle.fromCenter([0, 0], hitRadius), UIShape.circle));
  const lampPos = (i: number): Pt => lamps[i]!.group[0]!;
  let last: [number, number][] = [];
  let lastCover = -1e9;
  let coverDirty = true;
  let floor: Group[] = [];
  let placed = false;

  const g: Gallery = {
    scene: buildScene(0, { x: 0, y: 0, w: 100, h: 100 }),
    layout: 0,
    lamps,
    polys: [],
    cover: { shadow: [], shadowArea: 0, floorArea: 1, lit: 0 },
    seen: [],
    glow: [],
    ready: 0,
    selected: 0,
    auto: true,

    setRoom(rect, layout) {
      const fresh = !placed || (layout !== undefined && layout !== g.layout);
      placed = true;
      const old = g.scene.rect;
      const frac = lamps.map((_, i) => [(lampPos(i).x - old.x) / old.w, (lampPos(i).y - old.y) / old.h] as const);
      if (layout !== undefined) g.layout = layout;
      g.scene = buildScene(g.layout, rect, seed);
      floor = floorRings(g.scene);
      lamps.forEach((_, i) => {
        const [fx, fy] = fresh ? g.scene.lampStarts[i % g.scene.lampStarts.length]! : frac[i]!;
        const p = nearestStand(g.scene, [rect.x + fx * rect.w, rect.y + fy * rect.h]);
        lampPos(i).to(p[0], p[1]);
      });
      if (fresh || !g.glow.length) g.glow = g.scene.art.map(() => 0);
      last = [];
      coverDirty = true;
    },

    moveLamp(i, x, y) {
      const p = lampPos(i);
      if (canStand(g.scene, [x, y])) p.to(x, y);
      else if (canStand(g.scene, [x, p.y])) p.to(x, p.y);
      else if (canStand(g.scene, [p.x, y])) p.to(p.x, y);
    },

    allLit() {
      return g.seen.length > 0 && g.seen.every((s) => s.length > 0);
    },

    tick(t, dt, now) {
      const { rect } = g.scene;
      if (g.auto) {
        // Each lamp follows its own Lissajous figure, eased towards it so the start is not a jump.
        lamps.forEach((_, i) => {
          const tx = rect.x + rect.w * (0.5 + 0.4 * Math.sin(t * (0.23 + 0.05 * i) + i * 2.1));
          const ty = rect.y + rect.h * (0.5 + 0.38 * Math.sin(t * (0.19 + 0.04 * i) + i * 1.3 + 1));
          const target = canStand(g.scene, [tx, ty]) ? [tx, ty] : nearestStand(g.scene, [tx, ty]);
          const k = 1 - Math.exp(-dt * 2.2);
          const p = lampPos(i);
          g.moveLamp(i, p.x + (target[0]! - p.x) * k, p.y + (target[1]! - p.y) * k);
        });
      }

      let moved = false;
      lamps.forEach((_, i) => {
        const p = lampPos(i);
        const prev = last[i];
        if (prev && prev[0] === p.x && prev[1] === p.y && g.polys[i]) return;
        g.polys[i] = visibility(p, g.scene.segments);
        last[i] = [p.x, p.y];
        moved = true;
      });
      if (moved) {
        g.seen = litBy(g.scene, lamps.map((_, i) => lampPos(i)));
        coverDirty = true;
      }
      if (coverDirty && now - lastCover >= COVERAGE_EVERY) {
        g.cover = coverage(floor, g.polys);
        lastCover = now;
        coverDirty = false;
      }

      const ease = 1 - Math.exp(-dt * 6);
      g.seen.forEach((s, k) => (g.glow[k] = (g.glow[k] ?? 0) + ((s.length ? 1 : 0) - (g.glow[k] ?? 0)) * ease));
      g.ready += ((g.allLit() ? 1 : 0) - g.ready) * (1 - Math.exp(-dt * 3));
    },
  };
  return g;
}
