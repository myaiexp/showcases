// Controlled time: the page owns the clock and passes the time in with engine.update({ time })
import { TegakiEngine } from 'tegaki/core';
import italianno from 'tegaki/fonts/italianno';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the time slider: the writing goes exactly where you put it, backwards too.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '64px' : '128px';

  const time = stage.slider('time (s)', {
    min: 0,
    max: 1,
    step: 0.01,
    value: 0,
    onInput: (t) => engine.update({ time: t }),
  });

  // A number for `time` is controlled mode: the engine draws that second and never moves on its own.
  const engine = stage.own(
    new TegakiEngine(container, {
      text: 'Scrub me',
      font: italianno,
      time: 0,
      // The duration is known once the timeline is computed (and again after shaping): size the slider then.
      onChangeTimeline: (timeline) => {
        if (time) time.input.max = timeline.totalDuration.toFixed(2);
      },
    }),
  );

  if (stage.preview) {
    // A card has no slider: sweep the time forward and back on a sine.
    stage.frame((t) => engine.update({ time: engine.duration * (0.5 - 0.5 * Math.cos(t / 1400)) }));
  }

  stage.say('time: seconds you pass in; the engine draws exactly that moment');
  return stage.dispose;
};

export default mount;
