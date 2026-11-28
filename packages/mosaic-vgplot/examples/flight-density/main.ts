// Every flight as density: a heatmap of delay by hour, cross-filtered by distance
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Brush the heatmap or the distance histogram' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  const brush = vg.Selection.crossfilter();

  // Binned and smoothed density of 231,083 points: DuckDB bins, the browser blurs.
  const heat = vg.plot(
    vg.heatmap(vg.from('flights', { filterBy: brush }), { x: 'time', y: 'delay', fill: 'density', bandwidth: 6 }),
    vg.intervalXY({ as: brush }),
    vg.xDomain(vg.Fixed),
    vg.yDomain([-60, 180]),
    vg.colorScale('symlog'),
    vg.colorScheme('magma'),
    vg.xLabel('Departure time (hour)'),
    vg.yLabel('Arrival delay (min)'),
    vg.width(stage.width),
    vg.height(stage.preview ? 130 : 300),
  );

  const distance = vg.plot(
    vg.rectY(vg.from('flights', { filterBy: brush }), { x: vg.bin('distance'), y: vg.count(), fill: '#f0b35b', inset: 0.5 }),
    vg.intervalX({ as: brush }),
    vg.xDomain(vg.Fixed),
    vg.yTickFormat('s'),
    vg.xLabel('Distance (miles)'),
    vg.width(stage.width),
    vg.height(stage.preview ? 70 : 140),
  );

  stage.show(vg.vconcat(heat, distance));

  if (stage.preview) {
    await stage.ghost.drawn(heat);
    stage.repeat(async () => {
      await stage.ghost.sweep(heat, [[0.05, 0.05], [0.3, 0.3]], [[0.55, 0.05], [0.95, 0.35]], 2400);
      await stage.wait(1000);
      stage.ghost.brush(heat, null);
      await stage.ghost.sweep(distance, [0.0, 0.08], [0.25, 0.6], 2000);
      await stage.wait(1000);
      stage.ghost.brush(distance, null);
    });
  }
  return stage.dispose;
};

export default mount;
