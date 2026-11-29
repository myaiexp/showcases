// contour with a slider-driven number of thresholds
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the number of thresholds' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  const thresholds = vg.Param.value(10);
  const plot = vg.plot(
    vg.contour(vg.from('flights'), { x: 'time', y: 'distance', fill: 'density', thresholds, bandwidth: 14 }),
    vg.colorScheme('viridis'),
    vg.xLabel('departure hour'),
    vg.yScale('sqrt'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'thresholds', as: thresholds, min: 2, max: 30, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(350, () => thresholds.update(Math.round(11 + 9 * Math.sin((t += 0.4)))));
  }
  return stage.dispose;
};

export default mount;
