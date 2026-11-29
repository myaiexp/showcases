// Variables inside a nested copy: getVariables() binds each copy
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';
import badge from './badge.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { "compositions/badge.html": badge } });
  if (!ctx.preview) stage.say("nested copies bind from getVariables(), as the docs' card example does");
  return stage.dispose;
};

export default mount;
