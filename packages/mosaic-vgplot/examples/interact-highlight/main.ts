// highlight with custom styles for unselected dots, driven by a histogram brush
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Brush the histogram', height: 200 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const brush = vg.Selection.intersect();
  const h = stage.preview ? 100 : stage.height;
  const dots = vg.plot(
    vg.dot(vg.from('weather'), { x: 'temp_min', y: 'temp_max', fill: 'orange', r: 2.5 }),
    vg.highlight({ by: brush, fill: '#555', fillOpacity: 0.3 }),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 22 : 30),
  );
  const hist = vg.plot(
    vg.rectY(vg.from('weather'), { x: vg.bin('precipitation'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.intervalX({ as: brush }),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 22 : 30),
  );
  stage.show(vg.vconcat(dots, hist));

  if (stage.preview) {
    await stage.ghost.drawn(hist);
    stage.repeat(async () => {
      await stage.ghost.sweep(hist, [0.0, 0.05], [0.0, 0.2], 1400);
      await stage.wait(900);
      await stage.ghost.sweep(hist, [0.0, 0.2], [0.2, 0.6], 1400);
      await stage.wait(900);
      stage.ghost.brush(hist, null);
    });
  }
  return stage.dispose;
};

export default mount;
