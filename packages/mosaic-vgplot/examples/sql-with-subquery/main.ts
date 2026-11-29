// Query.with() (a CTE) and a subquery in from(), side by side
import { Query, avg, count, gt } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Two routes to the same answer' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const perSport = Query.from('athletes').select('sport', { mean_height: avg('height'), n: count() }).groupby('sport');

  await showQueries(stage, [
    {
      label: 'subquery in from()',
      query: Query.from(perSport).select('sport', 'mean_height', 'n').where(gt('n', 200)).orderby('mean_height').limit(12),
    },
    {
      label: 'with() CTE',
      query: Query.with({ per_sport: perSport }).select('sport', 'mean_height', 'n').from('per_sport').where(gt('n', 200)).orderby('mean_height').limit(12),
    },
  ]);
  return stage.dispose;
};

export default mount;
