// Volume Opacity: setOpacity fades one layer of the scene
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the opacity of volume 1, the activation overlay.' });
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
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);
  nv.moveCrosshairInVox(-30, -14, 20);

  // Index 0 is the background, 1 the overlay; opacity runs from 0 to 1.
  stage.slider('Overlay opacity', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => nv.setOpacity(1, v) });

  stage.every(1500, (i) => {
    if (stage.preview) nv.setOpacity(1, 0.5 + 0.5 * Math.sin(i * 0.9));
  });

  stage.say('nv.setOpacity(1, value) fades the overlay in and out over the grey brain.');
  return stage.dispose;
};

export default mount;
