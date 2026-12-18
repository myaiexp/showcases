// Emblem Morph: six generated crests that draw themselves, morph into one another and turn
import { createScope } from 'animejs';
import type { Mount } from '@/types.ts';
import { buildArt } from './art.ts';
import { createControls } from './controls.ts';
import { EMBLEMS } from './emblems.ts';
import { attachPointer } from './input.ts';
import { createMotion, paintInstant, startIdle } from './motion.ts';
import './style.css';

const el$ = (tag: string, cls: string, parent?: Element): HTMLElement => {
  const node = document.createElement(tag);
  node.className = cls;
  parent?.append(node);
  return node;
};

const mount: Mount = (el, { preview }) => {
  // Setup: stage, emblem, engraved plate.
  const root = el$('div', preview ? 'em em-preview' : 'em');
  root.tabIndex = preview ? -1 : 0;
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Emblem morph');
  const stage = el$('div', 'em-stage', root);
  const tiltEl = el$('div', 'em-tilt', stage);
  const art = buildArt();
  tiltEl.append(art.svg);
  const plate = el$('div', 'em-plate', root);
  const title = el$('h2', 'em-title', plate);
  const motto = el$('p', 'em-motto', plate);
  el.append(root);

  let index = 0;
  paintInstant({ root, title, motto }, EMBLEMS[0]!);
  const motion = createMotion(art, { root, title, motto });
  const scope = createScope({ root });
  scope.add(() => startIdle(art));

  const timers = new Set<number>();
  const later = (fn: () => void, ms: number): void => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  let detach: (() => void) | undefined;
  let controls: ReturnType<typeof createControls> | undefined;
  const go = (to: number): void => {
    index = (to + EMBLEMS.length) % EMBLEMS.length;
    controls?.setActive(index);
    motion.morph(index);
  };

  if (preview) {
    // Scripted loop: draw, then morph twice, then draw the emblem we landed on, and so on.
    let step = 0;
    const next = (): void => {
      step = (step + 1) % 3;
      if (step === 0) motion.draw(index, () => later(next, 1100));
      else {
        index = (index + 1) % EMBLEMS.length;
        motion.morph(index, () => later(next, 900));
      }
    };
    motion.draw(index, () => later(next, 1100));
  } else {
    controls = createControls({
      pick: (i) => {
        go(i);
        root.focus({ preventScroll: true });
      },
      step: (dir) => {
        go(index + dir);
        root.focus({ preventScroll: true });
      },
      redraw: () => {
        motion.draw(index);
        root.focus({ preventScroll: true });
      },
    });
    root.append(controls.el);
    controls.setActive(index);
    detach = attachPointer(stage, tiltEl, art.spinners);
    root.addEventListener('keydown', onKey);
    motion.draw(index);
  }

  function onKey(e: KeyboardEvent): void {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(index + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(index - 1);
    else if (e.key === 'r' || e.key === 'R') motion.draw(index);
    else return;
    e.preventDefault();
  }

  return () => {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    root.removeEventListener('keydown', onKey);
    detach?.();
    motion.stop();
    scope.revert();
    root.remove();
  };
};

export default mount;
