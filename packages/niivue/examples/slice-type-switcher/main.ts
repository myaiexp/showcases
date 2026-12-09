// Slice Type Switcher: setSliceType picks axial, coronal, sagittal, multiplanar or render
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a slice type; the mouse still moves the crosshair.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const types = [
    { value: SLICE_TYPE.AXIAL, label: 'Axial' },
    { value: SLICE_TYPE.CORONAL, label: 'Coronal' },
    { value: SLICE_TYPE.SAGITTAL, label: 'Sagittal' },
    { value: SLICE_TYPE.MULTIPLANAR, label: 'Multiplanar' },
    { value: SLICE_TYPE.RENDER, label: 'Render' },
  ];
  stage.select('Slice type', {
    options: types,
    value: SLICE_TYPE.MULTIPLANAR,
    onChange: (type) => nv.setSliceType(type),
  });

  // Cards step through the five views; the full view leaves the choice to the select.
  if (stage.preview) {
    nv.setSliceType(SLICE_TYPE.AXIAL);
    stage.every(1600, (i) => {
      const next = types[(i + 1) % types.length]!;
      nv.setSliceType(next.value);
      stage.say(`setSliceType(${next.label})`);
    });
  }

  stage.say('Five slice types: axial, coronal, sagittal, multiplanar and render.');
  return stage.dispose;
};

export default mount;
