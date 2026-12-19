// Rooftop Golf: nine holes of mini golf on Arcade physics, a caddie plays until a tap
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
  const flow = createFlow({ slug: 'rooftop-golf', preview: stage.preview });
  const game: GameCtx = { flow, stage };
  stage.own(
    new Phaser.Game({
      ...stage.config,
      backgroundColor: '#0b0e1b',
      // Arcade with no gravity: a ball on a roof. The fixed 60 Hz step makes rolls repeatable.
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, fps: 60 } },
      scene: [new World(game), new Hud(game)],
    }),
  );
  return stage.dispose;
};

export default mount;
