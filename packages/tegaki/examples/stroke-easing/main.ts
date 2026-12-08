// timing.strokeEasing: a function from linear stroke progress to drawn progress, three of them side by side
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Each takes 0..1 and returns the share of the stroke drawn.
const linear = (t: number): number => t;
const easeInCubic = (t: number): number => t * t * t;
const easeOutBack = (t: number): number => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Same text, same time, three easings. The pen speeds up, slows down or overshoots inside every stroke.' });
  const easings: [string, (t: number) => number][] = [
    ['linear', linear],
    ['easeInCubic', easeInCubic],
    ['easeOutBack', easeOutBack],
  ];

  for (const [name, strokeEasing] of easings) {
    const box = stage.pane({ label: `strokeEasing: ${name}` });
    box.style.fontSize = stage.preview ? '34px' : '62px';
    stage.own(
      new TegakiEngine(box, {
        text: 'smooth strokes',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 },
        timing: { strokeEasing },
      }),
    );
  }

  if (!stage.preview) stage.say('timing: { strokeEasing: (t) => … }');
  return stage.dispose;
};

export default mount;
