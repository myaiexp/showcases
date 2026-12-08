// font-variant-numeric: proportional-nums against tabular-nums on the same values
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [1111, 8080, 4217, 7771, 1001, 6868];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Fonts without proportional figures show no difference: it depends on the font in use.' });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '30px' : '70px';
  stage.root.append(box);

  const proportional = document.createElement('number-flow');
  proportional.className = 'prop';
  proportional.format = { useGrouping: false };
  const tabular = document.createElement('number-flow');
  tabular.className = 'tab';
  tabular.format = { useGrouping: false };

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  left.append(proportional, leftTag);
  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  right.append(tabular, rightTag);
  box.append(left, right);

  let index = 0;
  proportional.update(VALUES[0]);
  tabular.update(VALUES[0]);
  const widths = () => {
    // Width after the update has settled (the animations only transform, never resize).
    leftTag.textContent = `proportional ${proportional.offsetWidth}px`;
    rightTag.textContent = `tabular ${tabular.offsetWidth}px`;
    stage.info(`proportional-nums: ${proportional.offsetWidth}px\ntabular-nums:      ${tabular.offsetWidth}px`);
  };
  widths();

  const next = () => {
    index = (index + 1) % VALUES.length;
    proportional.update(VALUES[index]);
    tabular.update(VALUES[index]);
    widths();
  };
  stage.every(1800, next);
  stage.button('Next value', { onClick: next });

  stage.say('Tabular figures keep the width constant');
  return stage.dispose;
};

export default mount;
