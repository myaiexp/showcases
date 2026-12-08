// A paint plugin: call next() on an offset, tinted copy of the stroke, then on the stroke itself
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const shadow = (offset: number): TegakiPlugin => ({
  name: 'shadow',
  paint(s, next) {
    // A new path, shifted; the stroke's state and progress carry over, so the copy draws in step.
    const path = s.stroke.path.map((p) => ({ ...p, x: p.x + offset, y: p.y + offset }));
    next({ ...s, style: 'rgba(80, 140, 255, 0.55)', stroke: { ...s.stroke, path } });
    next(s);
  },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'next paints what the plugins after yours, then the default painter, would. Calling it twice paints twice.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Shadow',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [shadow(4)],
    }),
  );

  stage.slider('offset (px)', { min: 0, max: 16, step: 1, value: 4, onInput: (offset) => engine.update({ plugins: [shadow(offset)] }) });

  stage.say('paint(s, next) { next(shadowCopy); next(s); }');
  return stage.dispose;
};

export default mount;
