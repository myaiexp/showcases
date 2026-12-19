// Gravel Rally: top-down time trial on a seeded stage, autopilot until a tap
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/game/fonts.ts';
import { createFlow } from '../../shared/game/flow.ts';
import { createStage } from '../../shared/stage.ts';
import { newHudState, type GameCtx } from './ctx.ts';
import { Hud } from './scene-hud.ts';
import { World } from './scene-world.ts';

/** Cards drive one fixed stage; the full view gets a stage of the day (the UTC day number is the seed). */
const CARD_SEED = 2;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  const seed = stage.preview ? CARD_SEED : Math.floor(Date.now() / 86_400_000);
  // Each day's stage keeps its own best, so a stored time always compares like with like.
  const flow = createFlow({ slug: stage.preview ? 'gravel-rally' : `gravel-rally-d${seed}`, preview: stage.preview });
  const game: GameCtx = { flow, stage, seed, hud: newHudState() };
  stage.own(
    new Phaser.Game({
      ...stage.config,
      backgroundColor: '#222c1c',
      input: { ...stage.config.input, activePointers: 3 },
      scene: [new World(game), new Hud(game)],
    }),
  );
  return stage.dispose;
};

export default mount;
