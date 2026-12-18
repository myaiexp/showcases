// Where the folded wedge, the live flake and the open flake sit, for a canvas of a given size
import paper from 'paper';
import { RADIUS } from './wedge.ts';

export interface Pose {
  x: number;
  y: number;
  scale: number;
}

export interface Layout {
  zoom: number;
  /** The project point at the middle of the canvas. */
  center: [number, number];
  /** Pixels the content's middle sits below the canvas's middle (bars of unequal height). */
  shift: number;
  /** The folded wedge, apex at (x, y), pointing up. */
  wedge: Pose;
  /** The small live flake beside or below the wedge. */
  live: Pose;
  /** The big flake after unfolding. */
  open: Pose;
}

/** Puts an item whose pivot is its origin at `pose`, turned by `rotation` degrees. */
export function placeAt(item: paper.Item, pose: Pose, rotation: number): void {
  const origin = new paper.Point(0, 0);
  item.matrix = new paper.Matrix();
  item.rotate(rotation, origin);
  item.scale(pose.scale, origin);
  item.translate(new paper.Point(pose.x, pose.y));
}

/**
 * Wide canvases put the wedge on the left and the live flake on the right; tall ones stack them.
 * `top` and `bottom` are the heights the bars and caption take. The open flake always fits what is left.
 */
export function computeLayout(width: number, height: number, top: number, bottom: number): Layout {
  const h = Math.max(1, height - top - bottom);
  if (width / h >= 1.05) {
    const zoom = Math.min(width / 880, h / 540);
    return {
      zoom,
      center: [0, 0],
      shift: (top - bottom) / 2,
      wedge: { x: -235, y: RADIUS, scale: 2 },
      live: { x: 235, y: 0, scale: 0.7 },
      open: { x: 0, y: 0, scale: 1 },
    };
  }
  const zoom = Math.min(width / 340, h / 680);
  return {
    zoom,
    center: [0, -11],
    shift: (top - bottom) / 2,
    wedge: { x: 0, y: -10, scale: 1.3 },
    live: { x: 0, y: 175, scale: 0.55 },
    open: { x: 0, y: -11, scale: 0.62 },
  };
}
