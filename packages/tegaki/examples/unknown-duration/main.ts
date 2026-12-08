// timing.unknownDuration: how long a character without stroke data holds the timeline
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The symbols have no pen strokes in Caveat, so they just appear as text; the slider changes how long the writing waits on each.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '40px' : '84px';

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'a ★ b ✿ c',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 },
      timing: { unknownDuration: stage.preview ? 0.8 : 0.2 },
      onChangeTimeline: (tl) => {
        const unknown = tl.entries.filter((e) => !e.hasGlyph && e.char.trim() !== '');
        stage.info(`${unknown.length} characters without glyph data\ntotalDuration ${tl.totalDuration.toFixed(2)}s`);
      },
    }),
  );

  stage.slider('unknownDuration (s)', {
    min: 0,
    max: 1.5,
    step: 0.05,
    value: 0.2,
    onInput: (unknownDuration) => {
      engine.update({ timing: { unknownDuration } });
      engine.restart();
    },
  });

  stage.say('timing: { unknownDuration: 0.8 }');
  return stage.dispose;
};

export default mount;
