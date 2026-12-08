// A plugin with steps: geometry runs once per drawing and the engine cycles through them
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const shimmer = (count: number, fps: number, amount: number): TegakiPlugin => ({
  name: 'shimmer',
  steps: { count, fps },
  // ctx.step is 0 .. count - 1: centre it so the ink wobbles around where it belongs.
  geometry: (path, ctx) => path.map((p) => ({ ...p, y: p.y + (ctx.step - (count - 1) / 2) * amount })),
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The engine keeps every drawing, so cycling costs nothing per frame. Reduced motion would hold the first one.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  const s = { count: 3, fps: 12, amount: 1.2 };
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Shimmer',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [shimmer(s.count, s.fps, s.amount)],
    }),
  );
  const apply = (): void => engine.update({ plugins: [shimmer(s.count, s.fps, s.amount)] });

  stage.slider('count', { min: 2, max: 8, step: 1, value: s.count, onInput: (v) => ((s.count = v), apply()) });
  stage.slider('fps', { min: 2, max: 24, step: 1, value: s.fps, onInput: (v) => ((s.fps = v), apply()) });
  stage.slider('amount (px)', { min: 0, max: 4, step: 0.1, value: s.amount, onInput: (v) => ((s.amount = v), apply()) });

  stage.say('steps: { count: 3, fps: 12 }, geometry reads ctx.step');
  return stage.dispose;
};

export default mount;
