// Stacking two glowPlugin() entries in plugins: a wide soft one and a tight bright one
import { glowPlugin, type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same plugin can appear twice. Each entry blurs its own copy of the ink, so the two add up.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '110px';

  const on = { wide: true, tight: true };
  const list = (): TegakiPlugin[] => [
    ...(on.wide ? [glowPlugin({ radius: 0.3, color: '#b04cff' })] : []),
    ...(on.tight ? [glowPlugin({ radius: 0.04, color: '#ffffff' })] : []),
  ];

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Stacked',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: list(),
    }),
  );

  stage.toggle('wide purple glow', { checked: on.wide, onChange: (v) => ((on.wide = v), engine.update({ plugins: list() })) });
  stage.toggle('tight white glow', { checked: on.tight, onChange: (v) => ((on.tight = v), engine.update({ plugins: list() })) });

  stage.say('plugins: [glowPlugin({ radius: 0.3 }), glowPlugin({ radius: 0.04 })]');
  return stage.dispose;
};

export default mount;
