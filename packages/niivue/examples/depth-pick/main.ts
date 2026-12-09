// Pick a Point on the Surface: isDepthPickMesh makes a click on a 3D mesh return the surface point
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the cortex: the crosshair lands on the surface and its position is shown.' });
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      sliceType: stage.preview ? SLICE_TYPE.RENDER : SLICE_TYPE.MULTIPLANAR,
      isDepthPickMesh: true, // a click in 3D picks the mesh surface, not the volume behind it
      show3Dcrosshair: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  // Cards skip the volume: the mesh alone is enough to show the idea and is much lighter to draw.
  if (!stage.preview) await nv.loadVolumes([{ url: MNI152 }]);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [230, 185, 160, 255] },
    { ...(await cortex('rh')), rgba255: [230, 185, 160, 255] },
  ]);
  nv.opts.multiplanarForceRender = true;
  nv.setRenderAzimuthElevation(100, 20);

  nv.addEventListener('locationChange', (e) => stage.say(`Crosshair at ${(e.detail as { string?: string }).string ?? ''}`), { signal: stage.signal });
  stage.spin(nv, 20);

  stage.say('Click a point on the cortex in the 3D view.');
  return stage.dispose;
};

export default mount;
