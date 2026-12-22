// The picture: a vector landscape drawn in scene units, then rasterized once into a symbol
import paper from 'paper';
import { seeded } from '@/random.ts';

export const SCENE_W = 960;
export const SCENE_H = 640;

interface Mood {
  sky: string[];
  sun: string;
  hills: string[];
  tree: string[];
  stars: number;
}

/** Three times of day. "New picture" walks through them with a fresh landscape each time. */
const MOODS: Mood[] = [
  { sky: ['#1b1a4b', '#5a3a8e', '#d8628a', '#ffb56b'], sun: '#ffe3ae', hills: ['#6d4088', '#4c2f7a', '#302a66', '#1d1d49'], tree: ['#3a2a68', '#161638'], stars: 34 },
  { sky: ['#26466e', '#6fa3c6', '#f2c9a2', '#ffeccf'], sun: '#fff5d6', hills: ['#92b3ba', '#62949a', '#3f6e70', '#264d50'], tree: ['#3d6a6e', '#1a3638'], stars: 0 },
  { sky: ['#2a1032', '#8c2f4d', '#f06c46', '#ffc678'], sun: '#fff0b8', hills: ['#7c2f4c', '#54294c', '#37223f', '#1f1632'], tree: ['#4b2848', '#1d1230'], stars: 12 },
];

export interface Art {
  /** The finished picture as pixels, centred on the scene. Place it with `def.place()`. */
  def: paper.SymbolDefinition;
  /** Dark accent colour for this picture, for the overlay. */
  accent: string;
}

const fade = (hex: string, a: number): paper.Color => {
  const c = new paper.Color(hex);
  c.alpha = a;
  return c;
};

function darker(hex: string, k: number): paper.Color {
  const c = new paper.Color(hex);
  return new paper.Color(c.red * k, c.green * k, c.blue * k);
}

/** A pine as one item; wide at the foot, three tiers and a stub of trunk. */
function pine(colour: string): paper.Group {
  const { Path, Group } = paper;
  const tiers = [0, 1, 2].map((k) => {
    const half = 15 + k * 7;
    const top = -42 + k * 17;
    return new Path({ segments: [[0, top], [half, top + 30], [-half, top + 30]], closed: true, fillColor: colour });
  });
  const trunk = new Path.Rectangle({ point: [-3, 6], size: [6, 14], fillColor: colour });
  return new Group([trunk, ...tiers]);
}

/** Draws seed's landscape and returns it rasterized at `resolution` ppi (72 = one pixel per unit). */
export function buildArt(seed: number, moodIndex: number, resolution: number): Art {
  const { Path, Group, Color, Point, Rectangle, SymbolDefinition } = paper;
  const rand = seeded(seed * 7919 + 13);
  const mood = MOODS[moodIndex % MOODS.length]!;
  const W = SCENE_W;
  const H = SCENE_H;
  const art = new Group();
  art.addChild(new Path.Rectangle(new Rectangle(0, 0, W, H))); // the clip mask: the picture is exactly the scene

  const stops = mood.sky.map((c, i) => [c, i / (mood.sky.length - 1)] as [string, number]);
  art.addChild(new Path.Rectangle({ point: [0, 0], size: [W, H], fillColor: new Color({ gradient: { stops, radial: false }, origin: [0, 0], destination: [0, 470] }) }));

  for (let i = 0; i < mood.stars; i++) {
    const star = new Path.Circle({ center: [rand() * W, rand() * 230], radius: 0.8 + rand() * 1.4, fillColor: fade('#ffffff', 0.35 + rand() * 0.5) });
    art.addChild(star);
  }

  const sx = 220 + rand() * 520;
  const sy = 300 + rand() * 60;
  art.addChild(new Path.Circle({ center: [sx, sy], radius: 260, fillColor: new Color({ gradient: { stops: [[fade(mood.sun, 0.55), 0], [fade(mood.sun, 0), 1]], radial: true }, origin: [sx, sy], destination: [sx + 260, sy] }) }));
  art.addChild(new Path.Circle({ center: [sx, sy], radius: 58 + rand() * 24, fillColor: mood.sun }));

  for (let i = 0; i < 5; i++) {
    const bx = 120 + rand() * 720;
    const by = 80 + rand() * 150;
    const s = 5 + rand() * 6;
    art.addChild(new Path({ segments: [[bx - s * 1.6, by - s * 0.2], [bx - s * 0.6, by - s], [bx, by], [bx + s * 0.6, by - s], [bx + s * 1.6, by - s * 0.2]], strokeColor: mood.tree[1], strokeWidth: 1.6, strokeCap: 'round', strokeJoin: 'round' }));
  }

  const bases = [385, 435, 495, 565];
  const amps = [36, 40, 30, 24];
  const defs = mood.tree.map((c) => new SymbolDefinition(pine(c)));
  mood.hills.forEach((colour, layer) => {
    const phase = rand() * 6;
    const freq = 0.004 + rand() * 0.004;
    const base = bases[layer]!;
    const amp = amps[layer]!;
    const top = new Path();
    for (let x = -40; x <= W + 40; x += 120) {
      top.add(new Point(x, base + Math.sin(x * freq + phase) * amp + (rand() - 0.5) * amp * 0.5));
    }
    top.smooth({ type: 'catmull-rom', factor: 0.5 });
    // Close the hill with a floor, joining the two open paths into one outline.
    top.join(new Path({ segments: [[W + 40, H + 60], [-40, H + 60]] }));
    top.closed = true;
    top.fillColor = new Color({ gradient: { stops: [[colour, 0], [darker(colour, 0.7), 1]], radial: false }, origin: [0, base - amp], destination: [0, H] });
    art.addChild(top);
    if (layer >= 2) {
      const count = layer === 2 ? 8 + Math.floor(rand() * 5) : 4 + Math.floor(rand() * 4);
      for (let t = 0; t < count; t++) {
        const x = 30 + rand() * (W - 60);
        const hit = top.getIntersections(new Path.Line({ from: [x, 0], to: [x, H + 60], insert: false }))[0];
        if (!hit) continue;
        const scale = layer === 2 ? 0.6 + rand() * 0.5 : 0.9 + rand() * 0.7;
        const tree = defs[layer - 2]!.place(new Point(x, hit.point.y - 18 * scale));
        tree.scale(scale);
        art.addChild(tree);
      }
    }
  });

  // Pixels at the resolution asked for; the vector drawing is thrown away after.
  const raster = art.rasterize({ resolution, insert: false });
  art.remove();
  return { def: new SymbolDefinition(raster, true), accent: mood.sky[3]! };
}
