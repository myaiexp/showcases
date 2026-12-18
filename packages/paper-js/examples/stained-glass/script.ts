// The card's scripted player: a ghost glass cutter slices the window three times, then it resets
import paper from 'paper';
import type { Stage } from '../../shared/stage.ts';
import type { Glass } from './glass.ts';

const SLICES: readonly (readonly [[number, number], [number, number]])[] = [
  [[70, 560], [540, 300]],
  [[150, 110], [430, 740]],
  [[60, 420], [540, 520]],
];

export function playPreview(stage: Stage, scope: paper.PaperScope, glass: Glass): void {
  const ghost = stage.ghost(scope.view);
  stage.repeat(async () => {
    await stage.wait(1200);
    for (const [from, to] of SLICES) {
      await ghost.drag([from, to], 1000);
      await stage.wait(800);
    }
    await stage.wait(2400);
    glass.reset();
  }, 400);
}
