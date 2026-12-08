// The five section parts (left, number, integer, fraction, right) outlined and labelled
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1234.5, 98.25, 40712.8, 6.1, 305.75];
const SECTIONS = ['left', 'number', 'integer', 'fraction', 'right'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'left and right hold symbols; number holds integer and fraction.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '23px' : '70px';

  const flow = document.createElement('number-flow');
  flow.format = { style: 'currency', currency: 'USD', minimumFractionDigits: 2, signDisplay: 'always' };
  flow.numberSuffix = '/mo';
  const legend = document.createElement('div');
  legend.className = 'legend';
  for (const name of SECTIONS) {
    const chip = document.createElement('span');
    chip.dataset.part = name;
    chip.textContent = name;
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

  stage.say('Sections: left, number (integer + fraction), right');
  return stage.dispose;
};

export default mount;
