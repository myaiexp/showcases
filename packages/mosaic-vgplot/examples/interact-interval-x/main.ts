// intervalX over a time series crossfilters a category chart
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag across the timeline', height: 180 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const brush = vg.Selection.crossfilter();
  const h = stage.preview ? 100 : stage.height;
  const time = vg.plot(
    vg.rectY(vg.from('weather'), { x: vg.bin('date', { interval: 'month' }), y: vg.sum('precipitation'), fill: 'steelblue', inset: 0.5 }),
    vg.intervalX({ as: brush }),
    vg.xLabel(null),
    vg.yLabel('precipitation'),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 20 : 30),
  );
  const kinds = vg.plot(
    vg.barX(vg.from('weather', { filterBy: brush }), { y: 'weather', x: vg.count(), fill: 'weather' }),
    vg.xDomain(vg.Fixed),
    vg.yLabel(null),
    vg.marginLeft(60),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 22 : 30),
  );
  stage.show(vg.vconcat(time, kinds));

  if (stage.preview) {
    await stage.ghost.drawn(time);
    stage.repeat(async () => {
      await stage.ghost.sweep(time, [0.0, 0.2], [0.35, 0.6], 1800);
      await stage.wait(800);
      await stage.ghost.sweep(time, [0.35, 0.6], [0.7, 1.0], 1800);
      await stage.wait(800);
      stage.ghost.brush(time, null);
    });
  }
  return stage.dispose;
};

export default mount;
