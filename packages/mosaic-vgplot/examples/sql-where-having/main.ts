// where runs before grouping, having runs after: three queries on the athletes table
import { Query, and, avg, count, eq, gt, literal } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Compare the three queries' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  await showQueries(stage, [
    {
      label: 'where: tall women',
      query: Query.from('athletes').select('name', 'sport', 'height').where(and(eq('sex', literal('female')), gt('height', 1.9))).orderby('height').limit(30),
    },
    {
      label: 'groupby + where',
      query: Query.from('athletes').select('sport', { n: count() }).where(eq('sex', literal('female'))).groupby('sport').orderby('sport'),
    },
    {
      label: 'groupby + having',
      query: Query.from('athletes')
        .select('sport', { n: count(), mean_height: avg('height') })
        .groupby('sport')
        .having(gt(count(), 500))
        .orderby('sport'),
    },
  ]);
  return stage.dispose;
};

export default mount;
