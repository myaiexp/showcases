// Custom Layout: setCustomLayout lays out tiles by position, clearCustomLayout undoes it
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

type Layout = Parameters<Niivue['setCustomLayout']>[0];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Three arrangements from position arrays; "Standard" clears the custom layout.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  // position is [left, top, width, height], all as fractions of the canvas.
  const layouts: Record<string, Layout> = {
    'Sagittal left, two stacked': [
      { sliceType: SLICE_TYPE.SAGITTAL, position: [0, 0, 0.5, 1] },
      { sliceType: SLICE_TYPE.CORONAL, position: [0.5, 0, 0.5, 0.5] },
      { sliceType: SLICE_TYPE.AXIAL, position: [0.5, 0.5, 0.5, 0.5] },
    ],
    'Big render, axial beside': [
      { sliceType: SLICE_TYPE.RENDER, position: [0, 0, 0.7, 1] },
      { sliceType: SLICE_TYPE.AXIAL, position: [0.7, 0, 0.3, 1] },
    ],
    'Big axial, two small': [
      { sliceType: SLICE_TYPE.AXIAL, position: [0, 0, 0.7, 1] },
      { sliceType: SLICE_TYPE.CORONAL, position: [0.7, 0, 0.3, 0.5] },
      { sliceType: SLICE_TYPE.SAGITTAL, position: [0.7, 0.5, 0.3, 0.5] },
    ],
  };
  const names = Object.keys(layouts);
  const apply = (name: string): void => {
    if (name === 'Standard') {
      nv.clearCustomLayout();
      nv.setSliceType(SLICE_TYPE.MULTIPLANAR);
    } else {
      nv.setCustomLayout(layouts[name]!);
    }
    stage.say(name === 'Standard' ? 'clearCustomLayout()' : `setCustomLayout: ${name}`);
  };
  stage.select('Layout', { options: [...names, 'Standard'].map((n) => ({ value: n, label: n })), value: names[0]!, onChange: apply });
  apply(names[0]!);
  stage.every(1800, (i) => {
    if (stage.preview) apply(names[i % names.length]!);
  });

  return stage.dispose;
};

export default mount;
