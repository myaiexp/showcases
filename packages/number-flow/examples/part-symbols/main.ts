// Each symbol kind (currency, group, decimal, sign, prefix, suffix) styled through its own part
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1234.56, -98765.4, 480000.05, -7.5, 25012.99];
const KINDS = ['prefix', 'sign', 'currency', 'group', 'decimal', 'suffix'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Part names: symbol, plus currency, group, decimal, sign, prefix or suffix.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '22px' : '64px';

  const flow = document.createElement('number-flow');
  flow.format = { style: 'currency', currency: 'USD', signDisplay: 'always' };
  flow.numberPrefix = '~';
  flow.numberSuffix = ' net';
  const legend = document.createElement('div');
  legend.className = 'legend';
  for (const kind of KINDS) {
    const chip = document.createElement('span');
    chip.dataset.kind = kind;
    chip.textContent = kind;
    legend.append(chip);
  }
  box.append(flow, legend);
  stage.root.append(box);

  let index = 0;
  flow.update(VALUES[0]);
  const next = () => {
    index = (index + 1) % VALUES.length;
    flow.update(VALUES[index]);
  };
  stage.every(2200, next);
  stage.button('Next value', { onClick: next });

  stage.say('One colour per symbol part');
  return stage.dispose;
};

export default mount;
