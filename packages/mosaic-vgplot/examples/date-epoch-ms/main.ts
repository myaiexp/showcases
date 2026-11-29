// epoch_ms(date), and the gap to the previous row in hours via lag
import { Query, div, eq, epoch_ms, lag, literal, sub } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Weekends make the 72-hour gaps' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));

  const msGap = sub(epoch_ms('Date'), lag(epoch_ms('Date')).orderby('Date'));
  await showQueries(stage, [
    {
      label: 'epoch_ms',
      query: Query.from('stocks').select('Date', { epoch_ms: epoch_ms('Date') }).where(eq('Symbol', literal('AAPL'))).orderby('Date').limit(10),
    },
    {
      label: 'gap in hours',
      query: Query.from('stocks').select('Date', { hours_since_previous: div(msGap, 3600000) }).where(eq('Symbol', literal('AAPL'))).orderby('Date').limit(10),
    },
  ]);
  return stage.dispose;
};

export default mount;
