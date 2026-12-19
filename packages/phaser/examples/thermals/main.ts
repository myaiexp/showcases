// Thermals: a one-button glider over endless hills, autopilot until a tap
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
  const flow = createFlow({ slug: 'thermals', preview: stage.preview });
  const game: GameCtx = { flow, stage };
  stage.own(
    new Phaser.Game({
      ...stage.config,
      backgroundColor: '#2a1a40',
      scene: [new World(game), new Hud(game)],
    }),
  );
  return stage.dispose;
};

export default mount;
