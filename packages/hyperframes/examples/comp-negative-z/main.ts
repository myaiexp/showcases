// Negative z-index with isolation: isolate: a checkbox removes the property and the backdrop vanishes
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const play = (isolate: boolean) => {
    // Without isolation the backdrop falls behind #root's own opaque background.
    const html = isolate ? composition : composition.replace(' isolation: isolate;', '');
    if (!ctx.preview) stage.say(isolate ? '#root { isolation: isolate }: backdrop visible' : 'no isolation: backdrop hidden behind #root');
    return stage.play(html);
  };
  checkbox(stage, 'isolation: isolate on #root', true, (v) => void play(v));
  await play(true);
  return stage.dispose;
};

export default mount;
