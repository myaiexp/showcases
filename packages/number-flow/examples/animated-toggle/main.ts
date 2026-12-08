// Animated toggle: animated = false makes update() jump, animated = true brings the motion back
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [4180, 920, 7305, 66, 2750, 15_040];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch animated off and update(): the number jumps.' });

  const col = document.createElement('div');
  col.className = 'col';
  col.style.fontSize = stage.preview ? '56px' : '104px';
  const flow = document.createElement('number-flow');
  const state = document.createElement('div');
  state.className = 'state';
  col.append(flow, state);
  stage.root.append(col);

  let n = 0;
  const setAnimated = (on: boolean): void => {
    flow.animated = on;
    state.textContent = `animated = ${on}`;
    state.dataset.on = String(on);
  };
  const show = (value: number): void => {
    flow.update(value);
    stage.info(`flow.animated = ${flow.animated}\nflow.update(${value})`);
  };
  setAnimated(true);
  show(VALUES[0]!);

  if (stage.preview) {
    // Two animated updates, then two instant ones, over and over.
    stage.play(async () => {
      for (;;) {
        setAnimated(true);
        await stage.wait(900);
        show(VALUES[++n % VALUES.length]!);
        await stage.wait(1500);
        show(VALUES[++n % VALUES.length]!);
        await stage.wait(1500);
        setAnimated(false);
        await stage.wait(700);
        show(VALUES[++n % VALUES.length]!);
        await stage.wait(1000);
        show(VALUES[++n % VALUES.length]!);
        await stage.wait(1000);
      }
    });
    stage.say('animated = true / false');
  } else {
    stage.say('animated is a plain property; it defaults to true.');
    const toggle = stage.toggle('animated', { checked: true, onChange: setAnimated });
    stage.button('Next value', { onClick: () => show(VALUES[++n % VALUES.length]!) });
    stage.button('Random', { onClick: () => show(Math.floor(Math.random() * 20_000)) });
    void toggle;
  }

  return stage.dispose;
};

export default mount;
