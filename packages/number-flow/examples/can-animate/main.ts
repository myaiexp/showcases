// canAnimate and the three browser features it stands for
import 'number-flow';
import { canAnimate } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'When canAnimate is false every update jumps straight to the new value.' });
  const box = document.createElement('div');
  box.className = 'box';

  const flow = document.createElement('number-flow');
  flow.style.fontSize = stage.preview ? '40px' : '80px';
  flow.format = { notation: 'compact', maximumFractionDigits: 1 };

  // The three checks behind canAnimate (styles.ts), re-run here one by one.
  const supportsMod = typeof CSS !== 'undefined' && CSS.supports('line-height', 'mod(1,1)');
  const supportsLinear = (() => {
    try {
      document.createElement('div').animate({ opacity: 0 }, { easing: 'linear(0, 1)' });
      return true;
    } catch {
      return false;
    }
  })();
  const supportsProperty = typeof CSS !== 'undefined' && typeof CSS.registerProperty === 'function';

  const checks = document.createElement('ul');
  checks.className = 'checks';
  checks.style.fontSize = stage.preview ? '8.5px' : '13px';
  for (const [label, ok] of [
    ['CSS mod()', supportsMod],
    ['linear() easing', supportsLinear],
    ['CSS.registerProperty', supportsProperty],
    ['canAnimate', canAnimate],
  ] as const) {
    const item = document.createElement('li');
    item.dataset.ok = String(ok);
    const name = document.createElement('span');
    name.textContent = label;
    const state = document.createElement('b');
    state.textContent = String(ok);
    item.append(name, state);
    checks.append(item);
  }
  box.append(flow, checks);
  stage.root.append(box);

  const VALUES = [1200, 98000, 4500000, 730, 12000000];
  let index = 0;
  flow.update(VALUES[0]);
  const next = () => {
    index = (index + 1) % VALUES.length;
    flow.update(VALUES[index]);
  };
  stage.every(2200, next);
  stage.button('Next value', { onClick: next });
  stage.info(`canAnimate = ${canAnimate}\nmod() = ${supportsMod}\nlinear() = ${supportsLinear}\nregisterProperty = ${supportsProperty}`);

  stage.say(canAnimate ? 'canAnimate is true: updates animate' : 'canAnimate is false: updates jump');
  return stage.dispose;
};

export default mount;
