// Otsu Segmentation: drawOtsu(levels) paints 2 to 4 intensity classes into the drawing layer
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick how many classes Otsu should find.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // Each call replaces the drawing with one value per class; the darkest class is left clear.
  const segment = (levels: number): void => {
    nv.drawOtsu(levels);
    stage.say(`${levels} classes. Intensity thresholds: ${stage.preview ? '' : nv.findOtsu(levels).map((t) => t.toFixed(0)).join(', ')}.`);
  };
  stage.select('Classes', {
    options: [2, 3, 4].map((n) => ({ value: n, label: `${n} classes` })),
    value: 3,
    onChange: segment,
  });
  segment(3);
  nv.setDrawOpacity(0.6);

  // Cards run through the three settings.
  if (stage.preview) stage.every(2500, (i) => segment(2 + (i % 3)));
  return stage.dispose;
};

export default mount;
