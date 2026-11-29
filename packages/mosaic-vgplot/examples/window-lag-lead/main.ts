// lag and lead turn a price series into changes, drawn as sticks
import { Query, cond, eq, gt, gte, lag, lead, literal, lt, sub } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Apple, 2013: change versus a day, a week and the next day' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));

  const change = (diff: ReturnType<typeof sub>) =>
    Query.from('stocks')
      .select('Date', { change: diff, move: cond(gt(diff, 0), literal('up'), literal('down')) })
      .where(eq('Symbol', literal('AAPL')), gte('Date', literal(new Date(Date.UTC(2013, 0, 1)))), lt('Date', literal(new Date(Date.UTC(2014, 0, 1)))))
      .orderby('Date');
  const chart = (t: string) =>
    vg.plot(
      vg.ruleX(vg.from(t), { x: 'Date', y1: 0, y2: 'change', stroke: 'move' }),
      vg.colorDomain(['up', 'down']),
      vg.colorRange(['seagreen', 'tomato']),
      vg.yLabel('change'),
      vg.width(stage.width),
      vg.height(stage.preview ? 150 : 300),
    );
  await showQueries(stage, [
    { label: 'Close - lag(Close)', query: change(sub('Close', lag('Close').orderby('Date'))), chart },
    { label: 'Close - lag(Close, 5)', query: change(sub('Close', lag('Close', 5).orderby('Date'))), chart },
    { label: 'lead(Close) - Close', query: change(sub(lead('Close').orderby('Date'), 'Close')), chart },
  ]);
  return stage.dispose;
};

export default mount;
