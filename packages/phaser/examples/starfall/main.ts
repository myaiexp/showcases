// Starfall: a bullet-pattern dodger whose storm is one SpriteGPULayer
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
  const flow = createFlow({ slug: 'starfall', preview: stage.preview });
  const game: GameCtx = { flow, stage, seed: Math.floor(Math.random() * 2 ** 31) };
  stage.own(new Phaser.Game({ ...stage.config, scene: [new World(game), new Hud(game)] }));
  return stage.dispose;
};

export default mount;
