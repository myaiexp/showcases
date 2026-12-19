// After Hours: a stealth heist in a dark gallery after closing
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadFonts } from '../../shared/game/fonts.ts';
import { createFlow } from '../../shared/game/flow.ts';
import type { GameCtx } from './game.ts';
import { LEVELS, LIVES } from './levels.ts';
import { Hud } from './scene-hud.ts';
import { World } from './scene-world.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  const flow = createFlow({ slug: 'after-hours', preview: stage.preview });
  const game: GameCtx = {
    flow,
    stage,
    bus: new Phaser.Events.EventEmitter(),
    status: {
      level: 0,
      name: LEVELS[0]!.name,
      taken: 0,
      total: 3,
      time: 0,
      lives: LIVES,
      score: 0,
      cleared: 0,
      escaped: false,
      isNew: false,
    },
    insets: { top: stage.preview ? 30 : 56, bottom: 0 },
  };
  stage.own(new Phaser.Game({ ...stage.config, scene: [new World(game), new Hud(game)] }));
  return stage.dispose;
};

export default mount;
