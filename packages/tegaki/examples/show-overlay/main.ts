// showOverlay reveals the real DOM text that the canvas strokes are laid out against
import { TegakiEngine } from 'tegaki/core';
import italianno from 'tegaki/fonts/italianno';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The red text is the selectable DOM text. The ink is drawn over it on a canvas.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '56px' : '112px';

  const engine = stage.own(
    new TegakiEngine(container, {
      text: 'Overlay',
      font: italianno,
      time: { mode: 'uncontrolled', loop: true },
      showOverlay: true,
    }),
  );
  const say = (on: boolean): void => stage.say(`showOverlay: ${on}`);
  say(true);

  const toggle = stage.toggle('showOverlay', {
    checked: true,
    onChange: (on) => {
      engine.update({ showOverlay: on });
      say(on);
    },
  });
  stage.every(2800, (i) => {
    const on = i % 2 === 1;
    toggle?.set(on);
    engine.update({ showOverlay: on });
    say(on);
  });
  return stage.dispose;
};

export default mount;
