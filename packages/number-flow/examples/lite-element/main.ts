// Your own element from number-flow/lite, driven by formatToData instead of update()
import NumberFlowLite, { define, formatToData } from 'number-flow/lite';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// define() skips a name that is already taken, so the class survives a second mount.
class LiteCounter extends NumberFlowLite {}
define('nf-lite-counter', LiteCounter);

const VALUES = [1280, 42, 99999, 7, 5310, 640];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No format or update() here: the element only takes parsed data, like the framework wrappers give it.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '54px' : '90px';

  const flow = document.createElement('nf-lite-counter') as LiteCounter;
  const tag = document.createElement('code');
  tag.textContent = '<nf-lite-counter>';
  box.append(flow, tag);
  stage.root.append(box);

  // You own the formatter: parse the value into parts, and hand them over as `data`.
  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const show = (value: number) => {
    flow.data = formatToData(value, formatter);
    stage.info(`flow.data = formatToData(${value}, new Intl.NumberFormat('en-US', ...))`);
  };

  let index = 0;
  show(VALUES[0]!);
  const next = () => {
    index = (index + 1) % VALUES.length;
    show(VALUES[index]!);
  };
  stage.every(2100, next);
  stage.button('Next value', { onClick: next });

  stage.say('A custom element built on number-flow/lite');
  return stage.dispose;
};

export default mount;
