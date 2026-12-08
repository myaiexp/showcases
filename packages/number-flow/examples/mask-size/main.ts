// --number-flow-mask-height and --number-flow-mask-width set from sliders (a slow sweep in cards)
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A tall mask fades digits out early; a wide one softens the left and right edges.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '64px' : '110px';

  const flow = document.createElement('number-flow');
  flow.format = { useGrouping: false };
  box.append(flow);
  stage.root.append(box);

  let height = 0.25;
  let width = 0.5;
  const apply = () => {
    flow.style.setProperty('--number-flow-mask-height', `${height}em`);
    flow.style.setProperty('--number-flow-mask-width', `${width}em`);
    stage.info(`--number-flow-mask-height: ${height.toFixed(2)}em\n--number-flow-mask-width: ${width.toFixed(2)}em`);
  };
  apply();

  let value = 2480;
  flow.update(value);
  const next = () => {
    value = 1000 + Math.floor(Math.random() * 9000);
    flow.update(value);
  };
  stage.every(1700, next);

  if (stage.preview) {
    // Cards have no sliders: sweep both values instead.
    stage.frame((t) => {
      height = 0.05 + 0.3 * (0.5 + 0.5 * Math.sin(t / 900));
      width = 0.1 + 0.6 * (0.5 + 0.5 * Math.sin(t / 1300));
      apply();
    });
    stage.say('mask height and width sweeping');
  } else {
    stage.slider('Mask height', {
      min: 0,
      max: 0.5,
      step: 0.01,
      value: height,
      format: (v) => `${v.toFixed(2)}em`,
      onInput: (v) => {
        height = v;
        apply();
      },
    });
    stage.slider('Mask width', {
      min: 0,
      max: 1,
      step: 0.01,
      value: width,
      format: (v) => `${v.toFixed(2)}em`,
      onInput: (v) => {
        width = v;
        apply();
      },
    });
    stage.button('Next value', { onClick: next });
    stage.say('Drag the sliders while the digits are spinning');
  }
  return stage.dispose;
};

export default mount;
