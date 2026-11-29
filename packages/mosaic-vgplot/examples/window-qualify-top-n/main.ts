// qualify(row_number() <= n): the top athletes in each sport
import { Query, desc, lte, row_number } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Change n to keep more of each group' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const top = (n: number) => {
    const place = row_number().partitionby('sport').orderby(desc('height'), 'name');
    return Query.from('athletes')
      .select('sport', 'name', 'height', { place })
      .where(vg.isNotNull('height'))
      .qualify(lte(place, n))
      .orderby('sport', 'place');
  };
  await showQueries(stage, [
    { label: 'top 1 per sport', query: top(1) },
    { label: 'top 2 per sport', query: top(2) },
    { label: 'top 3 per sport', query: top(3) },
  ]);
  return stage.dispose;
};

export default mount;
