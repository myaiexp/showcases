// The window: round-arch outline, lead-and-stone frame, starting cuts and the masonry wall
import paper from 'paper';
import { makeGradient } from './light.ts';

export const SCENE_W = 600;
export const SCENE_H = 800;
const CX = 300;
const HALF = 190;
const TOP = 70;
const SPRING = TOP + HALF;
const BOTTOM = 715;

/** Straight cuts, in order, that turn the blank arch into the first handful of lights. */
export const FIRST_CUTS: readonly (readonly [[number, number], [number, number]])[] = [
  [[CX - 66, 0], [CX - 66, 800]],
  [[CX + 66, 0], [CX + 66, 800]],
  [[0, SPRING + 70], [600, SPRING + 70]],
  [[0, 0], [600, 600]],
  [[600, 0], [0, 600]],
  [[0, SPRING - 70], [600, SPRING - 70]],
];

/** The arch as a polygon (a rectangle under a half circle), so booleans stay cheap. */
export function archPath(): paper.Path {
  const pts: paper.Point[] = [new paper.Point(CX - HALF, BOTTOM), new paper.Point(CX - HALF, SPRING)];
  const steps = 48;
  for (let i = 1; i < steps; i++) {
    const a = Math.PI - (i / steps) * Math.PI;
    pts.push(new paper.Point(CX + Math.cos(a) * HALF, SPRING - Math.sin(a) * HALF));
  }
  pts.push(new paper.Point(CX + HALF, SPRING), new paper.Point(CX + HALF, BOTTOM));
  return new paper.Path({ segments: pts, closed: true, insert: false });
}

/** The stone frame: the arch's wide stroke turned into a filled shape with `outline()`. */
export function frameRing(arch: paper.Path): paper.PathItem {
  const probe = arch.clone({ insert: false });
  probe.strokeWidth = 34;
  probe.strokeJoin = 'round';
  const ring = probe.outline({ insert: false });
  const left = new paper.Point(CX - HALF - 20, 0);
  const right = new paper.Point(CX + HALF + 20, 0);
  const stone = makeGradient(
    [
      ['#8a8176', 0],
      ['#4d4741', 0.5],
      ['#7a7168', 1],
    ],
    false,
  );
  ring.fillColor = new paper.Color(stone, left, right);
  ring.strokeColor = new paper.Color('#120e0c');
  ring.strokeWidth = 3;
  ring.strokeJoin = 'round';
  return ring;
}

const BLOCK_W = 96;
const BLOCK_H = 58;

/** Repaints the dark stone wall over `bounds`: courses of blocks and a vignette round the window. */
export function paintWall(wall: paper.Group, bounds: paper.Rectangle): void {
  wall.removeChildren();
  const base = new paper.Path.Rectangle({ rectangle: bounds.expand(4), fillColor: '#1e1b1f' });
  const courses: paper.Path[] = [];
  const row0 = Math.floor(bounds.top / BLOCK_H);
  const row1 = Math.ceil(bounds.bottom / BLOCK_H);
  for (let r = row0; r <= row1; r++) {
    const y = r * BLOCK_H;
    courses.push(new paper.Path.Line({ from: [bounds.left - 4, y], to: [bounds.right + 4, y], insert: false }));
    const shift = (((r % 2) + 2) % 2) * (BLOCK_W / 2);
    const x0 = Math.floor((bounds.left - shift) / BLOCK_W) * BLOCK_W + shift;
    for (let x = x0; x <= bounds.right + BLOCK_W; x += BLOCK_W)
      courses.push(new paper.Path.Line({ from: [x, y], to: [x, y + BLOCK_H], insert: false }));
  }
  const joints = new paper.CompoundPath({ children: courses, strokeColor: '#0d0b0e', strokeWidth: 4 });
  const lit = joints.clone();
  lit.strokeColor = new paper.Color(1, 1, 1, 0.045);
  lit.strokeWidth = 2;
  lit.translate(new paper.Point(0, 3));
  const reach = Math.max(bounds.width, bounds.height) * 0.62;
  const shade = makeGradient(
    [
      [new paper.Color(0, 0, 0, 0), 0.3],
      [new paper.Color(0.02, 0.01, 0.04, 0.78), 1],
    ],
    true,
  );
  const mid = new paper.Point(CX, SPRING + 60);
  const vignette = new paper.Path.Rectangle({ rectangle: bounds.expand(4) });
  vignette.fillColor = new paper.Color(shade, mid, mid.add(new paper.Point(reach, 0)));
  wall.addChildren([base, joints, lit, vignette]);
}
