// The card's script: a ghost pointer lassos notches into the edges, the paper unfolds and refolds
import paper from 'paper';
import type { Stage } from '../../shared/stage.ts';
import type { Flake } from './flake.ts';
import { HALF_ANGLE, RADIUS, type Wedge } from './wedge.ts';

type Pts = [number, number][];
const A = (HALF_ANGLE * Math.PI) / 180;
const rand = (lo: number, hi: number): number => lo + Math.random() * (hi - lo);
/** Unit vector along a fold edge (side -1 is the upper one) and the one pointing out of the paper. */
const along = (side: number): [number, number] => [Math.cos(A), side * Math.sin(A)];
const out = (side: number): [number, number] => [-Math.sin(A), side * Math.cos(A)];
const at = (side: number, d: number, off = 0): [number, number] => {
  const [ax, ay] = along(side);
  const [ox, oy] = out(side);
  return [ax * d + ox * off, ay * d + oy * off];
};

/** A V notch cut into a fold edge, `d` along it. */
function vNotch(side: number, d: number, half: number, depth: number): Pts {
  const [bx, by] = at(side, d);
  const [ax, ay] = along(side);
  const [ox, oy] = out(side);
  return [
    [bx - ax * half + ox * 10, by - ay * half + oy * 10],
    [bx - ox * depth, by - oy * depth],
    [bx + ax * half + ox * 10, by + ay * half + oy * 10],
    [bx - ax * half + ox * 10, by - ay * half + oy * 10],
  ];
}

/** A round bite around the point `c`, a loose circle like a hand would draw. */
function bite(c: [number, number], r: number): Pts {
  const turn = Math.random() * Math.PI * 2;
  return Array.from({ length: 11 }, (_, i) => {
    const t = turn + (i / 10) * Math.PI * 2;
    const k = 1 + (Math.random() - 0.5) * 0.14;
    return [c[0] + Math.cos(t) * r * k, c[1] + Math.sin(t) * r * k];
  });
}

/** One lasso that removes everything beyond the lines from both fold edges to a point on the axis. */
function pointTrim(r1: number): Pts {
  const [x1, y1] = at(-1, r1);
  const [x2, y2] = at(1, r1);
  const [u1, v1] = at(-1, r1, 40);
  const [u2, v2] = at(1, r1, 40);
  return [[x1, y1], [RADIUS - 0.5, 0], [x2, y2], [u2, v2], [RADIUS + 40, 80], [RADIUS + 40, -80], [u1, v1], [x1, y1]];
}

/** The cuts for one flake: the rim first, then notches on the fold edges, maybe one hole. */
export function plan(): Pts[] {
  const cuts: Pts[] = [];
  const edgeNotch = (side: number, d: number): void => {
    cuts.push(Math.random() < 0.6 ? vNotch(side, d, rand(11, 19), rand(16, 30)) : bite(at(side, d, rand(4, 9)), rand(14, 22)));
  };
  if (Math.random() < 0.55) {
    cuts.push(pointTrim(rand(170, 195)));
    edgeNotch(-1, rand(60, 85));
    edgeNotch(1, rand(105, 130));
    edgeNotch(-1, rand(135, 155));
  } else {
    // A crown: two round scallops on the rim leave three prongs.
    const t = (rand(7.5, 9) * Math.PI) / 180;
    for (const s of [-1, 1]) cuts.push(bite([(RADIUS + 6) * Math.cos(t), s * (RADIUS + 6) * Math.sin(t)], rand(24, 30)));
    edgeNotch(1, rand(70, 95));
    edgeNotch(-1, rand(115, 150));
  }
  if (Math.random() < 0.5) cuts.push(bite([rand(95, 150), 0], rand(9, 14)));
  return cuts;
}

export function runCard(stage: Stage, view: paper.View, wedge: Wedge, flake: Flake): void {
  const ghost = stage.ghost(view);
  stage.repeat(async () => {
    wedge.reset('arc');
    await stage.wait(500);
    for (const pts of plan()) {
      await ghost.drag(
        pts.map(([x, y]) => wedge.toProject(new paper.Point(x, y))),
        750,
      );
      await stage.wait(350);
    }
    await stage.wait(500);
    flake.unfold();
    await stage.wait(1600 + 4200);
    flake.fold();
    await stage.wait(1500);
  }, 300);
}
