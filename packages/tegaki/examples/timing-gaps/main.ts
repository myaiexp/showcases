// timing: { glyphGap, wordGap, lineGap }: the pauses between letters, words and lines
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise one pause and only that part of the writing slows down. The readout is the timeline the engine computed.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '40px' : '80px';

  // Seconds. The card uses long pauses so each one is easy to see.
  const timing = stage.preview ? { glyphGap: 0.3, wordGap: 0.7, lineGap: 1.1 } : { glyphGap: 0.1, wordGap: 0.15, lineGap: 0.3 };

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'tick tock\nclock',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.5 },
      timing,
      onChangeTimeline: (tl) => stage.info(`timing ${JSON.stringify(timing)}\ntotalDuration ${tl.totalDuration.toFixed(2)}s`),
    }),
  );

  const say = (): void => stage.say(`timing: { glyphGap ${timing.glyphGap}, wordGap ${timing.wordGap}, lineGap ${timing.lineGap} }`);
  const gap = (label: string, key: keyof typeof timing, max: number) =>
    stage.slider(label, {
      min: 0,
      max,
      step: 0.05,
      value: timing[key],
      onInput: (v) => {
        timing[key] = v;
        say();
        engine.update({ timing: { ...timing } });
        engine.restart();
      },
    });
  gap('glyphGap (s)', 'glyphGap', 0.6);
  gap('wordGap (s)', 'wordGap', 1.5);
  gap('lineGap (s)', 'lineGap', 2);

  say();
  return stage.dispose;
};

export default mount;
