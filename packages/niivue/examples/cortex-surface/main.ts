// Cortical Surface With Overlays: loadMeshes with per-vertex layers (folding depth, then a statistic)
import { Niivue, NVMeshLayerDefaults, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex, vertexLayer } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate, scroll to zoom.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // A layer is a file of one value per vertex. Folding depth makes gyri bright and sulci dark;
  // the statistic peaks near the motor cortex.
  const layers = async (side: 'lh' | 'rh', sign: number) => [
    {
      ...NVMeshLayerDefaults,
      ...(await vertexLayer(`${side}-depth.mz3`, side, (_x, _y, _z, depth) => depth)),
      colormap: 'gray',
      opacity: 0.7,
      cal_min: -4,
      cal_max: 4,
    },
    {
      ...NVMeshLayerDefaults,
      ...(await vertexLayer(`${side}-stat.mz3`, side, (x, y, z) => 8 * Math.exp(-((x - sign * 38) ** 2 + (y + 22) ** 2 + (z - 58) ** 2) / (2 * 14 ** 2)))),
      colormap: 'warm',
      opacity: 1,
      cal_min: 2,
      cal_max: 8,
    },
  ];
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [255, 255, 255, 255], layers: await layers('lh', -1) },
    { ...(await cortex('rh')), rgba255: [255, 255, 255, 255], layers: await layers('rh', 1) },
  ]);

  nv.setRenderAzimuthElevation(60, 20);
  stage.spin(nv);

  stage.say('Each hemisphere is a mesh; layers colour it per vertex: grey for folding depth, warm for the statistic.');
  return stage.dispose;
};

export default mount;
