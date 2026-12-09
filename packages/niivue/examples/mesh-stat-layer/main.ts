// Statistic on the Surface: a per-vertex statistic, thresholded with cal_min
import { Niivue, NVMeshLayerDefaults, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex, vertexLayer } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise the threshold: only the strongest vertices stay coloured.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // Three Gaussian blobs of different strength, defined by distance to a point on the surface.
  const blob = (x: number, y: number, z: number, p: number[], h: number, w: number): number =>
    h * Math.exp(-((x - p[0]!) ** 2 + (y - p[1]!) ** 2 + (z - p[2]!) ** 2) / (2 * w * w));
  const stat = await vertexLayer('lh-blobs.mz3', 'lh', (x, y, z) =>
    blob(x, y, z, [-40, -22, 58], 8, 12) + blob(x, y, z, [-14, -90, 6], 6, 14) + blob(x, y, z, [-56, -22, 8], 4.5, 10),
  );
  await nv.loadMeshes([
    {
      ...(await cortex('lh')),
      rgba255: [220, 215, 205, 255],
      layers: [{ ...NVMeshLayerDefaults, ...stat, colormap: 'warm', opacity: 1, cal_min: 1, cal_max: 8 }],
    },
  ]);
  nv.setRenderAzimuthElevation(270, 20);

  const threshold = (v: number): void => void nv.setMeshLayerProperty(0, 0, 'cal_min', v);
  stage.slider('Threshold', { min: 0.5, max: 7, step: 0.25, value: 1, onInput: threshold });

  if (stage.preview) {
    stage.spin(nv, 15);
    stage.every(150, (i) => threshold(1 + 3 * (0.5 + 0.5 * Math.sin(i / 8))));
  }

  stage.say('Colours start at cal_min: raising it removes the weaker blobs first.');
  return stage.dispose;
};

export default mount;
