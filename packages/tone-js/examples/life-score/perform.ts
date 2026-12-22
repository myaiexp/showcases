// Life Score card performance: a seeded soup played for six bars at 144 bpm, 10 s
import { seeded } from '@/random.ts';
import type { Show } from '../../shared/replay.ts';
import { CARD } from './data.ts';
import type { Engine } from './engine.ts';
import { createGame, type Game } from './game.ts';
import { soup } from './life.ts';
import { drive, type StepView } from './play.ts';

export const cardGame = (): Game => createGame(soup(CARD.seed, CARD.density), seeded(CARD.seed + 1));

export function perform(engine: Engine, show: Show, view: StepView): void {
  engine.tempo(CARD.bpm, { at: 0, ramp: 0.001 });
  drive(engine, cardGame(), show, view);
  engine.start(0);
}
