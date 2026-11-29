// A seeded bloom written as Lottie JSON: repeated petals, a trimmed ring, a pulsing core
import { animation, EASE, ellipse, fill, gradientFill, group, keys, repeater, rgb, shapeLayer, stroke, trim, value } from '../../shared/lottie.ts';

/** mulberry32: the same seed gives the same flower. */
function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTES: [string, string, string][] = [
  ['#ff5f6d', '#ffc371', '#2b1055'],
  ['#43e97b', '#38f9d7', '#0b3d2e'],
  ['#a18cd1', '#fbc2eb', '#2a1b3d'],
  ['#f6d365', '#fda085', '#4a1c0c'],
  ['#4facfe', '#00f2fe', '#0a2342'],
];

export interface Bloom {
  json: Record<string, unknown>;
  petals: number;
  palette: [string, string, string];
}

/** 480×480 at 60 fps, 4 s loop. Colours are slots: `petal-a`, `petal-b`, `core`, `ring`. */
export function bloom(seed: number): Bloom {
  const r = random(seed);
  const petals = 5 + Math.floor(r() * 9);
  const palette = PALETTES[Math.floor(r() * PALETTES.length)]!;
  const [a, b, dark] = [rgb(palette[0]), rgb(palette[1]), rgb(palette[2])];
  const length = 120 + r() * 70;
  const width = 30 + r() * 40;
  const spin = r() < 0.5 ? 360 : -360;
  const op = 240;

  // Petal: an ellipse pushed out from the centre, gradient from base to tip; the repeater
  // copies it round the circle, each copy rotated 360/n and a little smaller.
  const petal = group('petal', [
    ellipse([width, length], [0, -length / 2 - 20]),
    gradientFill([[0, a], [1, b]], [0, -20], [0, -length - 20]),
  ]);
  const flower = shapeLayer('petals', [petal, repeater(petals, { r: 360 / petals, s: [97, 97], so: 100, eo: 55 })], {
    p: [240, 240],
    r: keys([[0, 0], [op, spin]], EASE.linear),
    s: keys([[0, [92, 92]], [op / 2, [104, 104]], [op, [92, 92]]]),
  });

  // Ring: a stroked circle whose visible stretch (trim paths) chases itself round.
  const ring = shapeLayer('ring', [
    ellipse([length * 2 + 70, length * 2 + 70]),
    stroke(value([...b, 1], 'ring'), 6),
    trim(keys([[0, 0], [op / 2, 40], [op, 0]]), keys([[0, 30], [op / 2, 95], [op, 30]]), keys([[0, 0], [op, 720]], EASE.linear)),
  ], { p: [240, 240] });

  const core = shapeLayer('core', [
    ellipse(keys([[0, [56, 56]], [op / 4, [74, 74]], [op / 2, [56, 56]], [(op * 3) / 4, [74, 74]], [op, [56, 56]]])),
    fill(value([...dark, 1], 'core')),
    stroke(value([...a, 1], 'petal-a'), 5),
  ], { p: [240, 240] });

  const json = animation({
    w: 480, h: 480, fr: 60, op, nm: `bloom-${seed}`,
    layers: [core, flower, ring],
    slots: {
      'petal-a': { p: value([...a, 1]) },
      ring: { p: value([...b, 1]) },
      core: { p: value([...dark, 1]) },
    },
  });
  return { json, petals, palette };
}
