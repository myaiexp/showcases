// A background and border on the element itself against the same on a wrapper
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const VALUES = [7, 1284, 42, 98750, 305, 6];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: the box is the element, so it snaps to the new width. Right: a wrapper.' });
  const box = document.createElement('div');
  box.className = 'cols';
  box.style.fontSize = stage.preview ? '28px' : '48px';
  stage.root.append(box);

  const direct = document.createElement('number-flow');
  direct.className = 'direct';
  const wrapper = document.createElement('div');
  wrapper.className = 'wrapper';
  const inner = document.createElement('number-flow');
  wrapper.append(inner);

  const left = document.createElement('div');
  left.className = 'col';
  const leftTag = document.createElement('code');
  leftTag.textContent = 'on the element';
  left.append(direct, leftTag);
  const right = document.createElement('div');
  right.className = 'col';
  const rightTag = document.createElement('code');
  rightTag.textContent = 'on a wrapper';
  right.append(wrapper, rightTag);
  box.append(left, right);

  let index = 0;
  direct.update(VALUES[0]);
  inner.update(VALUES[0]);
  const next = () => {
    index = (index + 1) % VALUES.length;
    direct.update(VALUES[index]);
    // The wrapper's own width is ours to animate: measure, update, then animate between the two.
    const before = wrapper.offsetWidth;
    inner.update(VALUES[index]);
    const after = wrapper.offsetWidth;
    wrapper.animate({ width: [`${before}px`, `${after}px`] }, { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  stage.every(2000, next);
  stage.button('Next value', { onClick: next });

  stage.say('Borders and backgrounds belong on a wrapper');
  return stage.dispose;
};

export default mount;
