// High-Resolution Canvas: setHighResolutionCapable chooses how many pixels back each CSS pixel
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'At pixel ratio 1 text and crosshair look soft on a high-DPI screen.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const ratios = [
    { value: -1, label: 'Blocked: 1 pixel per CSS pixel' },
    { value: 0, label: 'Screen default (true)' },
    { value: 2, label: 'Forced 2x' },
  ];
  const apply = (ratio: number): void => {
    nv.setHighResolutionCapable(ratio);
    stage.say(`setHighResolutionCapable(${ratio}): canvas ${nv.gl.drawingBufferWidth}×${nv.gl.drawingBufferHeight}`);
  };
  stage.select('Pixel ratio', { options: ratios, value: 0, onChange: apply });
  stage.every(1800, (i) => {
    if (stage.preview) apply([-1, 2][i % 2]!);
  });

  return stage.dispose;
};

export default mount;
