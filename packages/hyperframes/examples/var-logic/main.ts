// Variables in logic: a slider and a checkbox pass count and showValues, the script builds the bars
import type { Mount } from '@/types.ts';
import { checkbox, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const values = { count: 8, showValues: true };
  let token = 0;
  const play = () => {
    const script = `<script>window.__hfVariables = ${JSON.stringify(values)};</script>`;
    return stage.play(composition.replace('<script src', `${script}<script src`));
  };
  // A new player per change: wait for the slider to settle.
  const again = () => {
    const mine = ++token;
    stage.after(250, () => mine === token && void play());
  };
  slider(stage, 'count', 3, 14, 1, values.count, (v) => {
    values.count = v;
    again();
  });
  checkbox(stage, 'showValues', true, (v) => {
    values.showValues = v;
    again();
  });
  await play();
  if (!ctx.preview) stage.say('getVariables() returns count and showValues; the script builds the bars');
  return stage.dispose;
};

export default mount;
