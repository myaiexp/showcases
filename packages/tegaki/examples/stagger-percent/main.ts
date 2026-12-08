// timing.stagger.advance as a percentage: start each glyph when the previous one is that far along
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: "'100%' starts a letter when the last one finishes. Below that they overlap; above it a gap opens." });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '110px';

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'overlap',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 },
      timing: { stagger: { advance: '80%' } },
      onChangeTimeline: (tl) => stage.info(`totalDuration ${tl.totalDuration.toFixed(2)}s`),
    }),
  );

  stage.slider('advance (%)', {
    min: 10,
    max: 150,
    step: 5,
    value: 80,
    onInput: (percent) => {
      engine.update({ timing: { stagger: { advance: `${percent}%` } } });
      engine.restart();
    },
  });

  stage.say("timing: { stagger: { advance: '80%' } }");
  return stage.dispose;
};

export default mount;
