// A timing plugin: every stroke at the same pace, in ems of line per second
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Returns one { start, duration } per stroke, in the order the hook was given them.
const steady = (emsPerSecond: number): TegakiPlugin => ({
  name: 'steady',
  timing({ strokes, fontSize }) {
    let clock = 0;
    return {
      strokes: strokes.map((s) => {
        const time = { start: clock, duration: s.path.length / fontSize / emsPerSecond };
        clock += time.duration + 0.05;
        return time;
      }),
    };
  },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Top: the timing the font was recorded with. Bottom: the steady plugin. engine.duration follows the plugin.' });
  const time = { mode: 'uncontrolled', loop: true, loopGap: 0.8 } as const;

  const a = stage.pane({ label: 'recorded timing' });
  const b = stage.pane({ label: 'steady()' });
  a.style.fontSize = b.style.fontSize = stage.preview ? '40px' : '84px';
  const recorded = stage.own(new TegakiEngine(a, { text: 'steady hand', font: caveat, time }));
  const paced = stage.own(new TegakiEngine(b, { text: 'steady hand', font: caveat, time, plugins: [steady(4)] }));

  const readout = (): void => stage.info(`recorded: ${recorded.duration.toFixed(2)}s   steady: ${paced.duration.toFixed(2)}s`);
  readout();
  stage.slider('pace (em/s)', {
    min: 1,
    max: 12,
    step: 0.5,
    value: 4,
    onInput: (pace) => {
      paced.update({ plugins: [steady(pace)] });
      paced.restart();
      readout();
    },
  });

  if (!stage.preview) stage.say('timing({ strokes, fontSize }) → { strokes: [{ start, duration }, …] }');
  return stage.dispose;
};

export default mount;
