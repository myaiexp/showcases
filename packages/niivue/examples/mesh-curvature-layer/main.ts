// Curvature Layer: folding depth per vertex as a grey layer, with cal_min / cal_max as the contrast
import { Niivue, NVMeshLayerDefaults, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex, vertexLayer } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate. Narrow the range for harder contrast.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);

  const depth = { ...NVMeshLayerDefaults, ...(await vertexLayer('lh-depth.mz3', 'lh', (_x, _y, _z, d) => d)) };
  await nv.loadMeshes([{ ...(await cortex('lh')), rgba255: [255, 255, 255, 255], layers: [{ ...depth, colormap: 'gray', opacity: 1, cal_min: -3, cal_max: 3 }] }]);
  nv.setRenderAzimuthElevation(270, 10);

  // Layer 0 of mesh 0: change its window without reloading anything.
  const setRange = (w: number): void => {
    void nv.setMeshLayerProperty(0, 0, 'cal_min', -w);
    void nv.setMeshLayerProperty(0, 0, 'cal_max', w);
  };
  stage.slider('Range ±', { min: 0.5, max: 6, step: 0.25, value: 3, onInput: setRange });

  if (stage.preview) {
    stage.spin(nv, 20);
    stage.every(150, (i) => setRange(0.8 + 2.4 * (0.5 + 0.5 * Math.sin(i / 8))));
  }

  stage.say('Folding depth as a grey layer: bright gyri, dark sulci; the window narrows with cal_min and cal_max.');
  return stage.dispose;
};

export default mount;
