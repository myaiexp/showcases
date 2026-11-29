// A centred moving average with rows([k, k]) and a running average with rows([null, 0])
import { Query, avg, eq, frameRows, literal } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Apple closing price with three window frames' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));

  const smooth = (frame: [number | null, number | null]) =>
    Query.from('stocks')
      .select('Date', 'Close', { average: avg('Close').orderby('Date').frame(frameRows(frame)) })
      .where(eq('Symbol', literal('AAPL')))
      .orderby('Date');
  const chart = (t: string) =>
    vg.plot(
      vg.lineY(vg.from(t), { x: 'Date', y: 'Close', stroke: '#667', strokeWidth: 1 }),
      vg.lineY(vg.from(t), { x: 'Date', y: 'average', stroke: 'tomato', strokeWidth: 2 }),
      vg.yGrid(true),
      vg.width(stage.width),
      vg.height(stage.preview ? 150 : 320),
    );
  await showQueries(stage, [
    { label: 'frameRows([3, 3]): 7 days', query: smooth([3, 3]), chart },
    { label: 'frameRows([30, 30]): 61 days', query: smooth([30, 30]), chart },
    { label: 'frameRows([null, 0]): running mean', query: smooth([null, 0]), chart },
  ]);
  return stage.dispose;
};

export default mount;
