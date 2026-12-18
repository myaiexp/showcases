// The card's script: the sign strikes on, then a new tube draws itself in, and is taken down
import paper from 'paper';
import type { Stage } from '../../shared/stage.ts';
import type { Pen } from './draw.ts';
import type { Rig } from './rig.ts';

/** A lazy loop under the glass, as a ghost pointer would sweep it (scene units). */
const SWOOSH: readonly [number, number][] = [
  [180, 452], [235, 430], [300, 446], [360, 474], [430, 452], [500, 424], [545, 440],
];

export function playPreview(stage: Stage, scope: paper.PaperScope, rig: Rig, pen: Pen): void {
  const ghost = stage.ghost(scope.view);
  let n = 0;
  stage.repeat(async () => {
    await stage.wait(2800);
    pen.color = [1, 4, 3, 0][n++ % 4]!;
    await ghost.drag(SWOOSH.map(([x, y]) => new paper.Point(x, y)), 1100);
    await stage.wait(4200);
    rig.undo();
    await stage.wait(700);
  }, 300);
}
