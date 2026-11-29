// The same filtered histogram with a data-driven y domain and a Fixed one
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Brush the top plot: only the right-hand y axis holds still', height: 150 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const brush = vg.Selection.intersect();
  const w = stage.preview ? Math.floor(stage.width / 2) - 4 : Math.floor(stage.width / 2) - 8;
  const top = vg.plot(
    vg.rectY(vg.from('weather'), { x: vg.bin('precipitation'), y: vg.count(), fill: '#888', inset: 0.5 }),
    vg.intervalX({ as: brush }),
    vg.xLabel('precipitation (brush me)'),
    vg.width(stage.width),
    vg.height(stage.preview ? 80 : stage.height),
    vg.marginBottom(stage.preview ? 22 : 30),
  );
  const temps = (title: string, fixed: boolean) =>
    vg.plot(
      vg.rectY(vg.from('weather', { filterBy: brush }), { x: vg.bin('temp_max'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
      ...(fixed ? [vg.yDomain(vg.Fixed)] : []),
      vg.xLabel(title),
      vg.width(w),
      vg.height(stage.preview ? 80 : stage.height),
      vg.marginBottom(stage.preview ? 22 : 30),
    );
  const dynamic = temps('data-driven y', false);
  const fixed = temps('yDomain(Fixed)', true);
  stage.show(vg.vconcat(top, vg.hconcat(dynamic, fixed)));

  if (stage.preview) {
    await stage.ghost.drawn(top);
    stage.repeat(async () => {
      await stage.ghost.sweep(top, [0.0, 0.03], [0.0, 0.08], 1200);
      await stage.wait(700);
      await stage.ghost.sweep(top, [0.0, 0.08], [0.1, 0.5], 1200);
      await stage.wait(700);
      stage.ghost.brush(top, null);
    });
  }
  return stage.dispose;
};

export default mount;
