// Place names set along paths with PathText: the island on an inland contour, the river on its course
import paper from 'paper';
import { INK, PAPER } from './palette.ts';
import type { Island } from './island.ts';

export interface TextLook {
  size: number;
  color: string;
  family?: 'Lora' | 'Inter';
  italic?: boolean;
  weight?: number;
  /** A paper-coloured outline drawn under the letters so they read over lines. */
  halo?: boolean;
}

/** Text running along the polyline `points` (smoothed), with an optional halo copy beneath it. */
export function lay(into: paper.Group, points: paper.Point[], content: string, look: TextLook): paper.Group {
  const g = new paper.Group();
  const make = (haloed: boolean): void => {
    const path = new paper.Path({ segments: points, insert: false });
    path.smooth({ type: 'catmull-rom' });
    g.addChild(path);
    const text = new paper.PathText({ textPath: path, content });
    text.fontFamily = look.family ?? 'Lora';
    text.fontSize = look.size;
    text.fontWeight = look.weight ?? 400;
    text.fontStyle = look.italic === false ? 'normal' : 'italic';
    text.fillColor = new paper.Color(haloed ? PAPER : look.color);
    if (haloed) {
      text.strokeColor = new paper.Color(PAPER);
      text.strokeWidth = look.size * 0.3;
      text.strokeJoin = 'round';
      text.opacity = 0.85;
    }
    g.addChild(text);
  };
  if (look.halo) make(true);
  make(false);
  into.addChild(g);
  return g;
}

/** `length` units of `path` centred on `at` (an offset), as points, wrapping on closed paths. */
export function arc(path: paper.Path, at: number, length: number, step = 6): paper.Point[] {
  const total = path.length;
  const out: paper.Point[] = [];
  const n = Math.max(3, Math.ceil(length / step));
  for (let i = 0; i <= n; i++) {
    let d = at - length / 2 + (length * i) / n;
    if (path.closed) d = ((d % total) + total) % total;
    else d = Math.min(Math.max(d, 0), total);
    const p = path.getPointAt(d);
    if (p) out.push(p);
  }
  return out;
}

/** The offset on a path where it is highest on the page. */
function topmost(path: paper.Path): number {
  let best = 0;
  let y = Infinity;
  const n = 80;
  for (let i = 0; i < n; i++) {
    const d = (path.length * i) / n;
    const p = path.getPointAt(d);
    if (p && p.y < y) {
      y = p.y;
      best = d;
    }
  }
  return best;
}

/** Points along a path in reading order: left to right, so the letters stand up. */
function reading(points: paper.Point[]): paper.Point[] {
  const first = points[0];
  const last = points[points.length - 1];
  return first && last && last.x < first.x ? [...points].reverse() : points;
}

const textLength = (content: string, size: number): number => content.length * size * 0.56;

/** The island's name along the inland contour and the river's along its course. */
export function addLabels(into: paper.Group, island: Island, rings: paper.Path[]): void {
  const size = 21;
  const title = island.name;
  const ringPath = rings[1] ?? rings[0] ?? island.coast;
  const need = textLength(title, size) * 1.25;
  if (ringPath.length > need) {
    lay(into, reading(arc(ringPath, topmost(ringPath), need)), title, { size, color: INK, halo: true });
  }
  const river = island.river;
  if (river) {
    const size2 = 12;
    const span = Math.min(river.length * 0.8, textLength(island.riverName, size2) * 1.3);
    const pts = reading(arc(river, river.length * 0.5, span, 5));
    // Letters stand on the upper side of the stream: nudge the line below them.
    lay(into, pts.map((p) => p.add(new paper.Point(0, 1))), island.riverName, { size: size2, color: '#254d68', halo: true });
  }
}
