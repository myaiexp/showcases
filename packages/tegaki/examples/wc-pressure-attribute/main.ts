// pressure="0..1" on <tegaki-renderer>: how much the ink's width follows the recorded pen pressure
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'pixel-ratio and segment-size are the attribute shortcuts for quality.pixelRatio and quality.segmentSize.' });
  const pane = stage.pane();
  pane.style.fontSize = stage.preview ? '46px' : '96px';

  const tag = document.createElement('tegaki-renderer') as TegakiElement;
  tag.setAttribute('font', 'Caveat');
  tag.setAttribute('text', 'Pressure');
  tag.setAttribute('loop', '');
  tag.setAttribute('pixel-ratio', '2');
  pane.append(tag);

  const setPressure = (pressure: number): void => {
    tag.setAttribute('pressure', pressure.toFixed(2));
    stage.say(`<tegaki-renderer pressure="${pressure.toFixed(2)}">`);
  };
  const slider = stage.slider('pressure', { min: 0, max: 1, step: 0.05, value: 1, onInput: setPressure });
  setPressure(1);

  const levels = [0, 0.5, 1];
  stage.every(2800, (i) => {
    const level = levels[i % levels.length]!;
    slider?.set(level);
    setPressure(level);
  });
  return stage.dispose;
};

export default mount;
