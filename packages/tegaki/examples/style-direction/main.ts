// direction: 'rtl' sets the container's CSS direction; Hebrew starts at the right edge
import { TegakiEngine } from 'tegaki/core';
import suezOne from 'tegaki/fonts/suez-one';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '36px' : '72px';
  const make = (direction: 'ltr' | 'rtl'): TegakiEngine => {
    const container = stage.pane({ label: `direction: '${direction}'` });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, {
        text: 'שלום עולם',
        font: suezOne,
        time: { mode: 'uncontrolled', loop: true },
        direction,
      }),
    );
  };
  make('ltr');
  const lower = make('rtl');

  stage.select('lower pane direction', {
    options: [
      { value: 'rtl' as const, label: 'rtl' },
      { value: 'ltr' as const, label: 'ltr' },
    ],
    value: 'rtl' as const,
    onChange: (direction) => {
      lower.update({ direction });
      stage.say(`engine.update({ direction: '${direction}' })`);
    },
  });
  stage.say("direction: 'ltr' above, direction: 'rtl' below");
  return stage.dispose;
};

export default mount;
