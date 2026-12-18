// The card's loop: the rosettes turn smoothly and breathe, their curves rebuilt at draft resolution
import type paper from 'paper';
import type { Stage } from '../../shared/stage.ts';
import type { Note } from './note.ts';

/** Milliseconds between curve rebuilds: twice a second. The turning is per frame. */
const TICK = 500;

export function playPreview(stage: Stage, scope: paper.PaperScope, note: Note): void {
  const { state, big, small } = note.plate;
  let t = 0;
  scope.view.onFrame = (e: { delta: number }) => {
    big.rotation += 7 * e.delta;
    small.rotation -= 10 * e.delta;
  };
  stage.every(TICK, () => {
    t += TICK / 1000;
    state.reach = 1.5 + 0.4 * Math.sin(t * 0.8);
    state.lines = Math.round(26 + 4 * Math.sin(t * 0.5 + 1));
    note.rebuild('draft');
  });
}
