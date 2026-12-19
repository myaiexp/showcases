// The card's script: a busy afternoon at 85% with four tills; the clock loops, the caption keeps up
import type { Stage } from '../../shared/stage.ts';

export interface CardPiece {
  /** Rewrites the caption line from the waits so far. */
  caption(): void;
}

/** The scene plays itself (the shared clock holds at closing time, fades and starts again). */
export function runCard(stage: Stage, piece: CardPiece): void {
  piece.caption();
  stage.every(300, () => piece.caption());
}
