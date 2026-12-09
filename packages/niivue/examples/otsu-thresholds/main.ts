// Otsu Thresholds: findOtsu returns class boundaries, used here as cal_min
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Choose a class count, then which boundary becomes the display minimum.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152, colormap: 'gray' }]);
  const vol = nv.volumes[0]!;
  const max = vol.cal_max ?? 100;

  // The result starts with the image minimum and ends with its maximum; the numbers between are the cuts.
  const apply = (levels: number, cut: number): void => {
    const t = nv.findOtsu(levels);
    const lo = t[Math.min(cut, t.length - 2)] ?? 0;
    vol.cal_min = lo;
    vol.cal_max = max;
    nv.updateGLVolume();
    stage.say(`Otsu boundaries for ${levels} classes: ${t.map((v) => v.toFixed(0)).join(', ')}. Display starts at ${lo.toFixed(0)}.`);
  };
  let levels = 3;
  let cut = 1;
  stage.select('Classes', { options: [2, 3, 4].map((n) => ({ value: n, label: `${n}` })), value: 3, onChange: (n) => ((levels = n), apply(levels, cut)) });
  stage.select('Cut', { options: [0, 1, 2].map((n) => ({ value: n, label: `boundary ${n + 1}` })), value: 1, onChange: (n) => ((cut = n), apply(levels, cut)) });
  apply(levels, cut);

  if (stage.preview) stage.every(1500, (i) => apply(4, i % 3));
  return stage.dispose;
};

export default mount;
