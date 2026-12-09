// Orientation Labels: show, hide or complete the L/R/A/P/S/I letters around each slice
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Turn the orientation letters on, off, or to all four edges.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.AXIAL);

  const states = [
    { value: 'default', label: 'Default', visible: true, all: false },
    { value: 'all', label: 'All four edges', visible: true, all: true },
    { value: 'off', label: 'Hidden', visible: false, all: false },
  ];
  const apply = (name: string): void => {
    const s = states.find((x) => x.value === name)!;
    nv.setIsOrientationTextVisible(s.visible);
    nv.setShowAllOrientationMarkers(s.all);
    stage.say(`setIsOrientationTextVisible(${s.visible}), setShowAllOrientationMarkers(${s.all})`);
  };
  stage.select('Labels', { options: states, value: 'default', onChange: apply });
  stage.every(1500, (i) => {
    if (stage.preview) apply(states[i % states.length]!.value);
  });

  return stage.dispose;
};

export default mount;
