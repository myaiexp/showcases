// Explicit or inferred duration: a select swaps the root's data-duration for the timeline's length
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const MODES = ['data-duration="5"', 'no data-duration', 'no data-duration + tl.set({}, {}, 5)'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const play = (mode: (typeof MODES)[number]) => {
    let html = composition;
    if (mode !== MODES[0]) html = html.replace('data-start="0" data-duration="5" data-width', 'data-start="0" data-width');
    if (mode === MODES[2]) html = html.replace('// EXTEND ', '');
    stage.say(mode === MODES[0] ? 'explicit root duration: 5 s' : mode === MODES[1] ? 'inferred from the timeline: 2 s, the outro is cut' : 'timeline extended to 5 s: 5 s again');
    return stage.play(html);
  };
  select(stage, 'Root', MODES, (m) => void play(m));
  await play(MODES[0]);
  return stage.dispose;
};

export default mount;
