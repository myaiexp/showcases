// gravity(g) with drag(g / v) makes particles fall at a terminal velocity of v
import { createEffect, drag, emitFrom, fade, gravity, type Behavior } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'The readout is the fall speed measured inside a behavior, in px/s.' });
  const k = stage.height / 360;
  const G = 800 * k; // px/s²
  const col = stage.width / 3;
  const readouts: HTMLElement[] = [];
  const speeds = [0, 0, 0];

  [60, 160, 320].forEach((terminal, i) => {
    const v = terminal * k;
    const x = col * (i + 0.5);
    const label = stage.label(`drag(${(G / v).toFixed(1)})`, x);
    label.style.textAlign = 'center';
    const readout = document.createElement('b');
    readout.textContent = '…';
    label.append(document.createElement('br'), readout);
    readouts.push(readout);

    // A behavior that only reads: it records the speed of particles past the start-up phase.
    const probe: Behavior = (p) => {
      if (p.age > 0.6 * p.lifetime) speeds[i] = -p.velocity.y;
    };
    stage.demo(600_000, () =>
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x, y: 56 },
          schedule: { rate: 4, loops: Infinity },
          particleInit: {
            position: emitFrom({ type: 'rect', width: 24, height: 0 }),
            size: 9,
            color: ['#fb7185', '#fbbf24', '#7dd3fc'][i]!,
            shape: { type: 'circle' },
            lifetime: stage.height / v,
          },
          behaviors: [gravity(G), drag(G / v), probe, fade(0, 0.4)],
        }),
      ),
    );
  });
  stage.every(250, () => readouts.forEach((r, i) => (r.textContent = `${(speeds[i]! / k).toFixed(0)} px/s`)));
  return stage.dispose;
};

export default mount;
