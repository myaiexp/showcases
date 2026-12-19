// Race Replay: the course line over the map: its bridges, kilometre chips, start/finish line and the trail path
import { MARATHON_KM } from './data.ts';
import { RIVER } from './city.ts';
import { flatten, nearest, spline, svgEl, type Pt } from './geom.ts';

const WAYPOINTS: Pt[] = [
  [150, 100], [300, 80], [390, 160], [500, 120], [620, 70], [760, 120], [890, 190], [890, 330], [900, 450],
  [830, 520], [740, 525], [640, 520], [520, 500], [400, 520], [300, 480], [190, 430], [110, 380], [80, 300],
  [62, 220], [80, 150], [150, 100],
];

export interface Course {
  /** The course line: every runner's MotionPath follows it. */
  path: SVGPathElement;
  /** A copy drawn by DrawSVG up to the leader. */
  trail: SVGPathElement;
  /** Map position at distance fraction `f`. */
  pointAt(f: number): Pt;
}

/** The stretches of the course that cross the river, as flattened point runs. */
function crossings(): Pt[][] {
  const line = flatten(WAYPOINTS, 20);
  const river = flatten(RIVER, 24);
  const runs: Pt[][] = [];
  let run: Pt[] = [];
  for (const p of line) {
    if (nearest(p, river) < 33) run.push(p);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  return runs;
}

function chip(parent: SVGGElement, x: number, y: number, text: string, cls: string): void {
  const g = svgEl('g', { transform: `translate(${x.toFixed(1)},${y.toFixed(1)})` }, parent);
  const inner = svgEl('g', { class: `fixed ${cls}` }, g);
  const w = 6 + text.length * 6.2;
  svgEl('rect', { x: -w / 2, y: -8, width: w, height: 16, rx: 8 }, inner);
  const t = svgEl('text', { y: 0.5, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, inner);
  t.textContent = text;
}

/** Draws the course into `g` and returns its paths and a position lookup. */
export function drawCourse(g: SVGGElement): Course {
  const d = spline(WAYPOINTS);
  svgEl('path', { d, class: 'course-case', fill: 'none' }, g);
  for (const run of crossings()) {
    const deck = 'M' + run.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L');
    svgEl('path', { d: deck, stroke: '#6b6a63', 'stroke-width': 17, fill: 'none', 'stroke-linecap': 'butt' }, g);
    svgEl('path', { d: deck, stroke: '#fffdf5', 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'butt' }, g);
  }
  const path = svgEl('path', { d, class: 'course', fill: 'none' }, g);
  const trail = svgEl('path', { d, class: 'trail', fill: 'none' }, g);
  const len = path.getTotalLength();
  const pointAt = (f: number): Pt => {
    const p = path.getPointAtLength(Math.min(1, Math.max(0, f)) * len);
    return [p.x, p.y];
  };

  // Kilometre chips every 5 km (10s in bold), and the start and finish line
  for (let km = 5; km < MARATHON_KM; km += 5) {
    const [x, y] = pointAt(km / MARATHON_KM);
    chip(g, x, y, `${km}`, km % 10 === 0 ? 'km tens' : 'km');
  }
  const [sx, sy] = pointAt(0);
  const [nx, ny] = pointAt(0.004);
  const ang = (Math.atan2(ny - sy, nx - sx) * 180) / Math.PI;
  const line = svgEl('g', { transform: `translate(${sx.toFixed(1)},${sy.toFixed(1)}) rotate(${ang.toFixed(1)})` }, g);
  const flag = svgEl('g', { class: 'fixed' }, line);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 2; col++) {
      svgEl('rect', { x: -3 + col * 3, y: -9 + row * 3, width: 3, height: 3, fill: (row + col) % 2 ? '#111' : '#fff' }, flag);
    }
  }
  chip(g, sx, sy - 26, 'START · FINISH', 'km tens flag');
  return { path, trail, pointAt };
}
