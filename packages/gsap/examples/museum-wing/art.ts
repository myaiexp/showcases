// Museum Wing art: five seeded SVG generators, one per movement family
import type { Kind } from './data.ts';

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

/** mulberry32: a small seeded generator, so a seed always paints the same picture */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Attrs = Record<string, string | number>;
const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs, parent?: Element): SVGElementTagNameMap[K] => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.append(e);
  return e;
};
const f = (n: number): string => n.toFixed(1);
const pick = <T>(r: () => number, xs: T[]): T => xs[Math.floor(r() * xs.length)] as T;

function gradient(svg: SVGSVGElement, id: string, top: string, bottom: string): string {
  const defs = svg.querySelector('defs') ?? el('defs', {}, svg);
  const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': top }, g);
  el('stop', { offset: 1, 'stop-color': bottom }, g);
  return `url(#${id})`;
}

/** Colour field: soft stacked rectangles whose edges breathe */
function fields(svg: SVGSVGElement, w: number, r: () => number, p: string[], id: string): void {
  el('rect', { width: w, height: 100, fill: p[3] ?? '#eee' }, svg);
  const n = 3;
  let y = 4 + r() * 4;
  for (let i = 0; i < n; i++) {
    const h = i === n - 1 ? 96 - y : 18 + r() * 26;
    const c = p[i] ?? '#000';
    const x = 5 + r() * 4;
    el('rect', { x, y, width: w - 2 * x + r() * 2, height: h, rx: 1.5 + r() * 2, fill: gradient(svg, `${id}f${i}`, c, p[(i + 1) % 3] ?? c), opacity: 0.94 }, svg);
    y += h * (0.78 + r() * 0.1);
  }
  el('rect', { x: 0, y: 70 + r() * 10, width: w, height: 1 + r() * 1.4, fill: p[3] ?? '#fff', opacity: 0.55 }, svg);
}

/** Bauhaus geometry: a grid of circles, wedges and bars */
function bauhaus(svg: SVGSVGElement, w: number, r: () => number, p: string[]): void {
  el('rect', { width: w, height: 100, fill: p[0] ?? '#eee' }, svg);
  const cols = w < 90 ? 3 : w > 115 ? 5 : 4;
  const rows = w < 90 ? 4 : 4;
  const cw = w / cols;
  const ch = 100 / rows;
  const ink = (): string => pick(r, p.slice(1));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = i * cw;
      const y = j * ch;
      const s = Math.min(cw, ch);
      const kind = Math.floor(r() * 6);
      if (kind === 0) el('circle', { cx: x + cw / 2, cy: y + ch / 2, r: s * 0.42, fill: ink() }, svg);
      else if (kind === 1) el('path', { d: `M${f(x)} ${f(y + ch)} L${f(x)} ${f(y)} A${f(cw)} ${f(ch)} 0 0 1 ${f(x + cw)} ${f(y + ch)} Z`, fill: ink() }, svg);
      else if (kind === 2) el('path', { d: `M${f(x)} ${f(y + ch)} L${f(x + cw / 2)} ${f(y)} L${f(x + cw)} ${f(y + ch)} Z`, fill: ink() }, svg);
      else if (kind === 3) el('rect', { x: x + cw * 0.12, y: y + ch * 0.4, width: cw * 0.76, height: ch * 0.2, fill: ink() }, svg);
      else if (kind === 4) {
        el('rect', { x: x + 1, y: y + 1, width: cw - 2, height: ch - 2, fill: ink() }, svg);
        el('circle', { cx: x + cw / 2, cy: y + ch / 2, r: s * 0.24, fill: p[0] ?? '#eee' }, svg);
      }
    }
  }
  el('rect', { x: 1.2, y: 1.2, width: w - 2.4, height: 97.6, fill: 'none', stroke: p[4] ?? '#111', 'stroke-width': 1.4 }, svg);
}

/** Op art: ruled lines that swell around an invisible lens */
function waves(svg: SVGSVGElement, w: number, r: () => number, p: string[]): void {
  el('rect', { width: w, height: 100, fill: p[0] ?? '#000' }, svg);
  const cx = w * (0.35 + r() * 0.3);
  const cy = 38 + r() * 24;
  const spread = 380 + r() * 260;
  const amp = 9 + r() * 7;
  const lines = 34;
  for (let i = 0; i < lines; i++) {
    const y0 = 3 + (94 * i) / (lines - 1);
    let d = '';
    for (let x = -2; x <= w + 2; x += 3) {
      const dx = x - cx;
      const dy = y0 - cy;
      const bump = Math.exp(-(dx * dx * 0.9 + dy * dy * 1.6) / spread);
      const y = y0 - amp * bump * Math.sign(dy || 1) * 1.1 + Math.sin(x * 0.28 + i * 0.35) * bump * 2.4;
      d += `${d ? 'L' : 'M'}${f(x)} ${f(y)}`;
    }
    const hot = i % 7 === 3;
    el('path', { d, fill: 'none', stroke: hot ? (p[2] ?? '#d00') : (p[1] ?? '#fff'), 'stroke-width': hot ? 0.9 : i % 2 ? 0.6 : 1.1, 'stroke-linecap': 'round' }, svg);
  }
}

/** Layered hills: a sky, a low sun and ridges that darken toward the viewer */
function hills(svg: SVGSVGElement, w: number, r: () => number, p: string[], id: string): void {
  el('rect', { width: w, height: 100, fill: gradient(svg, `${id}s`, p[0] ?? '#fff', p[1] ?? '#ddd') }, svg);
  el('circle', { cx: w * (0.2 + r() * 0.6), cy: 30 + r() * 10, r: 7 + r() * 5, fill: '#fff6dc', opacity: 0.85 }, svg);
  const ridges = p.length - 2;
  for (let k = 0; k < ridges; k++) {
    const base = 38 + (k / ridges) * 50 + r() * 4;
    const a1 = 3 + r() * 5;
    const a2 = 1.5 + r() * 2.5;
    const f1 = 0.04 + r() * 0.05;
    const f2 = 0.11 + r() * 0.1;
    const ph1 = r() * 6.3;
    const ph2 = r() * 6.3;
    let d = `M-2 102`;
    for (let x = -2; x <= w + 2; x += 3) d += `L${f(x)} ${f(base + Math.sin(x * f1 + ph1) * a1 + Math.sin(x * f2 + ph2) * a2)}`;
    d += `L${f(w + 2)} 102Z`;
    el('path', { d, fill: p[k + 2] ?? '#222' }, svg);
  }
}

/** Constellation: rings and discs joined by a faint thread */
function stars(svg: SVGSVGElement, w: number, r: () => number, p: string[]): void {
  el('rect', { width: w, height: 100, fill: p[0] ?? '#000' }, svg);
  const pts = Array.from({ length: 11 }, () => ({ x: 8 + r() * (w - 16), y: 8 + r() * 84, r: 2.5 + r() * r() * 14, c: pick(r, p.slice(1)), solid: r() < 0.4 }));
  pts.sort((a, b) => a.x - b.x);
  let d = '';
  pts.forEach((q, i) => (d += `${i ? 'L' : 'M'}${f(q.x)} ${f(q.y)}`));
  el('path', { d, fill: 'none', stroke: p[1] ?? '#fff', 'stroke-width': 0.35, opacity: 0.7 }, svg);
  for (const q of pts) {
    if (q.solid) el('circle', { cx: q.x, cy: q.y, r: q.r, fill: q.c, opacity: 0.88 }, svg);
    else el('circle', { cx: q.x, cy: q.y, r: q.r, fill: 'none', stroke: q.c, 'stroke-width': 0.9 }, svg);
    el('circle', { cx: q.x, cy: q.y, r: 0.7, fill: p[1] ?? '#fff' }, svg);
  }
}

/** Paints one picture; its viewBox is 100 tall and 100 * ar wide */
export function paint(kind: Kind, seed: number, ar: number, palette: string[]): SVGSVGElement {
  const w = 100 * ar;
  const id = `mw${uid++}`;
  const svg = el('svg', { viewBox: `0 0 ${f(w)} 100`, preserveAspectRatio: 'xMidYMid slice', role: 'img' });
  svg.setAttribute('aria-hidden', 'true');
  const r = rng(seed);
  if (kind === 'fields') fields(svg, w, r, palette, id);
  else if (kind === 'bauhaus') bauhaus(svg, w, r, palette);
  else if (kind === 'waves') waves(svg, w, r, palette);
  else if (kind === 'hills') hills(svg, w, r, palette, id);
  else stars(svg, w, r, palette);
  return svg;
}
