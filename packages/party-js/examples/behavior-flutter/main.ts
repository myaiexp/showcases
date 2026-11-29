// drag(rate, edgeRatio): flat particles meet less drag edge-on, so they glide and sway
import { createEffect, drag, emitFrom, fade, gravity, randomOrientation, randomSpin } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const EDGE_RATIOS = [1, 0.4, 0.1];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, hint: 'Spinning strips falling at the same terminal velocity. Lower edgeRatio, wider glide.' });
  const k = stage.height / 380;
  const col = stage.width / 3;

  EDGE_RATIOS.forEach((edgeRatio, i) => {
    const x = col * (i + 0.5);
    stage.label(`edgeRatio ${edgeRatio}`, x);
    stage.demo(600_000, () =>
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x, y: 40 },
          schedule: { rate: 5, loops: Infinity },
          particleInit: {
            position: emitFrom({ type: 'rect', width: 20, height: 0 }),
            orientation: randomOrientation(),
            angularVelocity: randomSpin(120, 240), // flutter needs tumbling particles
            size: stage.preview ? 18 : 24,
            color: ['#fb7185', '#fbbf24', '#7dd3fc'][i]!,
            shape: { type: 'square', aspectRatio: 0.4, cornerRadius: 0.1 },
            lifetime: 4,
          },
          // gravity 800, terminal velocity 140: drag(800 / 140, edgeRatio)
          behaviors: [gravity(800 * k), drag(800 / 140, edgeRatio), fade(0, 0.6)],
        }),
      ),
    );
  });
  return stage.dispose;
};

export default mount;
