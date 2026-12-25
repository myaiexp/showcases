// Four custom ease constructors, each plotted and run by a dot; sliders edit the parameters
import { animate, cubicBezier, irregular, linear, steps } from 'animejs';
import type { EasingFunction } from 'animejs';
import type { Mount } from '@/types.ts';
import { makeTrack } from './parts.ts';
import { button, slider, toggle } from '../../shared/controls.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const p = { steps: 5, fromStart: false, x1: 0.7, y1: -0.4, x2: 0.3, y2: 1.4, pieces: 10, randomness: 1 };
  const tracks = document.createElement('div');
  tracks.className = 'tracks';
  el.append(tracks);

  const builders: [string, () => EasingFunction][] = [
    ['steps', () => steps(p.steps, p.fromStart)],
    ['linear', () => linear(0, '1 25%', 0, 1)],
    ['cubicBezier', () => cubicBezier(p.x1, p.y1, p.x2, p.y2)],
    ['irregular', () => irregular(p.pieces, p.randomness)],
  ];
  const rows = builders.map(([name]) => makeTrack(name, tracks));
  let anims: { revert(): unknown }[] = [];

  const run = (): void => {
    anims.forEach((a) => a.revert());
    anims = builders.map(([, make], i) => {
      const ease = make();
      rows[i]!.plot(ease);
      return animate(rows[i]!.dot, { left: ['0%', '100%'], duration: 2000, ease, alternate: true, loop: true, loopDelay: 300 });
    });
  };
  run();

  if (preview) {
    // irregular() draws fresh random points each call: rebuild now and then.
    const timer = window.setInterval(() => {
      p.randomness = p.randomness === 1 ? 2 : 1;
      run();
    }, 4200);
    return () => {
      window.clearInterval(timer);
      anims.forEach((a) => a.revert());
    };
  }

  const ui = document.createElement('div');
  ui.className = 'controls';
  slider(ui, 'steps n', { min: 1, max: 12, step: 1, value: p.steps, format: String }, (v) => ((p.steps = v), run()));
  toggle(ui, 'steps fromStart', p.fromStart, (on) => {
    p.fromStart = on;
    run();
  });
  slider(ui, 'x1', { min: 0, max: 1, step: 0.05, value: p.x1, format: String }, (v) => ((p.x1 = v), run()));
  slider(ui, 'y1', { min: -1, max: 2, step: 0.05, value: p.y1, format: String }, (v) => ((p.y1 = v), run()));
  slider(ui, 'x2', { min: 0, max: 1, step: 0.05, value: p.x2, format: String }, (v) => ((p.x2 = v), run()));
  slider(ui, 'y2', { min: -1, max: 2, step: 0.05, value: p.y2, format: String }, (v) => ((p.y2 = v), run()));
  slider(ui, 'irregular steps', { min: 2, max: 30, step: 1, value: p.pieces, format: String }, (v) => ((p.pieces = v), run()));
  slider(ui, 'randomness', { min: 0, max: 3, step: 0.1, value: p.randomness, format: String }, (v) => ((p.randomness = v), run()));
  button(ui, 'New irregular points', run);
  el.append(ui);

  return () => anims.forEach((a) => a.revert());
};

export default mount;
