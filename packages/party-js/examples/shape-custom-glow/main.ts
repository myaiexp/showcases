// A custom shape draws with the canvas context: three circles of falling alpha make a glow
import { cone, createEffect, drag, fade, pick, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'fillStyle is the particle colour already; globalAlpha multiplies with it, so the glow still fades.' });
  const k = stage.height / 360;

  const fire = (): void => {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: 40 }] },
        particleInit: {
          velocity: cone(0, 180, range(60 * k, 220 * k)),
          size: range(26, 46),
          color: pick(['#fbbf24', '#f472b6', '#7dd3fc']),
          shape: {
            type: 'custom',
            // Drawn in shape space (-0.5 to 0.5); the context is saved and restored for us.
            draw: (g) => {
              for (const [radius, alpha] of [[0.5, 0.12], [0.32, 0.25], [0.16, 1]] as const) {
                g.globalAlpha = alpha;
                g.beginPath();
                g.arc(0, 0, radius, 0, Math.PI * 2);
                g.fill();
              }
            },
          },
          lifetime: range(2, 3),
        },
        behaviors: [drag(1.3), fade(0.3, 1.2)],
      }),
    );
  };
  stage.demo(3200, fire);
  button(stage, 'Light up', fire);
  return stage.dispose;
};

export default mount;
