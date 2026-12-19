// Moth: a night-garden pinball table on Matter physics, lit by lanterns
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
  const flow = createFlow({ slug: 'moth-pinball', preview: stage.preview });
  const game: GameCtx = { flow, stage };
  stage.own(
    new Phaser.Game({
      ...stage.config,
      // Both flippers can be held at once, with a thumb on the plunger besides.
      input: { ...stage.config.input, activePointers: 3 },
      backgroundColor: '#0a130f',
      // A 120 Hz fixed step and extra iterations keep a fast ball from tunnelling through a flipper.
      physics: {
        default: 'matter',
        matter: {
          gravity: { x: 0, y: 1 },
          positionIterations: 10,
          velocityIterations: 8,
          constraintIterations: 6,
          runner: { fps: 120 },
        },
      },
      scene: [new World(game), new Hud(game)],
    }),
  );
  return stage.dispose;
};

export default mount;
