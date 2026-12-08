// The docs' first example: a TegakiEngine writing "Hello World" in Caveat, looping
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '48px' : '96px';

  // The engine creates its canvas and the real, selectable text inside the container.
  stage.own(
    new TegakiEngine(container, {
      text: 'Hello World',
      font: caveat,
      time: { mode: 'uncontrolled', speed: 1, loop: true },
    }),
  );

  stage.say('new TegakiEngine(container, { text, font, time: { loop: true } })');
  return stage.dispose;
};

export default mount;
