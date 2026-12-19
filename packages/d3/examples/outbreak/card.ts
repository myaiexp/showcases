// The card's script: a run at 40% coverage, then one at 75%, over and over
import type { Stage } from '../../shared/stage.ts';
import { DAY_MS } from './data.ts';
import type { Run } from './run.ts';

export interface CardPiece {
  run: Run;
  render(): void;
  advance(): void;
}

const PLAN = [0.4, 0.75];
const HOLD_DAYS = 8;

export function runCard(stage: Stage, piece: CardPiece): void {
  const { run } = piece;
  let k = 0;
  let wait = 3;
  let held = false;
  const setup = (): void => {
    run.reroll();
    run.setCoverage(PLAN[k] ?? 0.4);
    piece.render();
  };
  stage.every(DAY_MS * 0.8, () => {
    if (wait > 0) {
      wait--;
      return;
    }
    if (run.phase === 'idle') {
      run.start();
      piece.render();
    } else if (run.phase === 'running') {
      piece.advance();
    } else if (!held) {
      // A first case can pass nothing on (it fizzles): at 40% that is not the story, so go again.
      const ill = run.state.status.reduce((sum, s) => sum + (s === 2 ? 1 : 0), 0);
      if ((PLAN[k] ?? 0) < 0.5 && ill < run.town.n * 0.15) {
        run.reset();
        piece.render();
        wait = 1;
      } else {
        held = true;
        wait = HOLD_DAYS;
      }
    } else {
      held = false;
      k = (k + 1) % PLAN.length;
      setup();
      wait = 3;
    }
  });
}
