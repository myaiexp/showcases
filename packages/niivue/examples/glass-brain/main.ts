// Glass Brain: translucent cortical surfaces with three fibre bundles running through them
import { Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { cortex, tracts } from '../../shared/meshes.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate, scroll to zoom.' });
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);

  // Two hemispheres (MZ3 surfaces) and a tractogram (TCK streamlines), all made in code.
  const [lh, rh, fibres] = await Promise.all([cortex('lh'), cortex('rh'), tracts()]);
  // With no volume loaded, meshes are shown in a 3D render.
  await nv.loadMeshes([
    { ...lh, rgba255: [200, 210, 235, 255], opacity: 0.2 },
    { ...rh, rgba255: [200, 210, 235, 255], opacity: 0.2 },
    fibres,
  ]);

  // Streamlines become 0.6 mm tubes, coloured by their local direction (red L-R, green A-P, blue S-I).
  const tract = 2; // index in nv.meshes
  nv.setMeshProperty(tract, 'fiberRadius', 0.6);
  nv.setMeshProperty(tract, 'fiberColor', 'Local');

  nv.setRenderAzimuthElevation(110, 20);
  stage.spin(nv);
  stage.say('Corpus callosum (red, crossing), corticospinal tracts (blue, descending) and arcuate fasciculi (green, arching).');
  return stage.dispose;
};

export default mount;
