// Hedgerow: a garden tower defence; Phaser curves and path sampling, drag and drop zones, pooled Arcade bolts, containers, time scale
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/game/fonts.ts';
import { createFlow } from '../../shared/game/flow.ts';
import { createStage } from '../../shared/stage.ts';
import { startHud, type GameCtx } from './consts.ts';
import { Hud } from './scene-hud.ts';
import { World } from './scene-world.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  const flow = createFlow({ slug: 'hedgerow', preview: stage.preview });
  const game: GameCtx = { flow, stage, bus: new Phaser.Events.EventEmitter(), hud: startHud() };
  stage.own(
    new Phaser.Game({
      ...stage.config,
      backgroundColor: 0x5c9a45,
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
      scene: [new World(game), new Hud(game)],
    }),
  );
  return stage.dispose;
};

export default mount;
