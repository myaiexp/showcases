// One animation with percentage keyframes, counted callbacks, method buttons and live properties
import { animate } from 'animejs';
import type { JSAnimation } from 'animejs';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import './style.css';

const CALLBACKS = ['onBegin', 'onBeforeUpdate', 'onUpdate', 'onRender', 'onLoop', 'onPause', 'onComplete'] as const;

const mount: Mount = (el, { preview }) => {
  const track = document.createElement('div');
  track.className = 'track';
  // The squares are the targets: an array of elements is a valid first argument.
  const squares = [0, 1, 2].map(() => {
    const sq = document.createElement('div');
    sq.className = 'sq';
    track.append(sq);
    return sq;
  });
  el.append(track);

  const counts: Record<string, number> = Object.fromEntries(CALLBACKS.map((n) => [n, 0]));
  const bump = (name: string) => (): void => {
    counts[name] = (counts[name] ?? 0) + 1;
  };
  const anim: JSAnimation = animate(squares, {
    keyframes: {
      '0%': { x: 0, rotate: 0 },
      '50%': { x: 150, rotate: 180 },
      '100%': { x: 0, rotate: 360 },
    },
    duration: 2400,
    ease: 'inOutSine',
    loop: 2,
    onBegin: bump('onBegin'),
    onBeforeUpdate: bump('onBeforeUpdate'),
    onUpdate: bump('onUpdate'),
    onRender: bump('onRender'),
    onLoop: bump('onLoop'),
    onPause: bump('onPause'),
    onComplete: bump('onComplete'),
  });

  const readout = document.createElement('pre');
  readout.className = 'readout';
  const show = (): void => {
    const calls = CALLBACKS.map((n) => `${n}: ${counts[n]}`).join('\n');
    const props = [
      `currentTime: ${Math.round(anim.currentTime)} / ${anim.duration}`,
      `progress: ${anim.progress.toFixed(2)}`,
      `currentIteration: ${anim.currentIteration}`,
      `speed: ${anim.speed}`,
      `paused: ${anim.paused}  reversed: ${anim.reversed}`,
      `backwards: ${anim.backwards}  completed: ${anim.completed}`,
    ].join('\n');
    readout.textContent = preview ? `onLoop: ${counts.onLoop}` : `${props}\n\n${calls}`;
  };
  show();
  const timer = window.setInterval(show, preview ? 400 : 60);
  // In the card the loop count is finite, so restart it to stay alive.
  const keepAlive = preview ? window.setInterval(() => anim.completed && anim.restart(), 500) : 0;
  el.append(readout);

  if (!preview) {
    const panel = document.createElement('div');
    panel.className = 'panel';
    button(panel, 'play()', () => void anim.play());
    button(panel, 'pause()', () => void anim.pause());
    button(panel, 'resume()', () => void anim.resume());
    button(panel, 'reverse()', () => void anim.reverse());
    button(panel, 'alternate()', () => void anim.alternate());
    button(panel, 'restart()', () => void anim.restart());
    button(panel, 'complete()', () => void anim.complete());
    button(panel, 'reset()', () => void anim.reset());

    slider(panel, 'seek()', { min: 0, max: 1, step: 0.01, value: 0 }, (v) => void anim.pause().seek(anim.duration * v));
    slider(panel, 'speed', { min: 0.25, max: 3, step: 0.25, value: 1 }, (v) => {
      anim.speed = v;
    });
    el.append(panel);
  }

  return () => {
    window.clearInterval(timer);
    window.clearInterval(keepAlive);
    anim.revert();
  };
};

export default mount;
