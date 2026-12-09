// Remove Haze: removeHaze(level) clears the faint noise around the head, using Otsu thresholds
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ctHead } from '../../shared/phantoms.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a level: the CT is reloaded, then cleaned at that level.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  const ct = await ctHead();

  // The image is changed in place, so each level starts from a fresh load.
  const clean = async (level: number): Promise<void> => {
    await nv.loadVolumes([{ ...ct, colormap: 'gray', cal_min: -1000, cal_max: 300 }]);
    if (level > 0) nv.removeHaze(level, 0);
    stage.say(level > 0 ? `removeHaze(${level}) applied.` : 'The original image.');
  };
  stage.select('Level', {
    options: [0, 1, 2, 3, 4, 5].map((n) => ({ value: n, label: n === 0 ? 'none' : `level ${n}` })),
    onChange: (n) => void clean(n),
  });
  await clean(0);

  if (stage.preview) stage.every(3500, (i) => void clean(i % 2 === 0 ? 0 : 5));
  return stage.dispose;
};

export default mount;
