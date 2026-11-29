// A light function can follow the pointer: tilted tiles brighten towards the cursor
import { createEffect, randomOrientation, type Vec3 } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Move the pointer over the tiles. The light sits just above the pane, over the pointer.' });
  const cols = Math.floor(stage.width / 52);
  const rows = Math.floor(stage.height / 52);
  let light: Vec3 = { x: 0, y: 0, z: 1 };

  stage.scene.addEventListener('pointermove', (event) => {
    const r = stage.scene.getBoundingClientRect();
    // From the pane centre to the pointer (flipping y: particle space points up), 140 px above the page.
    light = { x: event.clientX - r.left - r.width / 2, y: -(event.clientY - r.top - r.height / 2), z: 140 };
  });

  stage.demo(600_000, () =>
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: cols * rows }] },
        particleInit: {
          position: (c) => ({
            x: ((c.index % cols) - (cols - 1) / 2) * 52,
            y: (Math.floor(c.index / cols) - (rows - 1) / 2) * 52,
            z: 0,
          }),
          orientation: randomOrientation(), // fixed tilt per tile: no spin
          size: 40,
          color: '#fbbf24',
          shape: { type: 'square', cornerRadius: 0.15 },
          lifetime: 3600,
        },
        light: () => light,
        lighting: (color, k) => ({ ...color, l: color.l * (0.4 + 0.9 * Math.max(0, k)) }),
      }),
    ),
  );

  // Cards have no pointer: the stand-in sweeps a lap around the pane.
  let t = 0;
  stage.every(60, () => {
    if (!stage.preview) return;
    t += 0.07;
    stage.ghost.move(stage.width * (0.5 + 0.4 * Math.cos(t)), stage.height * (0.5 + 0.35 * Math.sin(t * 1.3)));
  });
  return stage.dispose;
};

export default mount;
