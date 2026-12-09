// Label Colormap: setColormapLabel maps 0..3 to named, discretely coloured tissue classes
import { Niivue, type NiiVueLocation, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tissueClasses } from '../../shared/volumes.ts';

type LabelMap = Parameters<Niivue['addColormap']>[1];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a slice: the readout names the tissue under the crosshair.' });
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  nv.onLocationChange = (data) => stage.say((data as NiiVueLocation).string);
  await nv.loadVolumes([await tissueClasses()]);

  // One colour and one name per index. A is optional; I lists the voxel values.
  nv.volumes[0]!.setColormapLabel({
    R: [0, 0, 120, 175],
    G: [0, 90, 60, 185],
    B: [0, 120, 60, 175],
    I: [0, 1, 2, 3],
    labels: ['air', 'CSF', 'gray', 'white'],
  } as LabelMap);
  nv.updateGLVolume();

  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(i % 16 < 8 ? 3 : -3, 2, i % 10 < 5 ? 2 : -2);
  });

  return stage.dispose;
};

export default mount;
