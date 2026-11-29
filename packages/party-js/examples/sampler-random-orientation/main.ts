// randomOrientation() tilts in 3D; with an axis it only turns around that axis
import { createEffect, emitFrom, fade, randomOrientation } from 'party-js';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'No spin here: every strip keeps the orientation it was born with.' });
  stage.label('randomOrientation()', stage.width / 4);
  stage.label('randomOrientation(z axis)', (stage.width * 3) / 4);
  const boxW = stage.width / 2 - 36;

  function strips(x: number, orientation: ReturnType<typeof randomOrientation>): void {
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x, y: stage.height * 0.52 },
        schedule: { bursts: [{ count: 26 }] },
        particleInit: {
          position: emitFrom({ type: 'rect', width: boxW, height: stage.height * 0.55 }),
          orientation, // +z faces the viewer, so turning around z only rotates within the screen
          size: stage.preview ? 30 : 46,
          color: '#fbbf24',
          shape: { type: 'square', aspectRatio: 0.4, cornerRadius: 0.1 },
          lifetime: 2.6,
        },
        behaviors: [fade(0.2, 0.6)],
      }),
    );
  }
  const fire = (): void => {
    strips(stage.width / 4, randomOrientation());
    strips((stage.width * 3) / 4, randomOrientation({ x: 0, y: 0, z: 1 }));
  };
  stage.demo(3000, fire);
  button(stage, 'Fire again', fire);
  return stage.dispose;
};

export default mount;
