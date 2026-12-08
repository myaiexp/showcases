// pressure: 0 draws one even width per stroke, 1 follows the recorded pen pressure, 0.5 blends
import { TegakiEngine } from 'tegaki/core';
import italianno from 'tegaki/fonts/italianno';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Pressure runs ahead of every plugin, so a taper or variation listed afterwards sees the widths it made.' });

  for (const pressure of [0, 0.5, 1]) {
    const box = stage.pane({ label: `pressure: ${pressure}` });
    box.style.fontSize = stage.preview ? '40px' : '80px';
    stage.own(
      new TegakiEngine(box, {
        text: 'Pressure',
        font: italianno,
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
        pressure,
      }),
    );
  }

  if (!stage.preview) stage.say('new TegakiEngine(box, { pressure: 0 | 0.5 | 1 })');
  return stage.dispose;
};

export default mount;
