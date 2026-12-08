// two spellings of the same controlled progress: { value, unit: 'progress' } and '50%'
import { TegakiEngine } from 'tegaki/core';
import italianno from 'tegaki/fonts/italianno';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '48px' : '100px';

  const top = stage.pane({ label: "{ mode: 'controlled', value, unit: 'progress' }" });
  top.style.fontSize = fontSize;
  const object = stage.own(
    new TegakiEngine(top, { text: 'Progress', font: italianno, time: { mode: 'controlled', value: 0, unit: 'progress' } }),
  );
  const bottom = stage.pane({ label: "time: '50%'" });
  bottom.style.fontSize = fontSize;
  const string = stage.own(new TegakiEngine(bottom, { text: 'Progress', font: italianno, time: '0%' }));

  const setProgress = (value: number): void => {
    object.update({ time: { mode: 'controlled', value, unit: 'progress' } });
    string.update({ time: `${Math.round(value * 100)}%` });
    stage.say(`value: ${value.toFixed(2)}, unit: 'progress'   |   time: '${Math.round(value * 100)}%'`);
  };
  stage.slider('progress', { min: 0, max: 1, step: 0.01, value: 0, onInput: setProgress });
  setProgress(0);

  // A card has no slider: it sweeps the progress itself.
  if (stage.preview) stage.frame((t) => setProgress(0.5 - 0.5 * Math.cos(t / 1300)));
  return stage.dispose;
};

export default mount;
