// plugins order: the later paint plugin overrides the earlier one's colour
import { globalGradientPlugin, strokeGradientPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Both panes list the same two plugins. Only the order differs, and the one listed last decides the paint.' });
  const sweep = globalGradientPlugin({ colors: ['#ff4d8d', '#4dd2ff'] });
  const rainbow = strokeGradientPlugin();

  const rows = [
    { label: '[strokeGradient, globalGradient]', plugins: [rainbow, sweep] },
    { label: '[globalGradient, strokeGradient]', plugins: [sweep, rainbow] },
  ];
  for (const { label, plugins } of rows) {
    const box = stage.pane({ label });
    box.style.fontSize = stage.preview ? '40px' : '84px';
    stage.own(
      new TegakiEngine(box, {
        text: 'Who wins',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
        plugins,
      }),
    );
  }

  stage.say('later in the list wins for paint');
  return stage.dispose;
};

export default mount;
