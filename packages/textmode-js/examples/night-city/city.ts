// Night city model: seeded lots, noise-height towers and cars on a street grid
// DOM-free, in world units (one unit is one grid cell). Heights are positive; the scene draws them upward (-y).

export const LOTS = 5;
export const LOT = 8;
export const STREET = 4;
export const PITCH = LOT + STREET;
/** Half the side of the whole block, streets included: the ground and every car stay inside it. */
export const BLOCK_HALF = (LOTS * PITCH) / 2 + STREET / 2;
export const MIN_HEIGHT = 6;
export const MAX_HEIGHT = 36;
/** Street centre lines, the same on both axes. */
export const STREET_LINES: number[] = Array.from({ length: LOTS + 1 }, (_, i) => (i - LOTS / 2) * PITCH);

export type Cap = 'flat' | 'cylinder' | 'mast';

export interface Tower {
  id: number;
  /** Lot indices, 0..LOTS-1. */
  i: number;
  j: number;
  cx: number;
  cz: number;
  w: number;
  d: number;
  /** Total height, tier and cap not included. */
  h: number;
  /** A narrower upper tier that starts at `bodyH`. */
  tier: { w: number; d: number; cx: number; cz: number } | null;
  bodyH: number;
  cap: Cap;
  capH: number;
}

export interface Car {
  axis: 'x' | 'z';
  /** Fixed coordinate on the other axis: a street line plus the lane offset. */
  lane: number;
  dir: 1 | -1;
  speed: number;
  phase: number;
  hue: number;
}

export interface City {
  seed: number;
  towers: Tower[];
  cars: Car[];
}

/** Small seeded generator (mulberry32). */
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

/** Smooth 2D value noise in 0..1, used when no textmode `noise` is passed in. */
export function valueNoise(seed: number): (x: number, y: number) => number {
  const lattice = (ix: number, iy: number): number => rng(Math.imul(ix, 73856093) ^ Math.imul(iy, 19349663) ^ seed)();
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const top = lattice(ix, iy) * (1 - sx) + lattice(ix + 1, iy) * sx;
    const bottom = lattice(ix, iy + 1) * (1 - sx) + lattice(ix + 1, iy + 1) * sx;
    return top * (1 - sy) + bottom * sy;
  };
}

/** The same seed always gives the same city (pass textmode's seeded `noise` to shape heights with it). */
export function generateCity(seed: number, carCount = 12, noise: (x: number, y: number) => number = valueNoise(seed)): City {
  const rand = rng(seed * 7919 + 13);
  const towers: Tower[] = [];
  let plazas = 0;
  for (let j = 0; j < LOTS; j++) {
    for (let i = 0; i < LOTS; i++) {
      if (rand() < 0.07 && plazas < 3) {
        plazas++; // a plaza
        continue;
      }
      const lx = (i - (LOTS - 1) / 2) * PITCH;
      const lz = (j - (LOTS - 1) / 2) * PITCH;
      const w = LOT * (0.62 + rand() * 0.3);
      const d = LOT * (0.62 + rand() * 0.3);
      const cx = lx + (rand() - 0.5) * (LOT - w);
      const cz = lz + (rand() - 0.5) * (LOT - d);
      // Noise sets the skyline; a pull toward the middle makes a downtown.
      const centre = 1 - Math.hypot(i - (LOTS - 1) / 2, j - (LOTS - 1) / 2) / (LOTS * 0.72);
      const n = Math.min(1, Math.max(0, noise(40 + i * 0.55, 40 + j * 0.55) * 0.72 + centre * 0.34 + rand() * 0.1));
      const h = Math.round(MIN_HEIGHT + n * n * (MAX_HEIGHT - MIN_HEIGHT));
      const hasTier = h >= 18 && rand() < 0.55;
      const tierShare = hasTier ? 0.66 : 1;
      const cap: Cap = rand() < 0.3 ? 'cylinder' : rand() < 0.45 ? 'mast' : 'flat';
      towers.push({
        id: j * LOTS + i + 1,
        i,
        j,
        cx,
        cz,
        w,
        d,
        h,
        tier: hasTier ? { w: w * 0.6, d: d * 0.6, cx: cx + (rand() - 0.5) * w * 0.2, cz: cz + (rand() - 0.5) * d * 0.2 } : null,
        bodyH: Math.round(h * tierShare),
        cap,
        capH: cap === 'flat' ? 0 : cap === 'mast' ? 5 + rand() * 4 : 2 + rand() * 2,
      });
    }
  }
  const cars: Car[] = [];
  for (let k = 0; k < carCount; k++) {
    const line = STREET_LINES[Math.floor(rand() * STREET_LINES.length)]!;
    const dir = rand() < 0.5 ? 1 : -1;
    cars.push({
      axis: rand() < 0.5 ? 'x' : 'z',
      lane: line + dir * 0.9,
      dir,
      speed: 4 + rand() * 5,
      phase: rand() * BLOCK_HALF * 2,
      hue: rand(),
    });
  }
  return { seed, towers, cars };
}

/** World x/z of a car at `secs`; it wraps around the block, so it never leaves it. */
export function carPosition(car: Car, secs: number): { x: number; z: number } {
  const span = BLOCK_HALF * 2;
  const s = ((((car.phase + car.dir * car.speed * secs) % span) + span) % span) - BLOCK_HALF;
  return car.axis === 'x' ? { x: s, z: car.lane } : { x: car.lane, z: s };
}

/** Total height of a tower, cap included. */
export function topOf(tw: Tower): number {
  return tw.h + tw.capH;
}

/** The tower the rooftop camera stands on: the tallest flat-topped one without a tier. */
export function rooftopTower(city: City): Tower {
  const plain = city.towers.filter((tw) => !tw.tier && tw.cap === 'flat');
  const pool = plain.length ? plain : city.towers;
  return pool.reduce((a, b) => (b.h > a.h ? b : a));
}
