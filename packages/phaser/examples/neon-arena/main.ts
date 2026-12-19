// Neon Arena: a twin-stick arena shooter on Arcade physics, with bloom, glow and hit distortion
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/game/fonts.ts';
import { createFlow } from '../../shared/game/flow.ts';
import { createStage } from '../../shared/stage.ts';
import { Hud } from './scene-hud.ts';
import { World } from './scene-world.ts';
import type { GameCtx } from './types.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  const flow = createFlow({ slug: 'neon-arena', preview: stage.preview });
  const game: GameCtx = { flow, stage };
  stage.own(
    new Phaser.Game({
      ...stage.config,
      // Two thumbs at once: the move stick and the aim stick.
      input: { ...stage.config.input, activePointers: 3 },
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
      scene: [new World(game), new Hud(game)],
    }),
  );
  return stage.dispose;
};

export default mount;
