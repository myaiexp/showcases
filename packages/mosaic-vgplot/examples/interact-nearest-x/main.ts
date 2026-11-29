// nearestX feeds a single selection that marks filterBy
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer over the chart' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));
  await vg.coordinator().exec(`CREATE TEMP TABLE aapl AS SELECT * FROM stocks WHERE Symbol = 'AAPL'`);

  const near = vg.Selection.single({ empty: true });
  const plot = vg.plot(
    vg.lineY(vg.from('aapl'), { x: 'Date', y: 'Close', stroke: '#9ecae1' }),
    vg.nearestX({ as: near }),
    vg.ruleX(vg.from('aapl', { filterBy: near }), { x: 'Date', stroke: '#fff', strokeOpacity: 0.4 }),
    vg.dot(vg.from('aapl', { filterBy: near }), { x: 'Date', y: 'Close', fill: 'orange', r: 5 }),
    vg.text(vg.from('aapl', { filterBy: near }), { x: 'Date', y: 'Close', text: 'Close', dy: -12, fill: '#fff' }),
    vg.yLabel('AAPL close ($)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.ghost.glide(plot, [0.05, 0.5], [0.95, 0.5], 3500);
      stage.ghost.leave(plot);
    });
  }
  return stage.dispose;
};

export default mount;
