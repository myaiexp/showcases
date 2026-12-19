// Greenhouse: a box-pushing puzzle of plant pots and sunlit tiles
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadFonts } from '../../shared/game/fonts.ts';
import { createFlow } from '../../shared/game/flow.ts';
import type { GameCtx } from './game.ts';
import { LEVELS } from './levels.ts';
import { World } from './scene-world.ts';
import { Hud } from './scene-hud.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  const flow = createFlow({ slug: 'greenhouse', preview: stage.preview });
  const game: GameCtx = {
    flow,
    stage,
    bus: new Phaser.Events.EventEmitter(),
    status: {
      level: 0,
      name: LEVELS[0]!.name,
      moves: 0,
      par: LEVELS[0]!.par,
      home: 0,
      pots: 0,
      best: LEVELS.map(() => null),
      score: 0,
      isNew: false,
    },
    pad: { held: null },
    insets: { top: stage.preview ? 28 : 60, bottom: stage.preview ? 0 : 208 },
  };
  stage.own(new Phaser.Game({ ...stage.config, scene: [new World(game), new Hud(game)] }));
  return stage.dispose;
};

export default mount;
