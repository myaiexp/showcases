// Mesh on the Slices: setMeshThicknessOn2D controls how much of a mesh shows on 2D slices
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to move through the brain; change how thick a slab of mesh is drawn.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [255, 120, 60, 255] },
    { ...(await cortex('rh')), rgba255: [60, 160, 255, 255] },
  ]);

  // Distance in millimetres from the slice within which the mesh is drawn.
  nv.setMeshThicknessOn2D(12);
  stage.slider('Thickness (mm)', { min: 0, max: 20, step: 1, value: 12, onInput: (v) => nv.setMeshThicknessOn2D(v) });

  // Cards cycle the slab thickness.
  if (stage.preview) stage.every(1500, (i) => nv.setMeshThicknessOn2D([6, 12, 20, 40][i % 4]!));

  stage.say('Where the surface crosses the slice it is drawn on top of the anatomy.');
  return stage.dispose;
};

export default mount;
