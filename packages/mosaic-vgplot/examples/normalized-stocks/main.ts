// Stock returns re-based on whichever day the pointer is on, recomputed in SQL
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 360, hint: 'Move across the chart to pick the day you invested' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));

  // The investment day is a Param: nearestX writes it, and the y expression reads it.
  const point = vg.Param.value(new Date(Date.UTC(2013, 4, 13)));

  // Each close divided by that symbol's close on the chosen day, as a window over the symbol.
  const ratio = vg.sql`Close / max(CASE WHEN Date = ${point} THEN Close END) OVER (PARTITION BY Symbol)`;

  const plot = vg.plot(
    vg.ruleY([1], { stroke: 'currentColor', strokeOpacity: 0.4 }),
    vg.ruleX([0], { x: point, stroke: 'currentColor', strokeDasharray: '3,3' }),
    // optimize: false, because M4 sampling would wrap the window expression in min/max.
    vg.lineY(vg.from('stocks', { optimize: false }), { x: 'Date', y: ratio, stroke: 'Symbol' }),
    vg.nearestX({ as: point }),
    vg.yScale('log'),
    vg.yDomain([0.2, 6]),
    vg.yGrid(true),
    vg.yLabel('Return on investment (×)'),
    vg.yTickFormat('.1f'),
    vg.xLabel(null),
    vg.colorLegend(),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(() => stage.ghost.glide(plot, [0.05, 0.5], [0.95, 0.5], 6000), 400);
  }
  return stage.dispose;
};

export default mount;
