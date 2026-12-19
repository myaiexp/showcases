// Life Score stepper: each 16th sounds a column, the bar line brings the next generation
import type { Show } from '../../shared/replay.ts';
import { bassMidiOfRow, midiOfRow } from './data.ts';
import type { Engine } from './engine.ts';
import { ensureBar, type Game } from './game.ts';
import { cellAt, columnNotes, COLS, velocityFor, type Board } from './life.ts';

/** What the view is told when a column is heard: copies, safe to keep. */
export interface Frame {
  col: number;
  bar: number;
  board: Board;
  born: Board;
  /** The spark seeded on this bar, if any (same object while the bar lasts). */
  spark: NonNullable<Game['sparked']> | null;
}

export interface StepView {
  step(f: Frame): void;
}

export interface Driver {
  /** Back to column 0 of bar 0: call before the Transport starts again. */
  reset(): void;
}

/** Points the engine's step and bar clocks at `game`; sounds go to the engine, pictures to `view` through `show`. */
export function drive(engine: Engine, game: Game, show: Show, view: StepView): Driver {
  let steps = 0;
  let bars = 0;
  engine.onBar = () => {
    // The first step of the bar asks for the same generation: whichever runs first applies it.
    ensureBar(game, bars++);
  };
  engine.onStep = (time) => {
    const col = steps % COLS;
    const bar = Math.floor(steps / COLS);
    steps++;
    ensureBar(game, bar);
    const { rows, bass } = columnNotes(game.board, col);
    for (const r of rows) {
      engine.note(midiOfRow(r), time, velocityFor(rows.length, game.born[cellAt(r, col)] === 1));
    }
    if (bass !== null) engine.bass(bassMidiOfRow(bass), time, game.born[cellAt(bass, col)] === 1 ? 1 : 0.8);
    const frame: Frame = {
      col,
      bar,
      board: game.board.slice(),
      born: game.born.slice(),
      spark: game.sparked?.bar === bar ? game.sparked : null,
    };
    show(time, () => view.step(frame));
  };
  return {
    reset() {
      steps = 0;
      bars = 0;
      game.applied = 0;
    },
  };
}
