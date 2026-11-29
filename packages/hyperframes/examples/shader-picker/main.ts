// Shader picker: replays composition.html with any name from SHADER_NAMES in its transition entry
import { SHADER_NAMES } from '@hyperframes/shader-transitions';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const start = 'domain-warp';
  const show = async (name: string): Promise<void> => {
    // The composition names its shader once, in the transitions list: swap that string.
    await stage.play(composition.replaceAll(`"${start}"`, `"${name}"`));
    if (!ctx.preview) stage.say(`${name} at 2.4 s, 0.8 s long`);
  };
  select(stage, 'shader', SHADER_NAMES, (name) => void show(name), start);
  await show(start);
  return stage.dispose;
};

export default mount;
