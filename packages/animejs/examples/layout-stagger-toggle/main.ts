// Layout update toggle: flip a class inside update() with a stagger() delay
import { createLayout, stagger } from 'animejs';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const root = document.createElement('div');
  root.className = 'layout-root';
  for (const name of ['A', 'B', 'C', 'D', 'E']) {
    const item = document.createElement('div');
    item.className = 'item';
    item.textContent = name;
    root.append(item);
  }
  el.append(root);

  const layout = createLayout(root, { ease: 'outExpo', duration: 700 });
  let gap = 60;

  const toggle = (): void => {
    layout.update(
      () => root.classList.toggle('row'),
      // Count from the opposite end depending on the state we are heading to.
      { delay: stagger(gap, { from: root.classList.contains('row') ? 'last' : 'first' }) },
    );
  };

  let timer = 0;
  if (preview) {
    timer = window.setInterval(toggle, 1800);
  } else {
    const panel = document.createElement('div');
    panel.className = 'panel';
    button(panel, 'Toggle layout', toggle, true);
    slider(panel, 'delay', { min: 0, max: 200, step: 1, value: gap, format: (v) => `stagger(${v})` }, (v) => {
      gap = v;
    });
    el.append(panel);
  }

  return () => {
    window.clearInterval(timer);
    layout.revert();
  };
};

export default mount;
