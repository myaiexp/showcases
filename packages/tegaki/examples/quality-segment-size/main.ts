// quality: { segmentSize } is the longest drawn segment, in CSS px, when the ink varies along a stroke
import { taperPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const taper = [taperPlugin({ startLength: 0.4, endLength: 0.4 })];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '48px' : '110px';
  const make = (label: string, segmentSize: number): TegakiEngine => {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, {
        text: 'Taper',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true },
        plugins: taper,
        pressure: 0,
        quality: { segmentSize },
      }),
    );
  };
  const coarse = make('segmentSize 30', 30);
  make('segmentSize 2', 2);

  stage.slider('left segmentSize (px)', {
    min: 1,
    max: 60,
    step: 1,
    value: 30,
    onInput: (segmentSize) => coarse.update({ quality: { segmentSize } }),
  });
  stage.say('quality: { segmentSize: 30 } against 2, with a taper varying the width');
  return stage.dispose;
};

export default mount;
