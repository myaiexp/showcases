// Query.pivot(): sexes become columns, sports stay as rows
import { Query, avg, count } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'on() makes the columns, using() makes the cells' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  await showQueries(stage, [
    { label: 'count by sex', query: Query.pivot('athletes').on('sex').using({ n: count() }).groupby('sport').orderby('sport') },
    { label: 'in() fixes the columns', query: Query.pivot('athletes').on('sex').in('female', 'male').using({ mean_height: avg('height') }).groupby('sport').orderby('sport') },
    {
      label: 'two using() cells',
      query: Query.pivot('athletes').on('sex').using({ n: count(), height: avg('height') }).groupby('sport').orderby('sport'),
    },
  ]);
  return stage.dispose;
};

export default mount;
