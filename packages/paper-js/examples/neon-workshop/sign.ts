// The starter sign as path data: a cocktail glass in a capsule frame, with sparkles
import paper from 'paper';
import type { Rig } from './rig.ts';

/** Scene size: the sign sits in the upper part, the control bar covers the lower strip. */
export const SCENE_W = 720;
export const SCENE_H = 560;

/** Vertical extent of the sign in the scene (its frame). */
export const SIGN_TOP = 36;
export const SIGN_BOTTOM = 408;
/** Width of the frame (130 to 590), the widest part of the sign. */
export const SIGN_W = 460;

type Pts = readonly (readonly [number, number])[];

const line = (pts: Pts, closed = false): paper.Path =>
  new paper.Path({ segments: pts.map(([x, y]) => new paper.Point(x, y)), closed, insert: false });

/** A four-pointed sparkle centred on (cx, cy). */
function sparkle(cx: number, cy: number, s: number): paper.Path {
  const k = s * 0.26;
  return line(
    [
      [cx, cy - s],
      [cx + k, cy - k],
      [cx + s, cy],
      [cx + k, cy + k],
      [cx, cy + s],
      [cx - k, cy + k],
      [cx - s, cy],
      [cx - k, cy - k],
    ],
    true,
  );
}

// Indexes into NEON: 0 pink, 1 cyan, 2 warm white, 3 amber, 4 lime, 5 violet.
export function buildSign(rig: Rig): void {
  const frame = new paper.Path.Rectangle({
    rectangle: new paper.Rectangle(130, 36, 460, 372),
    radius: 80,
    insert: false,
  });
  const pieces: [paper.Path, number][] = [
    [frame, 5],
    // The bowl, then stem and foot.
    [line([[250, 118], [470, 118], [360, 256]], true), 0],
    [line([[360, 262], [360, 342]]), 0],
    [line([[296, 350], [424, 350]]), 0],
    // The drink's level, the pick and the olive on it.
    [line([[296, 164], [424, 164]]), 3],
    [line([[414, 62], [340, 210]]), 2],
    [new paper.Path.Circle({ center: new paper.Point(352, 188), radius: 14, insert: false }), 4],
    [sparkle(196, 112, 24), 1],
    [sparkle(526, 300, 19), 1],
  ];
  for (const [path, color] of pieces) {
    rig.add(path, color);
    path.remove();
  }
}
