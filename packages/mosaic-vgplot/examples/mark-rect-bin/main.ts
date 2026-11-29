// rectY over vg.bin with a slider-driven number of bins
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Bins are recomputed in DuckDB' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  const steps = vg.Param.value(20);
  const plot = vg.plot(
    vg.rectY(vg.from('flights'), { x: vg.bin('delay', { steps }), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.xLabel('arrival delay (min)'),
    vg.yTickFormat('s'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'steps', as: steps, min: 5, max: 120, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(250, () => steps.update(Math.round(30 + 25 * Math.sin((t += 0.3)))));
  }
  return stage.dispose;
};

export default mount;
