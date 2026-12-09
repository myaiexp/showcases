// Event Log: several addEventListener calls on one viewer, each removed with the stage's signal
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the slices, change the view type and the render angle: each shows up in the log.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.MULTIPLANAR, multiplanarForceRender: true }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // One listener per event; { signal } removes them all when the example is closed.
  const { signal } = stage;
  nv.addEventListener('locationChange', (e) => stage.log(`locationChange  ${(e.detail as { string: string }).string.trim()}`), { signal });
  nv.addEventListener('intensityChange', (e) => stage.log(`intensityChange  range ${(e.detail.cal_min ?? 0).toFixed(0)} to ${(e.detail.cal_max ?? 0).toFixed(0)}`), { signal });
  nv.addEventListener('sliceTypeChange', (e) => stage.log(`sliceTypeChange  ${SLICE_TYPE[e.detail.sliceType]}`), { signal });
  nv.addEventListener('azimuthElevationChange', (e) => stage.log(`azimuthElevationChange  ${e.detail.azimuth.toFixed(0)}, ${e.detail.elevation.toFixed(0)}`), { signal });

  stage.select('View', {
    options: [SLICE_TYPE.MULTIPLANAR, SLICE_TYPE.AXIAL, SLICE_TYPE.CORONAL, SLICE_TYPE.SAGITTAL, SLICE_TYPE.RENDER].map((v) => ({ value: v, label: SLICE_TYPE[v]! })),
    onChange: (v) => nv.setSliceType(v),
  });

  if (stage.preview) {
    // Cards cannot be clicked: the crosshair walks about, firing locationChange each step.
    stage.every(200, (i) => {
      nv.scene.crosshairPos = nv.mm2frac([Math.sin(i / 6) * 45, Math.cos(i / 8) * 60 - 10, Math.sin(i / 10) * 40 + 10]);
      nv.drawScene();
      nv.createOnLocationChange();
    });
  }

  stage.say('Every action of the viewer arrives as an event with a typed detail.');
  return stage.dispose;
};

export default mount;
