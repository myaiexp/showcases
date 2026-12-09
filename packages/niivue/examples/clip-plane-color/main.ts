// Clip Plane Color: setClipPlaneColor tints the cut face of a clipped render
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a colour for the cut face.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(60, 15);
  nv.setClipPlane([0.1, 270, 0]);

  const colors = [
    { value: '0.7,0,0.7,0.5', label: 'Purple (default)' },
    { value: '0,0.8,0.8,0.6', label: 'Cyan' },
    { value: '1,1,1,0.5', label: 'White' },
    { value: '1,1,1,-0.5', label: 'White shading (negative alpha)' },
  ];
  const apply = (rgba: string): void => {
    nv.setClipPlaneColor(rgba.split(',').map(Number));
    stage.say(`setClipPlaneColor([${rgba}])`);
  };
  stage.select('Colour', { options: colors, value: colors[0]!.value, onChange: apply });
  stage.every(1500, (i) => {
    if (stage.preview) apply(colors[i % colors.length]!.value);
  });

  return stage.dispose;
};

export default mount;
