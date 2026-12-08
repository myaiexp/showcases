// timing.stagger.advance as seconds: every glyph starts a fixed time after the previous one started
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'advance is the delay between the starts of two letters. Small values pile the letters up; large ones go back to one at a time.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '110px';

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'overlap',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 },
      timing: { stagger: { advance: 0.12 } },
      onChangeTimeline: (tl) => stage.info(`totalDuration ${tl.totalDuration.toFixed(2)}s`),
    }),
  );

  stage.slider('advance (s)', {
    min: 0.02,
    max: 0.8,
    step: 0.02,
    value: 0.12,
    onInput: (advance) => {
      engine.update({ timing: { stagger: { advance } } });
      engine.restart();
    },
  });

  stage.say('timing: { stagger: { advance: 0.12 } }');
  return stage.dispose;
};

export default mount;
