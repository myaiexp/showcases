// timing.glyphEasing: warps the time each glyph's strokes run on, instead of each stroke's own progress
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const linear = (t: number): number => t;
const smoothstep = (t: number): number => t * t * (3 - 2 * t);
// Time advances in four jumps: the glyph is drawn in quarters.
const stutter = (t: number): number => Math.floor(t * 4) / 4 + (t === 1 ? 0.75 : 0);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Easing applies to the letter as a whole, so the order of its strokes stays but their pace changes together.' });
  const easings: [string, (t: number) => number][] = [
    ['linear', linear],
    ['smoothstep', smoothstep],
    ['stutter', stutter],
  ];

  for (const [name, glyphEasing] of easings) {
    const box = stage.pane({ label: `glyphEasing: ${name}` });
    box.style.fontSize = stage.preview ? '34px' : '62px';
    stage.own(
      new TegakiEngine(box, {
        text: 'eased letters',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.6 },
        timing: { glyphEasing },
      }),
    );
  }

  if (!stage.preview) stage.say('timing: { glyphEasing: (t) => … }');
  return stage.dispose;
};

export default mount;
