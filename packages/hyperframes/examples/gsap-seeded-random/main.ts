// Seeded randomness: a select swaps the SEED constant, each seed is a different but repeatable burst
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const SEEDS = ['7', '42', '2026'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const play = (seed: string) => stage.play(composition.replace('const SEED = 7;', 'const SEED = ' + seed + ';'));
  select(stage, 'Seed', SEEDS, (s) => void play(s));
  if (!ctx.preview) stage.say('same seed, same burst on every loop and scrub; Math.random would differ each time');
  await play(SEEDS[0]);
  return stage.dispose;
};

export default mount;
