// The mobile's blueprint: a seeded, balanced tree of rods (no DOM)
import type { ShapeKind } from './shapes.ts';

/** Lengths are in rig units: the root rod is about 1 long, x to the right, y down. */
export interface RigParticle {
  x: number;
  y: number;
  mass: number;
}

export interface RigRod {
  /** Particle indices: the hanger above the rod, the pivot the weight balances on, the two ends. */
  hanger: number;
  pivot: number;
  left: number;
  right: number;
  /** Arm lengths either side of the pivot; weight times arm is equal on both sides. */
  armLeft: number;
  armRight: number;
  level: number;
}

export interface RigLeaf {
  /** The particle the shape's string ends at (the shape hangs from it). */
  particle: number;
  /** The rod end the string runs from. */
  from: number;
  shape: ShapeKind;
  /** Scale of the outline; also the weight, so heavier pieces are larger. */
  size: number;
  weight: number;
  /** Index into the palette's shape colours. */
  tone: number;
}

export interface Rig {
  seed: number;
  particles: RigParticle[];
  links: [number, number, 'rod' | 'string'][];
  rods: RigRod[];
  leaves: RigLeaf[];
  /** The locked particle at the ceiling (always index 0). */
  hook: number;
  /** Rest extents in units, shapes included (width is maxX - minX). */
  minX: number;
  maxX: number;
  /** Height of the strings and rods alone, and the tallest shape hanging below them. */
  drop: number;
  shapeDrop: number;
}

const SHAPES: ShapeKind[] = ['disc', 'moon', 'drop', 'petal'];
const ROD_LEN = [0, 1, 0.4, 0.16];
const ROD_MASS = 0.35;
const HANGER = 0.075;
/** String lengths: from the hook, to a sub-rod's hanger, and to a shape. */
const HOOK_DROP = 0.2;
const ROD_DROP = 0.13;
const LEAF_DROP = 0.16;
/** No arm may be shorter than this share of its rod, so a rod never collapses to a point. */
const MIN_ARM = 0.11;

/** A small seedable generator, so a mobile repeats without touching the page-wide Num.seed. */
export function rng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Leaf {
  leaf: true;
  weight: number;
  size: number;
  shape: ShapeKind;
  tone: number;
}
interface Rod {
  leaf: false;
  level: number;
  len: number;
  kids: [Node, Node];
  mass: number;
  armLeft: number;
  armRight: number;
}
type Node = Leaf | Rod;

function makeLeaf(rand: () => number): Leaf {
  const weight = 0.8 + rand() * 2.4;
  return {
    leaf: true,
    weight,
    size: 0.075 * Math.sqrt(weight),
    shape: SHAPES[Math.floor(rand() * SHAPES.length)]!,
    tone: Math.floor(rand() * 5),
  };
}

/** Builds the tree and balances every rod from the bottom up. Returns null when an arm is too short. */
function makeTree(rand: () => number, level: number): Node | null {
  if (level > 3) return makeLeaf(rand);
  // Below the first split a rod's child is sometimes a bare shape: that is where the heavy ratios come from.
  const kid = (): Node | null => (level >= 2 && rand() < 0.3 ? makeLeaf(rand) : makeTree(rand, level + 1));
  const a = kid();
  const b = kid();
  if (!a || !b) return null;
  const len = ROD_LEN[level]! * (0.85 + rand() * 0.15);
  // Each end carries its subtree plus the rod's own end particle.
  const wl = massOf(a) + ROD_MASS;
  const wr = massOf(b) + ROD_MASS;
  const armLeft = (len * wr) / (wl + wr);
  const armRight = len - armLeft;
  if (armLeft < len * MIN_ARM || armRight < len * MIN_ARM) return null;
  return { leaf: false, level, len, kids: [a, b], mass: ROD_MASS * 4 + massOf(a) + massOf(b), armLeft, armRight };
}

function massOf(n: Node): number {
  return n.leaf ? n.weight : n.mass;
}

/** Lays the tree out hanging at rest and numbers its particles and links. */
function flatten(root: Node, seed: number): Rig {
  const particles: RigParticle[] = [];
  const links: Rig['links'] = [];
  const rods: RigRod[] = [];
  const leaves: RigLeaf[] = [];
  let minX = 0;
  let maxX = 0;
  let drop = 0;
  let shapeDrop = 0;
  const add = (x: number, y: number, mass: number): number => {
    particles.push({ x, y, mass });
    drop = Math.max(drop, y);
    return particles.length - 1;
  };
  const link = (a: number, b: number, kind: 'rod' | 'string' = 'rod'): void => void links.push([a, b, kind]);

  const hook = add(0, 0, 1);
  const place = (n: Node, from: number, x: number, y: number, stringLen: number): void => {
    if (n.leaf) {
      const s = add(x, y + stringLen, n.weight);
      link(from, s, 'string');
      leaves.push({ particle: s, from, shape: n.shape, size: n.size, weight: n.weight, tone: n.tone });
      minX = Math.min(minX, x - n.size * 1.2);
      maxX = Math.max(maxX, x + n.size * 1.2);
      shapeDrop = Math.max(shapeDrop, particles[s]!.y + n.size * 2.5);
      return;
    }
    const top = y + stringLen;
    const hanger = add(x, top, ROD_MASS);
    const pivot = add(x, top + HANGER, ROD_MASS);
    const left = add(x - n.armLeft, top + HANGER, ROD_MASS);
    const right = add(x + n.armRight, top + HANGER, ROD_MASS);
    link(from, hanger, 'string');
    for (const [a, b] of [[hanger, pivot], [hanger, left], [hanger, right], [pivot, left], [pivot, right], [left, right]] as const) {
      link(a, b);
    }
    rods.push({ hanger, pivot, left, right, armLeft: n.armLeft, armRight: n.armRight, level: n.level });
    minX = Math.min(minX, x - n.armLeft);
    maxX = Math.max(maxX, x + n.armRight);
    for (const [kid, end, ex] of [[n.kids[0], left, x - n.armLeft], [n.kids[1], right, x + n.armRight]] as const) {
      place(kid, end, ex, top + HANGER, kid.leaf ? LEAF_DROP : ROD_DROP);
    }
  };
  place(root, hook, 0, 0, HOOK_DROP);
  return { seed, particles, links, rods, leaves, hook, minX, maxX, drop, shapeDrop };
}

/** True when two shapes (as discs about their centres) would touch at rest. */
function crowded(rig: Rig): boolean {
  const c = rig.leaves.map((l) => ({ x: rig.particles[l.particle]!.x, y: rig.particles[l.particle]!.y + l.size, r: l.size * 1.15 }));
  for (let i = 0; i < c.length; i++) {
    for (let j = i + 1; j < c.length; j++) {
      if (Math.hypot(c[i]!.x - c[j]!.x, c[i]!.y - c[j]!.y) < c[i]!.r + c[j]!.r + 0.03) return true;
    }
  }
  return false;
}

/** A balanced, uncrowded mobile for a seed; retries with derived seeds until the tree qualifies. */
export function generateRig(seed: number): Rig {
  let last: Rig | null = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    const rand = rng(seed * 7919 + attempt * 104729 + 1);
    const tree = makeTree(rand, 1);
    if (!tree || tree.leaf) continue;
    last = flatten(tree, seed);
    if (!crowded(last)) return last;
  }
  if (last) return last;
  // Practically unreachable, but a mobile must always come back: a symmetric one balances by construction.
  const rand = rng(seed + 1);
  const a = makeLeaf(rand);
  const tree: Rod = { leaf: false, level: 1, len: 1, kids: [a, { ...a }], mass: ROD_MASS * 4 + a.weight * 2, armLeft: 0.5, armRight: 0.5 };
  return flatten(tree, seed);
}
