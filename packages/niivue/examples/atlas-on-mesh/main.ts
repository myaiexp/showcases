// Atlas on a Surface: a mesh layer with a colormapLabel shows region numbers as coloured patches
import { Niivue, NVMeshLayerDefaults, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex, vertexLayer } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  // A region number per vertex from its position: 1 frontal, 2 parietal, 3 temporal, 4 occipital.
  const regions = await vertexLayer('lh-lobes.mz3', 'lh', (_x, y, z) => (y < -70 ? 4 : z < 4 && y < 20 ? 3 : y > -16 + z * 0.1 ? 1 : 2));
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [255, 255, 255, 255], layers: [{ ...NVMeshLayerDefaults, ...regions, colormap: 'gray', opacity: 1, cal_min: 0, cal_max: 4 }] },
  ]);

  // Give the layer a label colormap, then rebuild the mesh colours.
  const mesh = nv.meshes[0]!;
  mesh.layers[0]!.colormapLabel = {
    R: [0, 230, 70, 70, 240],
    G: [0, 80, 160, 110, 200],
    B: [0, 70, 90, 220, 60],
    A: [0, 255, 255, 255, 255],
    I: [0, 1, 2, 3, 4],
    labels: ['', 'frontal', 'parietal', 'temporal', 'occipital'],
  };
  mesh.updateMesh(nv.gl);
  nv.drawScene();

  nv.setRenderAzimuthElevation(270, 15);
  stage.spin(nv, 22);

  stage.say('Four lobes on the left hemisphere: one label number per vertex, one colour per label.');
  return stage.dispose;
};

export default mount;
