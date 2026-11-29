// Behaviors run in list order: scale() overwrites size, so a pulse must come after it
import { createEffect, emitFrom, scale, type Behavior } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// Changes the size scale() has just set, so it only shows when listed after it.
const pulse: Behavior = (particle) => {
  particle.size *= 1 + 0.3 * Math.sin(particle.age * 18);
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Same two behaviors, listed in opposite order.' });
  stage.label('[scale, pulse]', stage.width / 4);
  stage.label('[pulse, scale]', (stage.width * 3) / 4);

  function burst(x: number, behaviors: Behavior[], color: string): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.52 },
        schedule: { bursts: [{ count: 6 }] },
        particleInit: {
          position: emitFrom({ type: 'rect', width: stage.width / 4, height: stage.height * 0.5 }),
          size: stage.preview ? 30 : 46,
          color,
          shape: { type: 'circle' },
          lifetime: 3,
        },
        behaviors,
      }),
    );
  }
  const fire = (): void => {
    burst(stage.width / 4, [scale(0.5, 1), pulse], '#34d399');
    burst((stage.width * 3) / 4, [pulse, scale(0.5, 1)], '#fb7185');
  };
  stage.demo(3400, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
