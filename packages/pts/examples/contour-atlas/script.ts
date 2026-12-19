// The opening motion: ridges raised and valleys dug by a scripted hand, and a sea that breathes, until the reader takes over
import type { Stage } from '../../shared/stage.ts';
import { SEA_MAX, SEA_MIN, type Atlas } from './atlas.ts';
import type { Rect } from './layout.ts';

export type XY = [number, number];

/** A small seeded generator, so the script never touches the page-wide Num.random. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A wandering stroke of `n` points inside the map: starts away from the edge and bends a little each step. */
export function ridgePath(rand: () => number, map: Rect, n = 5): XY[] {
  const reach = Math.min(map.w, map.h) * 0.2;
  let x = map.x + map.w * (0.2 + 0.6 * rand());
  let y = map.y + map.h * (0.2 + 0.6 * rand());
  let heading = rand() * Math.PI * 2;
  const out: XY[] = [[x, y]];
  for (let i = 1; i < n; i++) {
    heading += (rand() - 0.5) * 1.2;
    x = Math.min(map.x + map.w * 0.92, Math.max(map.x + map.w * 0.08, x + Math.cos(heading) * reach));
    y = Math.min(map.y + map.h * 0.92, Math.max(map.y + map.h * 0.08, y + Math.sin(heading) * reach));
    out.push([x, y]);
  }
  return out;
}

export interface Demo {
  /** Stops the script for good (the reader has taken over). */
  claim(): void;
  readonly claimed: boolean;
}

export interface DemoOptions {
  stage: Stage;
  atlas: Atlas;
  /** Drags along a path over `ms`: pointer events through the ghost (full view) or the atlas directly (card). */
  drag(path: XY[], ms: number): Promise<void>;
  /** Called as the sea moves on its own, so the slider can follow. */
  onSea?(v: number): void;
  /** Called when the script reseeds. */
  onReseed?(): void;
}

export function startDemo(o: DemoOptions): Demo {
  const { stage, atlas } = o;
  let claimed = false;
  const rand = rng(20261219);
  const base = atlas.sea;

  // the sea breathes about its resting level
  stage.frame((t) => {
    if (claimed) return;
    atlas.setSea(Math.min(SEA_MAX, Math.max(SEA_MIN, base + 0.075 * Math.sin(t / 5200))));
    o.onSea?.(atlas.sea);
  });

  stage.play(async () => {
    let n = 0;
    await stage.wait(700);
    while (!atlas.sheet) await stage.wait(100); // the space lays the sheet out in its start callback
    while (!claimed) {
      atlas.dir = n % 3 === 2 ? -1 : 1;
      await o.drag(ridgePath(rand, atlas.sheet.map, 4 + (n % 2)), 1500);
      if (claimed) break;
      n++;
      await stage.wait(900 + rand() * 900);
      // every few strokes the ground is renewed, so sculpting never saturates
      if (!claimed && n % 6 === 0) {
        atlas.reseed(1 + Math.floor(rand() * 9000));
        o.onReseed?.();
        await stage.wait(2200);
      }
    }
  });

  return {
    claim() {
      claimed = true;
      atlas.dir = 1;
    },
    get claimed() {
      return claimed;
    },
  };
}

/** The card's actor: the same press / move / release the pointer handlers call, with no events and no dot. */
export function directDrag(stage: Stage, atlas: Atlas): (path: XY[], ms: number) => Promise<void> {
  return async (path, ms) => {
    const steps = Math.max(2, Math.round(ms / 16));
    const first = path[0]!;
    if (!atlas.press(first[0], first[1])) return;
    const segs = path.length - 1;
    try {
      for (let k = 1; k <= steps; k++) {
        const u = (k / steps) * segs;
        const i = Math.min(segs - 1, Math.floor(u));
        const a = path[i]!;
        const b = path[i + 1]!;
        atlas.moveTo(a[0] + (b[0] - a[0]) * (u - i), a[1] + (b[1] - a[1]) * (u - i));
        await stage.wait(16);
      }
    } finally {
      atlas.release();
    }
  };
}
