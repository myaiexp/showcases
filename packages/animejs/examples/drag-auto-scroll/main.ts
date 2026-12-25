// scrollSpeed and scrollThreshold: dragging toward the edge of a scrollable container scrolls it automatically
import { createDraggable } from 'animejs';
import type { Mount } from '@/types.ts';
import { fakeDrag } from '../../shared/fakedrag.ts';
import { button, slider } from '../../shared/controls.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const scroller = document.createElement('div');
  scroller.className = 'scroller';
  const content = document.createElement('div');
  content.className = 'content';
  const item = document.createElement('div');
  item.className = 'item';
  content.append(item);
  scroller.append(content);
  el.append(scroller);

  const d = createDraggable(item, { container: scroller, scrollSpeed: 1.5, scrollThreshold: 20 });

  const readout = document.createElement('div');
  readout.className = 'readout';
  const show = (): void => {
    readout.textContent = `scrollSpeed: ${d.scrollSpeed}  scrollThreshold: ${d.scrollThreshold}  scrollLeft: ${Math.round(scroller.scrollLeft)}  scrollTop: ${Math.round(scroller.scrollTop)}`;
  };
  scroller.addEventListener('scroll', show);

  let cancelDrag: (() => void) | undefined;
  const run = (): void => {
    cancelDrag?.();
    d.reset();
    scroller.scrollTo(0, 0);
    // drag toward the bottom-right corner slowly, so the edge is crossed and held
    cancelDrag = fakeDrag(item, 260, 320, 2600, show);
  };

  let timer = 0;
  if (preview) {
    run();
    timer = window.setInterval(run, 4200);
  } else {
    const panel = document.createElement('div');
    panel.className = 'panel';
    const option = (name: 'scrollSpeed' | 'scrollThreshold', max: number, step: number): void => {
      slider(panel, name, { min: 0, max, step, value: d[name] }, (v) => {
        d[name] = v;
        show();
      });
    };
    option('scrollSpeed', 5, 0.5);
    option('scrollThreshold', 80, 5);
    button(panel, 'Drag toward the bottom-right edge', run);
    el.append(panel, readout);
    show();
  }

  return () => {
    window.clearInterval(timer);
    cancelDrag?.();
    scroller.removeEventListener('scroll', show);
    d.revert();
  };
};

export default mount;
