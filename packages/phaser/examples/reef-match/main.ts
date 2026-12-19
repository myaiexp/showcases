// Reef: a match-three puzzle in a rock pool; Phaser tweens, timelines, particles and a displacement filter
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/game/fonts.ts';
import { createFlow } from '../../shared/game/flow.ts';
import { createStage } from '../../shared/stage.ts';
import type { GameCtx } from './consts.ts';
import { levelFor, startProgress } from './levels.ts';
import { Hud } from './scene-hud.ts';
import { World } from './scene-world.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  const flow = createFlow({ slug: 'reef-match', preview: stage.preview });
  const level = levelFor(1);
  const game: GameCtx = { flow, stage, bus: new Phaser.Events.EventEmitter(), hud: { level, progress: startProgress(level), result: null } };
  stage.own(new Phaser.Game({ ...stage.config, backgroundColor: 0x0b3040, scene: [new World(game), new Hud(game)] }));
  return stage.dispose;
};

export default mount;
