// Orrery scene: builds the SVG (gears, engraved plate, orbits, bodies, year dial) and lays it out for a stage size
import { MONTHS, PLANETS, REACH, TRAINS, type Planet } from './data.ts';
import { circlePath, gearPath, orbitPath, tickRing } from './geometry.ts';

const NS = 'http://www.w3.org/2000/svg';

export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  parent?: Element,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent?.append(node);
  return node;
}

export interface GearPart {
  outer: SVGGElement; // placed and scaled by layout
  spin: SVGGElement; // turned by the drive
  teeth: number;
  angle: number;
  train: number;
  first: boolean;
  rot0: number; // meshing phase, degrees, set by layout
}
export interface Body {
  data: Planet;
  g: SVGGElement; // carried along the orbit by the drive
  track: SVGPathElement; // the invisible path the planet rides
  ring: SVGPathElement; // the visible engraved orbit
  hit: SVGCircleElement;
  moon?: { g: SVGGElement; track: SVGPathElement; ring: SVGPathElement };
}
export interface Scene {
  svg: SVGSVGElement;
  world: SVGGElement;
  gears: GearPart[];
  bodies: Body[];
  sunRays: SVGGElement;
  hand: SVGGElement;
  dial: SVGGElement;
  dialYear: SVGTextElement;
  rings: SVGPathElement[]; // every engraved orbit, for the drawing intro
}
export interface Metrics {
  ox: number; // screen centre of the orrery
  oy: number;
  s0: number; // world-to-screen scale at rest
  dial: { x: number; y: number; r: number };
}

function addDefs(svg: SVGSVGElement): void {
  const defs = svgEl('defs', {}, svg);
  const grad = (id: string, stops: [number, string][], attrs: Record<string, string | number>, tag: 'radialGradient' | 'linearGradient'): void => {
    const g = svgEl(tag, { id: `orr-${id}`, ...attrs }, defs);
    for (const [o, c] of stops) svgEl('stop', { offset: o, 'stop-color': c }, g);
  };
  grad('brass', [[0, '#f0d58a'], [0.5, '#b8903f'], [1, '#6e5122']], { x1: 0, y1: 0, x2: 1, y2: 1 }, 'linearGradient');
  grad('plate', [[0, '#2c2016'], [0.7, '#1c140d'], [1, '#120c07']], { cx: 0.5, cy: 0.5, r: 0.5 }, 'radialGradient');
  grad('sun', [[0, '#fff6cf'], [0.45, '#f2c25a'], [1, '#b8741d']], { cx: 0.4, cy: 0.38, r: 0.7 }, 'radialGradient');
  grad('glow', [[0, 'rgba(255,214,120,0.42)'], [1, 'rgba(255,214,120,0)']], { cx: 0.5, cy: 0.5, r: 0.5 }, 'radialGradient');
  for (const p of PLANETS) {
    grad(p.id, [[0, p.tone[0]], [0.5, p.tone[1]], [1, p.tone[2]]], { cx: 0.35, cy: 0.32, r: 0.8 }, 'radialGradient');
  }
}

function buildGears(parent: SVGGElement): GearPart[] {
  const parts: GearPart[] = [];
  TRAINS.forEach((train, ti) => {
    train.gears.forEach((spec, gi) => {
      const outer = svgEl('g', { class: 'gear' }, parent);
      const spin = svgEl('g', {}, outer);
      svgEl('path', { d: gearPath(spec.teeth), fill: 'url(#orr-brass)', 'fill-rule': 'evenodd', class: 'gear-body' }, spin);
      svgEl('circle', { r: spec.teeth * 0.09 + 1.2, class: 'gear-hub' }, spin);
      parts.push({ outer, spin, teeth: spec.teeth, angle: spec.angle, train: ti, first: gi === 0, rot0: 0 });
    });
  });
  return parts;
}

function buildBody(world: SVGGElement, p: Planet): Body {
  const orbit = svgEl('g', { transform: `rotate(${p.rot})` }, world);
  const ring = svgEl('path', { d: orbitPath(p.a, p.e), class: 'orbit' }, orbit);
  svgEl('path', { d: orbitPath(p.a, p.e, 5), class: 'orbit-fine' }, orbit);
  const track = svgEl('path', { d: orbitPath(p.a, p.e), fill: 'none', stroke: 'none' }, orbit);
  const g = svgEl('g', { class: 'planet', 'data-planet': p.id }, orbit);
  let moon: Body['moon'];
  if (p.moon) {
    const mg = svgEl('g', { class: 'moon-orbit' }, g);
    const mring = svgEl('path', { d: circlePath(p.moon.a), class: 'orbit moon-ring' }, mg);
    const mtrack = svgEl('path', { d: circlePath(p.moon.a), fill: 'none', stroke: 'none' }, mg);
    svgEl('circle', { r: p.moon.r, class: 'moon' }, mg);
    moon = { g: mg, track: mtrack, ring: mring };
  }
  if (p.ring) svgEl('ellipse', { rx: p.r * 2.1, ry: p.r * 0.62, transform: 'rotate(-18)', class: 'saturn-ring' }, g);
  svgEl('circle', { r: p.r, fill: `url(#orr-${p.id})`, class: 'body' }, g);
  svgEl('circle', { r: p.r * 0.22, cx: -p.r * 0.38, cy: -p.r * 0.4, class: 'gleam' }, g);
  const hit = svgEl('circle', { r: p.r + 8, class: 'hit' }, g);
  return { data: p, g, track, ring, hit, moon };
}

function buildDial(ui: SVGGElement): { dial: SVGGElement; hand: SVGGElement; year: SVGTextElement } {
  const dial = svgEl('g', { class: 'dial' }, ui);
  svgEl('circle', { r: 100, fill: 'url(#orr-brass)' }, dial);
  svgEl('circle', { r: 91, class: 'dial-face' }, dial);
  svgEl('path', { d: tickRing(88, 60, 5, 10, 5), class: 'engrave' }, dial);
  MONTHS.forEach((m, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2 + Math.PI / 12;
    const t = svgEl('text', { x: Math.cos(a) * 68, y: Math.sin(a) * 68 + 6, class: 'month' }, dial);
    t.textContent = m;
  });
  svgEl('circle', { r: 50, class: 'engrave-ring' }, dial);
  const year = svgEl('text', { x: 0, y: 30, class: 'dial-year' }, dial);
  const hand = svgEl('g', { class: 'hand' }, dial);
  svgEl('path', { d: 'M-4 14L0 -84L4 14Z', fill: 'url(#orr-brass)', class: 'hand-blade' }, hand);
  svgEl('circle', { cy: 14, r: 7, class: 'hand-tail' }, hand);
  svgEl('circle', { r: 8, fill: 'url(#orr-brass)', class: 'hand-boss' }, dial);
  return { dial, hand, year };
}

export function buildScene(host: HTMLElement): Scene {
  const svg = svgEl('svg', { class: 'orrery', role: 'img', 'aria-label': 'A brass orrery: six planets on elliptical orbits, driven by a gear train' }, host);
  addDefs(svg);
  const back = svgEl('g', { class: 'gears' }, svg);
  const gears = buildGears(back);
  const world = svgEl('g', { class: 'world' }, svg);
  svgEl('circle', { r: REACH + 24, fill: 'url(#orr-plate)', class: 'disc' }, world);
  svgEl('circle', { r: REACH + 24, class: 'disc-rim' }, world);
  svgEl('path', { d: tickRing(REACH, 240, 10, 18, 9), class: 'engrave' }, world);
  svgEl('circle', { r: REACH - 22, class: 'engrave-ring' }, world);
  const bodies = PLANETS.map(p => buildBody(world, p));
  svgEl('circle', { r: 90, fill: 'url(#orr-glow)', class: 'sun-glow' }, world);
  const sun = svgEl('g', { class: 'sun' }, world);
  const sunRays = svgEl('g', { class: 'sun-rays' }, sun);
  svgEl('path', { d: tickRing(34, 24, 1, 14, 14), class: 'rays' }, sunRays);
  svgEl('circle', { r: 24, fill: 'url(#orr-sun)', class: 'sun-body' }, sun);
  const ui = svgEl('g', { class: 'ui' }, svg);
  const { dial, hand, year } = buildDial(ui);
  return { svg, world, gears, bodies, sunRays, hand, dial, dialYear: year, rings: bodies.map(b => b.ring) };
}

/** Sizes the SVG to the stage, places the gear trains (meshing) and the dial, and returns the orrery's frame. */
export function layout(scene: Scene, w: number, h: number, preview: boolean): Metrics {
  const m = Math.min(w, h);
  scene.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const top = preview ? 6 : 34;
  const bottom = preview ? 6 : 52;
  const avail = Math.min(w - 12, h - top - bottom);
  const mod = m / 95;
  const pos: [number, number][] = [];
  scene.gears.forEach((g, i) => {
    const train = TRAINS[g.train]!;
    const prev = scene.gears[i - 1];
    if (g.first || !prev) {
      pos[i] = [train.anchor[0] * w, train.anchor[1] * h];
      g.rot0 = 0;
    } else {
      const phi = (g.angle * Math.PI) / 180;
      const dist = ((prev.teeth + g.teeth) / 2) * mod;
      const [px, py] = pos[i - 1]!;
      pos[i] = [px + Math.cos(phi) * dist, py + Math.sin(phi) * dist];
      // Tooth of the previous gear at the contact point meets a gap on this one
      const pp = (Math.PI * 2) / prev.teeth;
      const p = (Math.PI * 2) / g.teeth;
      const u = (((phi - (prev.rot0 * Math.PI) / 180) / pp) % 1 + 1) % 1;
      g.rot0 = ((phi + Math.PI - p * (0.5 - u)) * 180) / Math.PI;
    }
    const [x, y] = pos[i]!;
    g.outer.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${mod.toFixed(3)})`);
  });
  const dr = Math.max(30, Math.min(78, m * 0.11));
  const dial = { x: w - dr - 12, y: h - dr - (preview ? 12 : 58), r: dr };
  scene.dial.setAttribute('transform', `translate(${dial.x} ${dial.y}) scale(${dr / 100})`);
  return { ox: w / 2, oy: top + avail / 2, s0: avail / 2 / (REACH + 30), dial };
}
