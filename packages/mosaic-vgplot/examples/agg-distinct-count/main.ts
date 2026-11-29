// count(column).distinct(): how many nations compete in each sport
import { Query, count, desc } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Rows versus distinct nations' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const query = Query.from('athletes')
    .select('sport', { athletes: count(), nations: count('nationality').distinct() })
    .groupby('sport')
    .orderby(desc('nations'))
    .limit(12);
  await showQueries(stage, [
    {
      label: 'distinct nations (chart)',
      query,
      chart: (t) =>
        vg.plot(
          vg.barX(vg.from(t), { y: 'sport', x: 'nations', fill: 'steelblue', sort: { y: '-x' } }),
          vg.yLabel(null),
          vg.marginLeft(100),
          vg.width(stage.width),
          vg.height(stage.preview ? 150 : 320),
        ),
    },
    { label: 'table', query },
  ]);
  return stage.dispose;
};

export default mount;
