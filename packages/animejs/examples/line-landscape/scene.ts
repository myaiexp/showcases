// Builds the SVG: layered groups, morphable paths with hidden twins, drawable strokes, sun and birds
import { svg } from 'animejs';
import { generate, BIRDS, CLOUDS, CONTOURS, H, LAKE, PER_RANGE, RANGES, RIPPLES, W, type Landscape } from './terrain.ts';

const NS = 'http://www.w3.org/2000/svg';
const make = <K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  parent?: Element,
): SVGElementTagNameMap[K] => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent?.append(node);
  return node;
};

/** A path that morphs, and a hidden twin whose `d` is where it is going. */
export interface Pair {
  el: SVGPathElement;
  tgt: SVGPathElement;
  /** Depth order, 0 = sky, up to RANGES + 1 = the lake: later ranks start later. */
  rank: number;
}

export interface Layer {
  el: SVGGElement;
  /** Parallax travel in user units at full pointer deflection. */
  reach: number;
}

export interface Scene {
  svg: SVGSVGElement;
  pairs: Pair[];
  fills: SVGPathElement[];
  fillRank: number[];
  strokes: ReturnType<typeof svg.createDrawable>;
  /** When each stroke starts and how long it takes, in ms: back to front. */
  at: number[];
  dur: number[];
  sun: SVGGElement;
  disc: SVGCircleElement;
  birds: SVGGElement[];
  wings: SVGPathElement[];
  /** Wings-down shapes the flap morphs to. */
  flaps: SVGPathElement[];
  layers: Layer[];
}

const BIRD_SIZE = [12, 9, 9, 7, 6.5];
const wingsUp = (s: number): string => `M${-s} ${-s * 0.35} Q${-s * 0.5} ${-s * 0.3} 0 0 Q${s * 0.5} ${-s * 0.3} ${s} ${-s * 0.35}`;
const wingsDown = (s: number): string => `M${-s} ${s * 0.45} Q${-s * 0.5} ${s * 0.1} 0 0 Q${s * 0.5} ${s * 0.1} ${s} ${s * 0.45}`;
const ring = (r: number): string => `M${-r} 0 a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 ${-2 * r} 0`;

let mounts = 0;

export const buildScene = (first: Landscape): Scene => {
  const root = make('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', class: 'll-svg', 'aria-hidden': 'true' });
  const clipId = `ll-clip-${++mounts}`;
  const defs = make('defs', {}, root);
  const clip = make('clipPath', { id: clipId }, defs);
  make('rect', { x: -200, y: -200, width: W + 400, height: LAKE + 200 }, clip);
  const twins = make('g', { class: 'll-twins' }, root);

  const layers: Layer[] = [];
  const layer = (cls: string, reach: number, parent: Element = root): SVGGElement => {
    const el = make('g', { class: cls }, parent);
    layers.push({ el, reach });
    return el;
  };

  const pairs: Pair[] = [];
  const fills: SVGPathElement[] = [];
  const fillRank: number[] = [];
  const strokeEls: SVGPathElement[] = [];
  const at: number[] = [];
  const dur: number[] = [];
  // `slot` is the path's place in Landscape.paths, whatever order the layers are stacked in.
  const morphable = (parent: Element, cls: string, rank: number, slot: number, when?: [number, number]): SVGPathElement => {
    const d = first.paths[slot]!;
    const el = make('path', { class: cls, d }, parent);
    pairs[slot] = { el, tgt: make('path', { d }, twins), rank };
    if (when) {
      strokeEls.push(el);
      at.push(when[0]);
      dur.push(when[1]);
    }
    return el;
  };
  const stroke = (el: SVGPathElement, start: number, length: number): void => {
    strokeEls.push(el);
    at.push(start);
    dur.push(length);
  };

  // Sky: stars, clouds, then the sun (a paper disc under its rings hides what is behind it).
  const sky = layer('ll-sky', 6);
  const cloud0 = RANGES * PER_RANGE + RIPPLES;
  for (let i = 0; i < CLOUDS; i++) morphable(sky, 'll-line ll-cloud', 0, cloud0 + i, [300 + i * 200, 1100]);
  morphable(sky, 'll-stars', 0, cloud0 + CLOUDS);
  const sun = make('g', { class: 'll-sun' }, layer('ll-sunwrap', 9));
  const disc = make('circle', { r: 70, class: 'll-disc' }, sun);
  for (let j = 0; j < 7; j++) {
    const el = make('path', { d: ring((70 * (j + 1)) / 7), class: 'll-line ll-sunring' }, sun);
    stroke(el, j * 110, 900);
  }

  // Lake, below the shore line: a tinted pane that stays put and ripples that drift.
  make('rect', { x: -200, y: LAKE, width: W + 400, height: H - LAKE + 100, class: 'll-lake' }, root);
  const lake = layer('ll-ripples', 56);
  for (let i = 0; i < RIPPLES; i++) {
    morphable(lake, i === 0 ? 'll-line ll-shore' : 'll-line ll-ripple', RANGES + 1, RANGES * PER_RANGE + i, [3000 + i * 70, 900]);
  }

  // Ranges, back to front. Each group is clipped at the shore by the parent.
  const clipped = make('g', { 'clip-path': `url(#${clipId})` }, root);
  const reach = [9, 15, 23, 34, 46];
  for (let k = 0; k < RANGES; k++) {
    const g = layer(`ll-range ll-r${k}`, reach[k]!, clipped);
    const t0 = 500 + k * 480;
    const s0 = k * PER_RANGE;
    fills.push(morphable(g, 'll-fill', k + 1, s0));
    fillRank.push(k);
    morphable(g, 'll-line ll-ridge', k + 1, s0 + 1, [t0, 1500]);
    for (let j = 0; j < CONTOURS; j++) morphable(g, 'll-line ll-contour', k + 1, s0 + 2 + j, [t0 + 200 + j * 140, 1300]);
    morphable(g, 'll-line ll-hatch', k + 1, s0 + 2 + CONTOURS, [t0 + 450, 1700]);
  }

  // Birds: a group each (for position) around a wing path that flaps by morphing.
  const birdLayer = layer('ll-birds', 30);
  const birds: SVGGElement[] = [];
  const wings: SVGPathElement[] = [];
  const flaps: SVGPathElement[] = [];
  for (let i = 0; i < BIRDS; i++) {
    const g = make('g', { class: 'll-bird' }, birdLayer);
    const wing = make('path', { class: 'll-line ll-wing', d: wingsUp(BIRD_SIZE[i]!) }, g);
    flaps.push(make('path', { d: wingsDown(BIRD_SIZE[i]!) }, twins));
    birds.push(g);
    wings.push(wing);
    stroke(wing, 3700 + i * 150, 700);
  }

  const strokes = svg.createDrawable(strokeEls);
  return { svg: root, pairs, fills, fillRank, strokes, at, dur, sun, disc, birds, wings, flaps, layers };
};

/** Write a landscape's paths into either the visible paths or their hidden twins. */
export const paintPaths = (scene: Scene, land: Landscape, into: 'el' | 'tgt'): void => {
  scene.pairs.forEach((p, i) => p[into].setAttribute('d', land.paths[i]!));
};

export const initialLandscape = (seed: number): Landscape => generate(seed, 'dawn');
