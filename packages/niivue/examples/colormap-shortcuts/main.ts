// Colormap Shortcuts: only R, G and B are required; I and A get defaults
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

type ColorMap = Parameters<Niivue['addColormap']>[1];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate the render.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  // No A and no I: the nodes sit at 0, 127 and 255, and alpha is 0, 64, 64.
  nv.addColormap('nvg-shortcut', { R: [0, 255, 0], G: [0, 0, 255], B: [0, 0, 0] } as ColorMap);
  nv.setColormap(nv.volumes[0]!.id, 'nvg-shortcut');

  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(110, 20);
  stage.spin(nv);

  stage.say('A colormap defined with R, G and B alone, shown in a volume render.');
  return stage.dispose;
};

export default mount;
