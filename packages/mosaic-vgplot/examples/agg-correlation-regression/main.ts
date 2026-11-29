// corr and regr* aggregates per species, and the fitted lines they imply
import { Query, add, corr, covarPop, max, min, mul, regrAvgX, regrAvgY, regrCount, regrIntercept, regrR2, regrSlope } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Bill depth predicted from bill length' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const y = 'bill_depth';
  const x = 'bill_length';
  // The line's two ends: slope * x + intercept at the smallest and largest x of each species.
  const ends = (pick: typeof min) =>
    Query.from('penguins')
      .select('species', { x: pick(x), y: add(mul(regrSlope(y, x), pick(x)), regrIntercept(y, x)) })
      .groupby('species');

  await showQueries(stage, [
    { label: 'corr, covarPop', query: Query.from('penguins').select('species', { corr: corr(x, y), covarPop: covarPop(x, y) }).groupby('species').orderby('species') },
    {
      label: 'regr* family',
      query: Query.from('penguins')
        .select('species', { n: regrCount(y, x), slope: regrSlope(y, x), intercept: regrIntercept(y, x), r2: regrR2(y, x), avg_x: regrAvgX(y, x), avg_y: regrAvgY(y, x) })
        .groupby('species')
        .orderby('species'),
    },
    {
      label: 'fitted lines',
      query: Query.unionAll(ends(min), ends(max)),
      chart: (fit) =>
        vg.plot(
          vg.dot(vg.from('penguins'), { x, y, fill: 'species', r: 2.5, fillOpacity: 0.6 }),
          vg.line(vg.from(fit), { x: 'x', y: 'y', z: 'species', stroke: 'species', strokeWidth: 2.5 }),
          vg.grid(true),
          vg.width(stage.width),
          vg.height(stage.preview ? 150 : 320),
        ),
    },
  ]);
  return stage.dispose;
};

export default mount;
