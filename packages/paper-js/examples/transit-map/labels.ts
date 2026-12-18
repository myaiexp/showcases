// Station labels: each tries eight spots around its station and takes the one that collides least
import paper from 'paper';
import { GROUND, INK } from './names.ts';

export interface LabelJob {
  at: paper.Point;
  /** Unit tangents of the lines through the station; labels prefer the side across them. */
  tangents: paper.Point[];
  text: paper.PointText;
  /** A paper-coloured copy of the text, stroked, drawn beneath it (major stations). */
  halo?: paper.PointText;
  /** Clear distance from the station centre to the label's edge. */
  gap: number;
  major: boolean;
}

const SPOTS: readonly (readonly [number, number])[] = [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1]];

/** Liang-Barsky: does the segment touch the rectangle? */
function segHits(a: paper.Point, b: paper.Point, r: paper.Rectangle): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const edges: [number, number][] = [[-dx, a.x - r.left], [dx, r.right - a.x], [-dy, a.y - r.top], [dy, r.bottom - a.y]];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
  }
  return true;
}

export interface Obstacles {
  /** Every line's corner polyline, in pixels. */
  lines: paper.Point[][];
  /** Half the line width plus its casing: how close a label may come to a line. */
  reach: number;
  /** Rectangles to stay clear of (the legend, other stations' markers). */
  boxes: paper.Rectangle[];
  area: paper.Rectangle;
}

/** Extra distance (px) tried along each direction when the nearest spot is not clear. */
const FAR = [0, 9, 18];

/**
 * Places the jobs in order (interchanges first). Lines, other stations' markers, other labels, the
 * legend and the canvas edge are hard obstacles: a plain station's label that finds no clear spot
 * among eight directions at three distances is dropped. A major station keeps the least bad spot and
 * its halo keeps a line passing under it from cutting the glyphs.
 */
export function placeLabels(jobs: LabelJob[], ob: Obstacles): boolean[] {
  const placed: paper.Rectangle[] = [];
  const inner = ob.area.expand(-4);
  return jobs.map((job) => {
    const { width: w, height: h } = job.text.bounds;
    let best: { cost: number; rect: paper.Rectangle } | null = null;
    for (const far of FAR) {
      for (const [dx, dy] of SPOTS) {
        const diag = dx !== 0 && dy !== 0;
        const gx = (diag ? job.gap * 0.7 : job.gap) + far;
        const cx = job.at.x + dx * (gx + w / 2);
        const cy = job.at.y + dy * ((diag ? job.gap * 0.7 : job.gap) + far + h / 2);
        const rect = new paper.Rectangle(cx - w / 2, cy - h / 2, w, h);
        const fat = rect.expand(ob.reach * 2);
        let cost = far * 0.05;
        if (!inner.contains(rect)) continue;
        for (const b of ob.boxes) if (b.intersects(rect) && !b.contains(job.at)) cost += 100;
        for (const p of placed) if (p.expand(4).intersects(rect)) cost += 100;
        for (const line of ob.lines) {
          for (let i = 1; i < line.length; i++) if (segHits(line[i - 1]!, line[i]!, fat)) cost += 100;
        }
        const len = Math.hypot(dx, dy);
        for (const t of job.tangents) cost += Math.abs((dx * t.x + dy * t.y) / len) * 3;
        if (!best || cost < best.cost) best = { cost, rect };
      }
      if (best && best.cost < 100) break;
    }
    if (!best && job.major) {
      // Nothing fits inside the edge: take the spot above and push it in.
      const c = new paper.Point(
        Math.min(inner.right - w / 2, Math.max(inner.left + w / 2, job.at.x)),
        Math.min(inner.bottom - h / 2, Math.max(inner.top + h / 2, job.at.y - job.gap - h / 2)),
      );
      best = { cost: 100, rect: new paper.Rectangle(c.x - w / 2, c.y - h / 2, w, h) };
    }
    if (!best || (best.cost >= 100 && !job.major)) {
      job.text.remove();
      job.halo?.remove();
      return false;
    }
    job.text.position = best.rect.center;
    if (job.halo) job.halo.position = best.rect.center;
    placed.push(best.rect);
    return true;
  });
}

export function labelText(content: string, size: number, major: boolean): paper.PointText {
  return new paper.PointText({
    content,
    fontFamily: 'Inter',
    fontWeight: major ? '700' : '500',
    fontSize: size,
    fillColor: new paper.Color(INK),
    justification: 'center',
  });
}

export function labelHalo(text: paper.PointText): paper.PointText {
  const halo = text.clone({ insert: false });
  halo.set({ fillColor: new paper.Color(GROUND), strokeColor: new paper.Color(GROUND), strokeWidth: 4, strokeJoin: 'round' });
  return halo;
}
