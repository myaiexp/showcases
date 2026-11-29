// Enum themes in three copies: one file, an enum picks the palette
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';
import widget from './widget.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { "compositions/widget.html": widget } });
  if (!ctx.preview) stage.say("theme: light / dark / neon, from data-variable-values");
  return stage.dispose;
};

export default mount;
