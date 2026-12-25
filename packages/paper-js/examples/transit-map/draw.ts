// Drawing pieces: rounded-corner line paths with casings, station ticks, interchange capsules, chips
import paper from 'paper';
import { combine } from '../../shared/combine.ts';
import type { Line, Node } from './city.ts';
import { INK } from './names.ts';

export interface Frame {
  ox: number;
  oy: number;
  cell: number;
}

export const px = (f: Frame, n: Node): paper.Point => new paper.Point(f.ox + n.x * f.cell, f.oy + n.y * f.cell);
export const lineWidth = (f: Frame): number => Math.min(8, Math.max(5, f.cell * 0.14));

/** The points where a line changes heading, plus its two ends. */
export function corners(nodes: Node[]): Node[] {
  return nodes.filter((n, i) => {
    const a = nodes[i - 1];
    const b = nodes[i + 1];
    return !a || !b || n.x - a.x !== b.x - n.x || n.y - a.y !== b.y - n.y;
  });
}

/**
 * A polyline with rounded corners. At each corner it runs to the point `radius` before it, then
 * `arcTowards()` the point `radius` after it: the two tangent lengths are equal, so the arc
 * arrives tangent to the second leg. `radius` shrinks where a leg is too short to hold two.
 */
export function roundedPath(pts: paper.Point[], radius: number): paper.Path {
  const path = new paper.Path();
  path.moveTo(pts[0]!);
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1]!;
    const c = pts[i]!;
    const b = pts[i + 1]!;
    const room = (len: number, end: boolean): number => (end ? len : len / 2);
    const r = Math.min(radius, room(a.getDistance(c), i === 1), room(c.getDistance(b), i === pts.length - 2));
    const before = c.add(a.subtract(c).normalize(r));
    const after = c.add(b.subtract(c).normalize(r));
    const tip = path.lastSegment!.point;
    if (tip.getDistance(before) > 0.01) path.lineTo(before);
    path.arcTowards(after);
  }
  path.lineTo(pts[pts.length - 1]!);
  return path;
}

export interface Drawn {
  group: paper.Group;
  /** The coloured centre stroke: what stations and the train measure along. */
  centre: paper.Path;
  pts: paper.Point[];
}

/** One line: a white casing beneath the coloured stroke, dashed while it is under construction. */
export function drawLine(line: Line, f: Frame): Drawn {
  const w = lineWidth(f);
  const pts = corners(line.nodes).map((n) => px(f, n));
  const centre = roundedPath(pts, f.cell * 0.55);
  centre.set({ strokeColor: new paper.Color(line.color), strokeWidth: w, strokeCap: 'round', strokeJoin: 'round' });
  const casing = centre.clone({ insert: false });
  casing.set({ strokeColor: new paper.Color('#ffffff'), strokeWidth: w + 5 });
  if (line.building) {
    centre.dashArray = [w * 1.5, w * 1.1];
    centre.strokeCap = 'butt';
  }
  const group = new paper.Group([casing, centre]);
  addChip(group, line, centre, w);
  return { group, centre, pts };
}

/** A numbered chip just beyond each end of the line. */
function addChip(group: paper.Group, line: Line, centre: paper.Path, w: number): void {
  if (line.building) return;
  for (const end of [0, centre.length]) {
    const t = centre.getTangentAt(end);
    const out = end === 0 ? t.multiply(-1) : t;
    const at = centre.getPointAt(end).add(out.multiply(w * 1.9 + 4));
    const chip = new paper.Path.Rectangle({
      center: at,
      size: 16,
      radius: 4.5,
      fillColor: new paper.Color(line.color),
      strokeColor: new paper.Color('#ffffff'),
      strokeWidth: 2,
    });
    const text = new paper.PointText({ content: line.chip, fontFamily: 'Inter', fontWeight: '800', fontSize: 10, fillColor: new paper.Color('#ffffff'), justification: 'center' });
    text.position = at;
    group.addChildren([chip, text]);
  }
}

/** A tick across the line at a plain station. */
export function tick(at: paper.Point, tangent: paper.Point, w: number): paper.Path {
  const n = tangent.rotate(90, new paper.Point(0, 0)).normalize(w / 2 + 3.5);
  return new paper.Path.Line({ from: at.subtract(n), to: at.add(n), strokeColor: new paper.Color(INK), strokeWidth: 3, strokeCap: 'butt' });
}

/** An interchange capsule: two circles and the rectangle between them, united into one outline. */
export function capsule(at: paper.Point, angle: number, lines: number, w: number): paper.PathItem {
  const rc = w * 0.85 + 2;
  const d = w * 0.5 * lines + 1;
  const arm = new paper.Point({ length: d, angle });
  const a = new paper.Path.Circle({ center: at.add(arm), radius: rc, insert: false });
  const b = new paper.Path.Circle({ center: at.subtract(arm), radius: rc, insert: false });
  const bar = new paper.Path.Rectangle({ center: at, size: [2 * d, 2 * rc], insert: false });
  bar.rotate(angle, at);
  const shape = combine('unite', combine('unite', a, b), bar);
  shape.set({ fillColor: new paper.Color('#ffffff'), strokeColor: new paper.Color(INK), strokeWidth: 3, strokeJoin: 'round' });
  return shape;
}

/** A hollow stop on the line under construction. */
export function hollowStop(at: paper.Point, w: number): paper.Path {
  return new paper.Path.Circle({ center: at, radius: w * 0.5 + 1, fillColor: new paper.Color('#ffffff'), strokeColor: new paper.Color('#8c93a0'), strokeWidth: 2 });
}
