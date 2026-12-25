// delay: one global delay applied to every property of an animation, adjustable live
import { animate } from 'animejs';
import type { JSAnimation } from 'animejs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const stage = document.createElement('div');
  stage.className = 'stage';
  const dot = document.createElement('div');
  dot.className = 'dot';
  stage.append(dot);
  el.append(stage);

  let anim: JSAnimation;
  const build = (delay: number): void => {
    anim?.revert();
    // delay is a playback setting: it waits before every property starts, on each loop.
    anim = animate(dot, { x: '12rem', scale: 1.8, delay, loop: true, alternate: true, duration: 900 });
  };
  build(500);
  if (preview) return () => anim.revert();

  slider(el, 'delay', { min: 0, max: 2000, step: 100, value: 500 }, build);

  return () => {
    anim.revert();
  };
};

export default mount;
