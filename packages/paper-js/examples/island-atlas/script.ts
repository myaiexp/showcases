// The card's script: a ghost pointer plots a route across the island, then a new island is surveyed
import paper from 'paper';
import type { Stage } from '../../shared/stage.ts';
import type { Atlas } from './atlas.ts';

export function playPreview(stage: Stage, scope: paper.PaperScope, atlas: Atlas): void {
  const ghost = stage.ghost(scope.view);
  stage.repeat(async () => {
    await stage.wait(1000);
    await ghost.drag(atlas.demoRoute(), 2400);
    await stage.wait(3400);
    atlas.newIsland();
  }, 200);
}
