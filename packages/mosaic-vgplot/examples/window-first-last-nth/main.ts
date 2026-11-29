// first_value, nth_value and last_value per stock symbol
import { Query, div, first_value, frameRows, last_value, nth_value } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'One window per symbol, ordered by date' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));

  await showQueries(stage, [
    {
      label: 'rebased to the first close',
      query: Query.from('stocks')
        .select('Symbol', 'Date', { rebased: div('Close', first_value('Close').partitionby('Symbol').orderby('Date')) })
        .orderby('Date'),
      chart: (t) =>
        vg.plot(
          vg.lineY(vg.from(t), { x: 'Date', y: 'rebased', stroke: 'Symbol', z: 'Symbol' }),
          vg.yScale('log'),
          vg.yGrid(true),
          vg.width(stage.width),
          vg.height(stage.preview ? 150 : 320),
        ),
    },
    {
      label: 'first, 10th and last close',
      query: Query.from('stocks')
        .select({
          symbol: 'Symbol',
          first: first_value('Close').partitionby('Symbol').orderby('Date').frame(frameRows([null, null])),
          tenth: nth_value('Close', 10).partitionby('Symbol').orderby('Date').frame(frameRows([null, null])),
          last: last_value('Close').partitionby('Symbol').orderby('Date').frame(frameRows([null, null])),
        })
        .distinct()
        .orderby('symbol'),
    },
  ]);
  return stage.dispose;
};

export default mount;
