// quality: { pixelRatio } sets the canvas's supersampling on top of devicePixelRatio
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '44px' : '84px';
  const make = (label: string, pixelRatio: number): TegakiEngine => {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, {
        text: 'Crisp edges',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true },
        quality: { pixelRatio },
      }),
    );
  };
  const low = make('pixelRatio 0.25', 0.25);
  const high = make('pixelRatio 2', 2);

  stage.slider('left pixelRatio', {
    min: 0.1,
    max: 3,
    step: 0.05,
    value: 0.25,
    onInput: (pixelRatio) => low.update({ quality: { pixelRatio } }),
  });
  stage.every(400, () => {
    stage.info(`backing canvas: left ${low.canvas.width}x${low.canvas.height}, right ${high.canvas.width}x${high.canvas.height} px`);
  });
  stage.say('quality: { pixelRatio: 0.25 } against quality: { pixelRatio: 2 }');
  return stage.dispose;
};

export default mount;
