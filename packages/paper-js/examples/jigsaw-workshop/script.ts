// The card's scripted player: a ghost pointer drags pieces home one by one, then deals a new puzzle
import paper from 'paper';
import type { Stage } from '../../shared/stage.ts';
import type { Game, Piece } from './play.ts';

/** A point on the piece that really grabs it (a neighbour may lie on top of its centre). */
function grabPoint(game: Game, piece: Piece): paper.Point | null {
  const c = piece.group.position;
  for (const [dx, dy] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14], [30, 20], [-30, -20]] as const) {
    const p = c.add(new paper.Point(dx, dy));
    if (game.pick(p) === piece) return p;
  }
  return null;
}

export function playPreview(stage: Stage, scope: paper.PaperScope, game: Game): void {
  const ghost = stage.ghost(scope.view);
  stage.repeat(async () => {
    await stage.wait(1000);
    const gen = game.generation;
    const order = [...game.pieces].sort((a, b) => a.row - b.row || a.col - b.col);
    for (const piece of order) {
      if (gen !== game.generation) return;
      if (piece.locked) continue;
      const from = grabPoint(game, piece);
      if (!from) continue;
      const to = piece.home.add(from.subtract(piece.group.position));
      const mid = from.add(to).divide(2).add(new paper.Point(0, -26));
      await ghost.drag([from, mid, to], 650);
    }
    await stage.wait(2600);
    game.newPicture();
  }, 400);
}
