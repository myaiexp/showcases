// Positive and Negative Colormaps: colormap for the positive values, colormapNegative for the rest
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Activations are positive, default-mode deactivations negative.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', colormapNegative: 'winter', cal_min: 3, cal_max: 7 },
  ]);
  nv.volumes[0]!.colorbarVisible = false;
  nv.moveCrosshairInVox(0, -50, 25);

  const pairs = [
    { value: 'warm|winter', label: 'warm / winter' },
    { value: 'green2orange|green2cyan', label: 'green2orange / green2cyan' },
    { value: 'hot|cool', label: 'hot / cool' },
    { value: 'warm|', label: 'warm only' },
  ];
  const apply = (pair: string): void => {
    const [positive = '', negative = ''] = pair.split('|');
    const id = nv.volumes[1]!.id;
    nv.setColormap(id, positive);
    nv.setColormapNegative(id, negative);
    stage.say(`colormap '${positive}', colormapNegative '${negative}'`);
  };
  stage.select('Pair', { options: pairs, value: 'warm|winter', onChange: apply });
  stage.every(1500, (i) => {
    if (stage.preview) apply(pairs[i % pairs.length]!.value);
  });

  return stage.dispose;
};

export default mount;
