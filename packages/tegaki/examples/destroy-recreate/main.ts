// engine.destroy() frees an engine and its DOM; the container is the caller's and can host a new one
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'destroy() leaves the container; a new TegakiEngine can use it again.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '88px';
  let engine: TegakiEngine | null = null;

  const readout = (): void => {
    const canvases = container.querySelectorAll('canvas').length;
    stage.info(`${engine ? 'engine alive' : 'engine destroyed'}: ${canvases} canvas in the container`);
  };
  const create = (): void => {
    if (engine) return;
    engine = stage.own(new TegakiEngine(container, { text: 'Born again', font: caveat, time: { mode: 'uncontrolled', loop: true } }));
    stage.say('new TegakiEngine(container, { ... })');
    readout();
  };
  const destroy = (): void => {
    if (!engine) return;
    engine.destroy();
    engine = null;
    stage.say('engine.destroy()');
    readout();
  };
  stage.button('destroy()', { onClick: destroy });
  stage.button('recreate', { onClick: create });

  create();
  stage.play(async () => {
    for (;;) {
      await stage.wait(3500);
      destroy();
      await stage.wait(1200);
      create();
    }
  });
  return stage.dispose;
};

export default mount;
