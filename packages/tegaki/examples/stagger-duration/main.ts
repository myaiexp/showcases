// timing.stagger.duration: every glyph takes the same time, whatever its own recording says
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Each pane staggers by 80%. Percentages are of the duration, so a longer duration also moves the next start later.' });
  const durations: (number | 'auto')[] = ['auto', 0.3, 1.2];

  for (const duration of durations) {
    const box = stage.pane({ label: `stagger duration: ${duration}` });
    box.style.fontSize = stage.preview ? '30px' : '60px';
    stage.own(
      new TegakiEngine(box, {
        text: 'every letter',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 },
        timing: { stagger: { advance: '80%', duration } },
      }),
    );
  }

  if (!stage.preview) stage.say("stagger: { advance: '80%', duration: 'auto' | 0.3 | 1.2 }");
  return stage.dispose;
};

export default mount;
