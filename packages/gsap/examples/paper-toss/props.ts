// Paper Toss props: the wire bin (back and front halves), the desk fan, the crumpled ball and the wind wisps
import { ART, BIN_H, BIN_R } from './physics.ts';
import { sv } from './art.ts';

const TILT = 0.2;

export interface Bin {
  back: SVGGElement;
  front: SVGGElement;
}

/** Local origin is the middle of the bin's base; the art is ART units per metre. */
export function buildBin(back: SVGGElement, front: SVGGElement): Bin {
  const R = BIN_R * ART;
  const H = BIN_H * ART;
  const r0 = R * 0.72; // the base is narrower than the opening
  const ry = R * TILT;
  const ry0 = r0 * TILT;

  sv('ellipse', { cx: 0, cy: 3, rx: r0 * 1.05, ry: ry0 * 1.1, fill: '#0b1316', 'fill-opacity': 0.4 }, back);
  sv('path', { d: `M${-R} ${-H}L${-r0} 0A${r0} ${ry0} 0 0 0 ${r0} 0L${R} ${-H}Z`, fill: '#1c242a' }, back);
  sv('ellipse', { cx: 0, cy: -H, rx: R, ry, fill: '#10161a' }, back);
  let wires = '';
  for (let i = 1; i < 12; i++) {
    const a = (Math.PI * i) / 12;
    wires += `M${(R * Math.cos(a)).toFixed(1)} ${(-H - ry * Math.sin(a)).toFixed(1)}L${(r0 * Math.cos(a)).toFixed(1)} ${(-ry0 * Math.sin(a)).toFixed(1)}`;
  }
  sv('path', { d: wires, stroke: '#8795a1', 'stroke-width': 1, 'stroke-opacity': 0.45, fill: 'none' }, back);
  sv('path', { d: `M${-R} ${-H}A${R} ${ry} 0 0 1 ${R} ${-H}`, stroke: '#aab6c0', 'stroke-width': 3, fill: 'none', 'stroke-opacity': 0.8 }, back);

  const arc = (rx: number, rr: number, y: number): string => `M${-rx} ${y}A${rx} ${rr} 0 0 0 ${rx} ${y}`;
  sv('path', { d: `M${-R} ${-H}L${-r0} 0A${r0} ${ry0} 0 0 0 ${r0} 0L${R} ${-H}A${R} ${ry} 0 0 1 ${-R} ${-H}Z`, fill: '#b9cad6', 'fill-opacity': 0.1 }, front);
  let fw = '';
  for (let i = 0; i <= 12; i++) {
    const a = (Math.PI * i) / 12;
    fw += `M${(R * Math.cos(a)).toFixed(1)} ${(-H + ry * Math.sin(a)).toFixed(1)}L${(r0 * Math.cos(a)).toFixed(1)} ${(ry0 * Math.sin(a)).toFixed(1)}`;
  }
  sv('path', { d: fw, stroke: '#d3dde5', 'stroke-width': 1.5, fill: 'none', 'stroke-linecap': 'round' }, front);
  for (const f of [0.3, 0.62]) {
    const rr = R + (r0 - R) * f;
    sv('path', { d: arc(rr, rr * TILT, -H * (1 - f)), stroke: '#d3dde5', 'stroke-width': 1.4, fill: 'none' }, front);
  }
  sv('path', { d: arc(r0, ry0, 0), stroke: '#e6eef3', 'stroke-width': 3, fill: 'none' }, front);
  sv('path', { d: arc(R, ry, -H), stroke: '#f1f6f9', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round' }, front);
  sv('path', { d: arc(R * 0.97, ry * 0.97, -H - 1), stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-opacity': 0.8, fill: 'none' }, front);
  return { back, front };
}

export interface Fan {
  root: SVGGElement;
  blades: SVGGElement;
  streamers: SVGGElement;
  ribbons: SVGPathElement[];
}

/** A pedestal fan, origin at its foot, facing +x; the root is mirrored when the wind blows the other way. */
export function buildFan(root: SVGGElement): Fan {
  const HY = -108;
  sv('ellipse', { cx: 0, cy: 2, rx: 36, ry: 8, fill: '#0b1316', 'fill-opacity': 0.4 }, root);
  sv('path', { d: 'M-34 0Q-30 -12 0 -13Q30 -12 34 0Z', fill: '#2c333a' }, root);
  sv('rect', { x: -3.5, y: HY, width: 7, height: -HY - 10, fill: '#93a0aa' }, root);
  const head = sv('g', { transform: `translate(0 ${HY})` }, root);
  sv('circle', { r: 38, fill: '#10161a', 'fill-opacity': 0.55 }, head);
  const blades = sv('g', {}, head);
  for (let i = 0; i < 4; i++) {
    sv('path', { d: 'M0 0C6 -10 20 -30 10 -33C-2 -34 -9 -14 0 0Z', fill: i % 2 ? '#f0a35a' : '#f7c27e', transform: `rotate(${i * 90})` }, blades);
  }
  sv('circle', { r: 6, fill: '#3a424a' }, head);
  sv('circle', { r: 36, fill: 'none', stroke: '#cfd8de', 'stroke-width': 2.4 }, head);
  sv('circle', { r: 21, fill: 'none', stroke: '#cfd8de', 'stroke-width': 1, 'stroke-opacity': 0.8 }, head);
  let spokes = '';
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    spokes += `M0 0L${(36 * Math.cos(a)).toFixed(1)} ${(36 * Math.sin(a)).toFixed(1)}`;
  }
  sv('path', { d: spokes, stroke: '#cfd8de', 'stroke-width': 0.9, 'stroke-opacity': 0.7 }, head);
  // Streamers tied to the front of the cage show which way and how hard it blows
  const streamers = sv('g', { transform: `translate(38 ${HY})` }, root);
  const ribbons = ['#f6d27a', '#ef8a6b', '#8fd1c3'].map((c, i) =>
    sv('path', { d: 'M0 0C12 -7 22 7 36 0S54 -5 60 1', stroke: c, 'stroke-width': 3.2, fill: 'none', 'stroke-linecap': 'round', transform: `translate(0 ${(i - 1) * 11})` }, streamers),
  );
  return { root, blades, streamers, ribbons };
}

export interface BallArt {
  ball: SVGGElement; // translated and scaled to the ball's place
  spin: SVGGElement; // rotates
}

/** A crumpled sheet: a ring of facets in different shades of paper, origin at the centre. */
export function buildBall(ball: SVGGElement): BallArt {
  const spin = sv('g', {}, ball);
  sv('circle', { r: 36, fill: 'transparent' }, ball); // a generous touch target
  const ring = [[-13, -4], [-8, -12], [2, -14.5], [11, -9], [14.5, 1], [9, 11], [-1, 14.5], [-11, 10]];
  const shades = ['#f7f3e8', '#e6dfcd', '#fbf8ef', '#d5ccb6', '#eee8d6', '#cfc6af', '#f3eedf', '#ddd5bf'];
  const c = [1, -1];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]!;
    sv('path', { d: `M${c[0]} ${c[1]}L${p[0]} ${p[1]}L${q[0]} ${q[1]}Z`, fill: shades[i]!, stroke: '#a89f87', 'stroke-width': 0.7, 'stroke-linejoin': 'round' }, spin);
  });
  sv('path', { d: 'M-8 -12L3 4L-11 10M2 -14.5L3 4L14.5 1M3 4L-1 14.5', stroke: '#8b836d', 'stroke-width': 0.6, fill: 'none', 'stroke-opacity': 0.8 }, spin);
  return { ball, spin };
}

/** Short dashes that drift across the room in the wind's direction. */
export function buildWisps(g: SVGGElement, count: number): SVGPathElement[] {
  const out: SVGPathElement[] = [];
  for (let i = 0; i < count; i++) {
    out.push(sv('path', { d: 'M0 0H34M10 6H44', stroke: '#f4efe2', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-opacity': 0.55, fill: 'none' }, g));
  }
  return out;
}
