// Procedural lightning: a jagged polyline by midpoint displacement, plus short branches
export interface Pt {
  x: number;
  y: number;
}
export interface Bolt {
  trunk: Pt[];
  branches: Pt[][];
}

/** Deterministic random in [0,1) from a seed. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Subdivides a -> b `levels` times, pushing midpoints sideways by up to `jitter` of the length. */
export function jag(a: Pt, b: Pt, levels: number, jitter: number, rand: () => number): Pt[] {
  let pts = [a, b];
  let amp = jitter;
  for (let l = 0; l < levels; l++) {
    const next: Pt[] = [pts[0]!];
    for (let k = 1; k < pts.length; k++) {
      const p = pts[k - 1]!;
      const q = pts[k]!;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const len = Math.hypot(dx, dy);
      const off = (rand() - 0.5) * 2 * amp * len;
      next.push({ x: (p.x + q.x) / 2 - (dy / (len || 1)) * off, y: (p.y + q.y) / 2 + (dx / (len || 1)) * off }, q);
    }
    pts = next;
    amp *= 0.62;
  }
  return pts;
}

/** A bolt from `from` to `to` with up to `branches` forks that peel off the lower trunk. */
export function makeBolt(from: Pt, to: Pt, branches: number, seed: number): Bolt {
  const rand = rng(seed);
  const trunk = jag(from, to, 5, 0.22, rand);
  const forks: Pt[][] = [];
  for (let b = 0; b < branches; b++) {
    const k = Math.floor(trunk.length * (0.3 + 0.5 * rand()));
    const s = trunk[k]!;
    const len = Math.hypot(to.x - from.x, to.y - from.y) * (0.18 + 0.2 * rand());
    const dir = (rand() < 0.5 ? -1 : 1) * (0.35 + 0.5 * rand());
    forks.push(jag(s, { x: s.x + Math.sin(dir) * len, y: s.y + Math.cos(dir) * len * 0.8 }, 3, 0.3, rand));
  }
  return { trunk, branches: forks };
}

/** The flash's brightness `age` seconds after the strike: a hard pulse, a flicker, a fade. */
export function flicker(age: number): number {
  if (age < 0 || age > 0.9) return 0;
  const pulse = (c: number, w: number, a: number): number => a * Math.exp(-(((age - c) / w) ** 2));
  return Math.min(1, pulse(0.04, 0.045, 1) + pulse(0.2, 0.05, 0.75) + pulse(0.1, 0.4, 0.3) * (1 - age));
}
