// Lantern Caves: a platformer in the dark, lit by a lantern whose radius is the oil
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadFonts } from '../../shared/game/fonts.ts';
import { createFlow } from '../../shared/game/flow.ts';
import { CRYSTALS } from './cave.ts';
import type { GameCtx } from './game.ts';
import { GRAVITY, TILE_BIAS } from './rules.ts';
import { Hud } from './scene-hud.ts';
import { World } from './scene-world.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  const flow = createFlow({ slug: 'lantern-caves', preview: stage.preview });
  const game: GameCtx = {
    flow,
    stage,
    bus: new Phaser.Events.EventEmitter(),
    status: { score: 0, crystals: 0, total: CRYSTALS, oil: 1, cave: 0, ending: '', isNew: false },
    pad: { dir: 0, jump: false },
  };
  stage.own(
    new Phaser.Game({
      ...stage.config,
      input: { ...stage.config.input, activePointers: 3 },
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: GRAVITY }, tileBias: TILE_BIAS } },
      scene: [new World(game), new Hud(game)],
    }),
  );
  return stage.dispose;
};

export default mount;
