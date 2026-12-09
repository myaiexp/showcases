// Mesh Colour and Opacity: setMeshProperty(index, key, value) edits a mesh that is already loaded
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the right hemisphere’s colour and opacity; the left stays as loaded.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [200, 200, 210, 255] },
    { ...(await cortex('rh')), rgba255: [60, 160, 255, 255] },
  ]);
  nv.setRenderAzimuthElevation(0, 60);

  // The first argument is the mesh's index in nv.meshes (0 = left, 1 = right).
  const hue = (h: number): void => {
    const c = (n: number): number => Math.round(255 * (0.55 + 0.45 * Math.cos(((h - n) / 360) * Math.PI * 2)));
    nv.setMeshProperty(1, 'rgba255', new Uint8Array([c(0), c(120), c(240), 255]));
  };
  stage.slider('Hue', { min: 0, max: 360, step: 5, value: 200, onInput: hue });
  stage.slider('Opacity', { min: 0.1, max: 1, step: 0.05, value: 1, onInput: (v) => nv.setMeshProperty(1, 'opacity', v) });
  stage.toggle('Left visible', { checked: true, onChange: (on) => nv.setMeshProperty(0, 'visible', on) });

  if (stage.preview) {
    stage.every(120, (i) => {
      hue(i * 8);
      nv.setMeshProperty(1, 'opacity', 0.7 + 0.3 * Math.sin(i / 8));
    });
  }

  stage.say('Meshes are edited by index: the right hemisphere changes colour and opacity, the left is untouched.');
  return stage.dispose;
};

export default mount;
