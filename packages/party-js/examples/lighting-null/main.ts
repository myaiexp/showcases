// lighting: null draws particles in exactly their own colour, with no shading as they turn
import { createEffect, type Quat } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COUNT = 4;
const aroundY = (degrees: number): Quat => {
  const half = (degrees * Math.PI) / 360;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240, hint: 'The same turning squares. Without lighting only the width changes, never the shade.' });
  const size = Math.min(stage.width / 2 / (COUNT + 0.5), 56);
  stage.label('default lighting', stage.width / 4);
  stage.label('lighting: null', (stage.width * 3) / 4);

  function row(x: number, lighting?: null): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height / 2 },
        schedule: { bursts: [{ count: COUNT }] },
        particleInit: {
          position: (c) => ({ x: (c.index - (COUNT - 1) / 2) * size * 1.2, y: 0, z: 0 }),
          orientation: (c) => aroundY(c.index * 30),
          angularVelocity: { x: 0, y: 100, z: 0 },
          size,
          color: '#34d399',
          shape: { type: 'square', cornerRadius: 0.1 },
          lifetime: 3600,
        },
        ...(lighting === null ? { lighting } : {}), // leave the key out to keep the default
      }),
    );
  }
  stage.demo(600_000, () => {
    row(stage.width / 4);
    row((stage.width * 3) / 4, null);
  });
  return stage.dispose;
};

export default mount;
