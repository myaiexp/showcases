// Race Replay: the illustrated city drawn in code: blocks, parks, the river, the harbour and its landmarks
import { seeded } from '@/random.ts';
import { spline, svgEl, type Pt } from './geom.ts';

/** The river's centre line, from the west edge down to the harbour. */
export const RIVER: Pt[] = [
  [-320, 230], [-60, 250], [140, 330], [330, 310], [480, 240], [600, 300], [680, 400], [730, 500], [770, 650],
];

const COAST: Pt[] = [
  [-320, 610], [-100, 590], [150, 600], [380, 585], [560, 598], [640, 585], [790, 592], [900, 565], [1050, 590], [1320, 572],
];

/** Land cells fill three tones so the grid reads as streets and blocks, not a pattern. */
function blocks(g: SVGGElement): void {
  const rand = seeded(7);
  const tones = ['#ddd5c0', '#d6cdb6', '#e2dcc9'];
  const paths = tones.map(() => '');
  const step = 70;
  for (let y = -330; y < 940; y += step) {
    for (let x = -480; x < 1480; x += step) {
      const r = rand();
      if (r < 0.05) continue;
      const w = 52 + rand() * 10;
      const h = 52 + rand() * 10;
      const i = Math.floor(rand() * 3);
      paths[i] += `M${x},${y}h${w}v${h}h${-w}Z`;
    }
  }
  tones.forEach((fill, i) => svgEl('path', { d: paths[i]!, fill }, g));
}

function trees(g: SVGGElement, cx: number, cy: number, rx: number, ry: number, seed: number): void {
  const rand = seeded(seed);
  let d = '';
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const k = Math.sqrt(rand()) * 0.8;
    const x = cx + Math.cos(a) * rx * k;
    const y = cy + Math.sin(a) * ry * k;
    const r = 4 + rand() * 4;
    d += `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;
  }
  svgEl('path', { d, fill: '#8fba7a', opacity: 0.85 }, g);
}

function park(g: SVGGElement, cx: number, cy: number, rx: number, ry: number, seed: number): void {
  const pts: Pt[] = [];
  const rand = seeded(seed);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const k = 0.86 + rand() * 0.26;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  svgEl('path', { d: spline(pts, true), fill: '#bcd6a2', stroke: '#a8c78d', 'stroke-width': 3 }, g);
  trees(g, cx, cy, rx, ry, seed + 3);
}

function label(g: SVGGElement, text: string, x: number, y: number, rot = 0, cls = 'lbl'): void {
  const t = svgEl('text', { x, y, class: cls, transform: `rotate(${rot} ${x} ${y})`, 'text-anchor': 'middle' }, g);
  t.textContent = text;
}

function stadium(g: SVGGElement): void {
  svgEl('ellipse', { cx: 100, cy: 96, rx: 52, ry: 32, fill: '#c9c2ad', stroke: '#8d8672', 'stroke-width': 3 }, g);
  svgEl('ellipse', { cx: 100, cy: 96, rx: 38, ry: 20, fill: '#a9cf8e', stroke: '#e8e2cf', 'stroke-width': 4 }, g);
  svgEl('ellipse', { cx: 100, cy: 96, rx: 20, ry: 8, fill: 'none', stroke: '#d8e7c9', 'stroke-width': 1.5 }, g);
  label(g, 'NORTHGATE STADIUM', 100, 145, 0, 'lbl lm');
}

function townHall(g: SVGGElement): void {
  svgEl('rect', { x: 520, y: 170, width: 52, height: 26, fill: '#b9ae96', stroke: '#8d8672', 'stroke-width': 2 }, g);
  svgEl('rect', { x: 539, y: 140, width: 14, height: 34, fill: '#c9bfa6', stroke: '#8d8672', 'stroke-width': 2 }, g);
  svgEl('path', { d: 'M537,141L546,118L555,141Z', fill: '#9b4a3c' }, g);
  svgEl('circle', { cx: 546, cy: 152, r: 4, fill: '#f3efe3', stroke: '#8d8672' }, g);
  label(g, 'TOWN HALL', 546, 212, 0, 'lbl lm');
}

function cathedral(g: SVGGElement): void {
  svgEl('rect', { x: 200, y: 186, width: 62, height: 30, fill: '#cfc5ac', stroke: '#8d8672', 'stroke-width': 2 }, g);
  svgEl('circle', { cx: 218, cy: 184, r: 13, fill: '#6f9a8c', stroke: '#4e7468', 'stroke-width': 2 }, g);
  svgEl('circle', { cx: 246, cy: 188, r: 9, fill: '#6f9a8c', stroke: '#4e7468', 'stroke-width': 2 }, g);
  svgEl('path', { d: 'M218,171v-12M213,165h10', stroke: '#8d8672', 'stroke-width': 2 }, g);
  label(g, 'ST. ELIAS', 231, 236, 0, 'lbl lm');
}

function harbour(g: SVGGElement): void {
  const sea = spline(COAST) + 'L1420,950L-420,950Z';
  svgEl('path', { d: sea, fill: '#8fbfd3' }, g);
  svgEl('path', { d: spline(COAST), fill: 'none', stroke: '#f3efe3', 'stroke-width': 12, 'stroke-linejoin': 'round' }, g);
  let piers = '';
  for (const x of [230, 330, 470, 600, 980]) piers += `M${x},590v38`;
  svgEl('path', { d: piers, stroke: '#e6dfcb', 'stroke-width': 10, fill: 'none' }, g);
  // Two quay cranes and a lighthouse
  svgEl('path', { d: 'M395,584v-42h26M395,548l26-8M421,540v18', stroke: '#c0392b', 'stroke-width': 3, fill: 'none' }, g);
  svgEl('path', { d: 'M450,586v-34h22M450,556l22-6M472,550v14', stroke: '#c0392b', 'stroke-width': 3, fill: 'none' }, g);
  svgEl('path', { d: 'M944,570l4-34h10l4,34Z', fill: '#f3efe3', stroke: '#8d8672', 'stroke-width': 2 }, g);
  svgEl('path', { d: 'M947,552h16l-1.5,9h-13Z', fill: '#d9482b' }, g);
  svgEl('path', { d: 'M949,536l10,0l-5,-10Z', fill: '#6b6a63' }, g);
  svgEl('circle', { cx: 954, cy: 531, r: 2.6, fill: '#ffd23f' }, g);
  label(g, 'HARBOUR', 540, 622, 0, 'lbl water');
  label(g, 'FIRTH LIGHT', 954, 596, 0, 'lbl lm');
}

/** A decorative bridge across the river at fraction `at` of its length. */
function bridge(g: SVGGElement, river: SVGPathElement, at: number): void {
  const len = river.getTotalLength();
  const a = river.getPointAtLength(len * at - 2);
  const b = river.getPointAtLength(len * at + 2);
  const p = river.getPointAtLength(len * at);
  const ang = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
  const dx = Math.cos(ang) * 32;
  const dy = Math.sin(ang) * 32;
  const d = `M${p.x - dx},${p.y - dy}L${p.x + dx},${p.y + dy}`;
  svgEl('path', { d, stroke: '#8d8672', 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'butt' }, g);
  svgEl('path', { d, stroke: '#fffdf5', 'stroke-width': 7, fill: 'none' }, g);
}

/** Draws the whole city into `g` (a group in map units, about -400..1400 by -300..900). */
export function drawCity(g: SVGGElement): void {
  svgEl('rect', { x: -600, y: -500, width: 2200, height: 1500, fill: '#e9e4d4' }, g);
  const grid = svgEl('g', { transform: 'rotate(-6 500 300)' }, g);
  blocks(grid);

  svgEl('path', {
    d: spline([[-320, 70], [300, 150], [800, 60], [1320, 190]]),
    stroke: '#f7f3e6', 'stroke-width': 9, fill: 'none',
  }, g);
  svgEl('path', {
    d: spline([[-320, 470], [200, 520], [520, 440], [820, 380], [1320, 330]]),
    stroke: '#f7f3e6', 'stroke-width': 9, fill: 'none',
  }, g);

  park(g, 690, 210, 86, 58, 11);
  park(g, 315, 440, 78, 52, 23);
  park(g, 575, 438, 50, 40, 37);

  const riverD = spline(RIVER);
  svgEl('path', { d: riverD, stroke: '#f3efe3', 'stroke-width': 58, fill: 'none', 'stroke-linecap': 'round' }, g);
  const water = svgEl('path', { d: riverD, stroke: '#8fbfd3', 'stroke-width': 46, fill: 'none', 'stroke-linecap': 'round' }, g);
  svgEl('path', { d: riverD, stroke: '#b4d6e4', 'stroke-width': 3, 'stroke-dasharray': '24 38', fill: 'none' }, g);
  harbour(g);
  bridge(g, water, 0.2);
  bridge(g, water, 0.46);
  bridge(g, water, 0.74);

  stadium(g);
  townHall(g);
  cathedral(g);
  label(g, 'ALDER PARK', 690, 214, 0, 'lbl lm');
  label(g, 'OLD TOWN', 410, 205, 0, 'lbl');
  label(g, 'SOUTH BANK', 250, 400, -4, 'lbl');
  label(g, 'SIRKA RIVER', 235, 326, -2, 'lbl water');
}
