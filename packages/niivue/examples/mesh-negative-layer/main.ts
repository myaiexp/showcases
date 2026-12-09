// Positive and Negative Values: a layer with useNegativeCmap draws negative vertices in a second colormap
import { Niivue, NVMeshLayerDefaults, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex, vertexLayer } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // Values run from +8 near the motor cortex to -7 near the occipital pole.
  const gauss = (x: number, y: number, z: number, p: number[], w: number): number =>
    Math.exp(-((x - p[0]!) ** 2 + (y - p[1]!) ** 2 + (z - p[2]!) ** 2) / (2 * w * w));
  const signed = await vertexLayer('lh-signed.mz3', 'lh', (x, y, z) => 8 * gauss(x, y, z, [-40, -22, 58], 14) - 7 * gauss(x, y, z, [-14, -90, 6], 16));

  await nv.loadMeshes([
    {
      ...(await cortex('lh')),
      rgba255: [225, 220, 210, 255],
      layers: [
        {
          ...NVMeshLayerDefaults,
          ...signed,
          colormap: 'warm', // values above cal_min
          colormapNegative: 'winter', // values below -cal_min
          useNegativeCmap: true,
          opacity: 1,
          cal_min: 1.5,
          cal_max: 8,
        },
      ],
    },
  ]);
  nv.setRenderAzimuthElevation(270, 15);
  stage.spin(nv, 25);

  stage.say('One layer, two colormaps: warm for positive vertices and winter for negative ones.');
  return stage.dispose;
};

export default mount;
