// Harbour Crane: a stacking game on Matter physics, autopilot until a tap
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/game/fonts.ts';
import { createFlow } from '../../shared/game/flow.ts';
import { createStage } from '../../shared/stage.ts';
import type { GameCtx } from './ctx.ts';
import { Hud } from './scene-hud.ts';
import { World } from './scene-world.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  const flow = createFlow({ slug: 'harbour-crane', preview: stage.preview });
  const game: GameCtx = { flow, stage };
  stage.own(
    new Phaser.Game({
      ...stage.config,
      backgroundColor: '#9ccde8',
      // Matter with sleeping on, so a settled stack stays put; extra iterations keep tall stacks steady.
      physics: {
        default: 'matter',
        matter: { gravity: { x: 0, y: 1 }, enableSleeping: true, positionIterations: 10, velocityIterations: 8, constraintIterations: 6 },
      },
      scene: [new World(game), new Hud(game)],
    }),
  );
  return stage.dispose;
};

export default mount;
