// React to Rotation: azimuthElevationChange recolours the mesh from the camera angle
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate: the colour follows the azimuth.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [255, 255, 255, 255] },
    { ...(await cortex('rh')), rgba255: [255, 255, 255, 255] },
  ]);

  // The handler gets the new angles in detail and turns the azimuth into an RGB colour.
  nv.addEventListener(
    'azimuthElevationChange',
    (e) => {
      const hue = (e.detail.azimuth / 360) * Math.PI * 2;
      const c = (shift: number): number => Math.round(150 + 105 * Math.cos(hue - shift));
      const rgba = new Uint8Array([c(0), c((Math.PI * 2) / 3), c((Math.PI * 4) / 3), 255]);
      nv.meshes.forEach((_m, i) => nv.setMeshProperty(i, 'rgba255', rgba));
      stage.say(`Azimuth ${e.detail.azimuth.toFixed(0)} degrees.`);
    },
    { signal: stage.signal },
  );

  nv.setRenderAzimuthElevation(30, 15);
  stage.spin(nv, 40);

  stage.say('Rotate the brain: each camera change fires an event whose handler recolours the surface.');
  return stage.dispose;
};

export default mount;
