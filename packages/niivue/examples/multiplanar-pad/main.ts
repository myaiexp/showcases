// Multiplanar Padding: setMultiplanarPadPixels leaves a gap between slice tiles
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the gap between tiles.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const apply = (pixels: number): void => {
    nv.setMultiplanarPadPixels(pixels);
    stage.say(`setMultiplanarPadPixels(${pixels})`);
  };
  stage.slider('Gap (px)', { min: 0, max: 40, step: 1, value: 8, onInput: apply });
  apply(8);
  stage.every(450, (i) => {
    if (stage.preview) apply(Math.round(10 + 10 * Math.sin(i / 4)));
  });

  return stage.dispose;
};

export default mount;
