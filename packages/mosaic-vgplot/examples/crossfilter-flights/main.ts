// 231,083 flights in two histograms, each brush cross-filtering the other in DuckDB
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 180, hint: 'Drag across either histogram' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  // One crossfilter selection: each brush filters every chart except its own.
  const brush = vg.Selection.crossfilter();

  const histogram = (field: string, label: string) =>
    vg.plot(
      vg.rectY(vg.from('flights', { filterBy: brush }), { x: vg.bin(field), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
      vg.intervalX({ as: brush }),
      vg.xLabel(label),
      vg.yTickFormat('s'),
      vg.width(stage.width),
      vg.height(stage.preview ? 100 : stage.height),
    );

  const delay = histogram('delay', 'Arrival delay (min)');
  const time = histogram('time', 'Departure time (hour)');
  stage.show(vg.vconcat(delay, time));

  if (stage.preview) {
    await stage.ghost.drawn(delay);
    stage.repeat(async () => {
      await stage.ghost.sweep(delay, [0.02, 0.1], [0.45, 0.95], 1800);
      await stage.wait(900);
      await stage.ghost.sweep(time, [0.05, 0.25], [0.6, 0.95], 1800);
      await stage.wait(900);
      stage.ghost.brush(time, null);
      stage.ghost.brush(delay, null);
    });
  }
  return stage.dispose;
};

export default mount;
