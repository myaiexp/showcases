// data-will-change on a counter that changes every few hundred milliseconds
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Use it when a number changes often; the cost is the extra memory will-change reserves.' });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '28px' : '64px';
  stage.root.append(box);

  const hinted = document.createElement('number-flow');
  hinted.setAttribute('data-will-change', '');
  hinted.format = { notation: 'compact', maximumFractionDigits: 1 };
  const plain = document.createElement('number-flow');
  plain.format = { notation: 'compact', maximumFractionDigits: 1 };

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  left.append(hinted, leftTag);
  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  right.append(plain, rightTag);
  box.append(left, right);

  let views = 12480;
  hinted.update(views);
  plain.update(views);

  // The parts live in the shadow root, which exists after the first update().
  const willChangeOf = (flow: HTMLElementTagNameMap['number-flow']) =>
    getComputedStyle(flow.shadowRoot!.querySelector('[part~=digit]')!).willChange;
  const tags = () => {
    leftTag.textContent = `data-will-change: ${willChangeOf(hinted)}`;
    rightTag.textContent = `default: ${willChangeOf(plain)}`;
    stage.info(`hinted digit will-change: ${willChangeOf(hinted)}\nplain digit will-change:  ${willChangeOf(plain)}\nviews = ${views}`);
  };
  tags();

  stage.every(380, () => {
    views += Math.floor(Math.random() * 900) + 100;
    hinted.update(views);
    plain.update(views);
    tags();
  });

  stage.say('Same ticking views counter; only the left one carries the attribute');
  return stage.dispose;
};

export default mount;
