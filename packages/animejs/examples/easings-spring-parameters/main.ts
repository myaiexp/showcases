// A block flung along a lane by spring(): perceived or physics parameters, adjustable live
import { animate, spring } from 'animejs';
import type { Mount } from '@/types.ts';
import { button, select, slider } from '../../shared/controls.ts';
import './style.css';

type Mode = 'perceived' | 'physics';
const P = { bounce: 0.5, duration: 500, mass: 1, stiffness: 100, damping: 10, velocity: 0 };

const mount: Mount = (el, { preview }) => {
  const lane = document.createElement('div');
  lane.className = 'lane';
  const block = document.createElement('div');
  block.className = 'block';
  lane.append(block);
  el.append(lane);

  const status = document.createElement('div');
  status.className = 'status';
  let mode: Mode = 'perceived';
  let anim: { revert(): unknown } | undefined;
  let forward = true;

  const play = (): void => {
    anim?.revert();
    status.textContent = '';
    const distance = lane.clientWidth - block.offsetWidth - 8;
    const to = forward ? distance : 0;
    forward = !forward;
    const ease =
      mode === 'perceived'
        ? spring({
            bounce: P.bounce,
            duration: P.duration,
            // Fires when the spring *feels* done, before the settling duration ends.
            onComplete: () => (status.textContent = 'spring onComplete (perceived)'),
          })
        : spring({ mass: P.mass, stiffness: P.stiffness, damping: P.damping, velocity: P.velocity });
    anim = animate(block, {
      x: to,
      rotate: forward ? 0 : 180,
      ease,
      onComplete: () => {
        if (!preview) status.textContent += ' | animation onComplete (settled)';
      },
    });
  };

  let timer = 0;
  if (preview) {
    P.bounce = 0.55;
    play();
    timer = window.setInterval(play, 1800);
    return () => {
      window.clearInterval(timer);
      anim?.revert();
    };
  }

  const ui = document.createElement('div');
  ui.className = 'controls';
  const modes: { value: Mode; label: string }[] = [
    { value: 'perceived', label: 'perceived (bounce, duration)' },
    { value: 'physics', label: 'physics (mass, stiffness, damping, velocity)' },
  ];
  select(ui, 'parameters', modes, mode, (m) => {
    mode = m;
    show();
  });
  const defs: [keyof typeof P, Mode, number, number, number][] = [
    ['bounce', 'perceived', -0.5, 1, 0.05],
    ['duration', 'perceived', 100, 2000, 50],
    ['mass', 'physics', 1, 10, 0.5],
    ['stiffness', 'physics', 10, 400, 5],
    ['damping', 'physics', 1, 60, 1],
    ['velocity', 'physics', -200, 200, 10],
  ];
  const rows: [Mode, HTMLElement][] = [];
  P.bounce = 0.5;
  for (const [key, m, min, max, step] of defs) {
    const input = slider(ui, key, { min, max, step, value: P[key], format: String }, (v) => (P[key] = v));
    rows.push([m, input.parentElement!]);
  }
  const show = (): void => rows.forEach(([m, l]) => (l.hidden = m !== mode));
  show();
  button(ui, 'Fling the block', play, true);
  el.append(ui, status);
  play();

  return () => anim?.revert();
};

export default mount;
