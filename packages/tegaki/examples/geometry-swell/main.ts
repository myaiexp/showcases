// A geometry plugin: path.map gives every stroke a swell in the middle, once per layout
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// depth 1 is the docs' swell: width * (0.4 + 1.4 * sin(PI * t)). p.t is the draw progress at that point.
const swell = (depth: number): TegakiPlugin => ({
  name: 'swell',
  geometry: (path) => path.map((p) => ({ ...p, width: p.width * (1 + depth * (1.4 * Math.sin(Math.PI * p.t) - 0.6)) })),
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'geometry runs when the layout changes, not every frame, so reshaping the ink costs nothing while it writes.' });
  const time = { mode: 'uncontrolled', loop: true, loopGap: 0.8 } as const;

  const plain = stage.pane({ label: 'no plugin' });
  const swollen = stage.pane({ label: 'swell' });
  plain.style.fontSize = swollen.style.fontSize = stage.preview ? '40px' : '84px';
  stage.own(new TegakiEngine(plain, { text: 'swelling', font: caveat, time }));
  const engine = stage.own(new TegakiEngine(swollen, { text: 'swelling', font: caveat, time, plugins: [swell(1)] }));

  stage.slider('depth', { min: 0, max: 1.5, step: 0.05, value: 1, onInput: (d) => engine.update({ plugins: [swell(d)] }) });

  if (!stage.preview) stage.say('geometry: (path) => path.map((p) => ({ ...p, width: … }))');
  return stage.dispose;
};

export default mount;
