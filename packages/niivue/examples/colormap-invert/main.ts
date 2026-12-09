// Invert a Colormap: volume.colormapInvert flips the mapping, updateGLVolume applies it
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Flip the colormap of the brain.' });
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
  await nv.loadVolumes([{ ...brain, colormap: 'viridis' }]);

  const setInvert = (invert: boolean): void => {
    const volume = nv.volumes[0]!;
    volume.colormapInvert = invert;
    // Unlike setGamma, a property change does not redraw by itself.
    nv.updateGLVolume();
    stage.say(`colormapInvert = ${invert}`);
  };
  stage.toggle('Invert', { checked: false, onChange: setInvert });
  stage.every(1500, (i) => {
    if (stage.preview) setInvert(i % 2 === 0);
  });

  return stage.dispose;
};

export default mount;
