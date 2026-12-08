// timing: { deferDots } decides whether tagged dot strokes wait until the rest of the word is drawn
import { TegakiEngine } from 'tegaki/core';
import amiri from 'tegaki/fonts/amiri';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Watch the dots: they come last in the upper pane, in place in the lower one.' });
  const fontSize = stage.preview ? '40px' : '84px';
  for (const deferDots of [true, false]) {
    const container = stage.pane({ label: `timing: { deferDots: ${deferDots} }` });
    container.style.fontSize = fontSize;
    stage.own(
      new TegakiEngine(container, {
        text: 'بنفسج ثبت',
        font: amiri,
        timing: { deferDots },
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 },
      }),
    );
  }
  stage.say('timing: { deferDots: true } against { deferDots: false }');
  return stage.dispose;
};

export default mount;
