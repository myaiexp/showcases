// argmax / argmin: which row holds the extreme value, per sport
import { Query, argmax, argmin, desc, max, min, sum } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'max gives the value; argmax gives who has it' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  await showQueries(stage, [
    {
      label: 'tallest',
      query: Query.from('athletes').select('sport', { height: max('height'), tallest: argmax('name', 'height') }).groupby('sport').orderby('sport'),
    },
    {
      label: 'shortest',
      query: Query.from('athletes').select('sport', { height: min('height'), shortest: argmin('name', 'height') }).where(vg.isNotNull('height')).groupby('sport').orderby('sport'),
    },
    {
      label: 'most gold',
      query: Query.from('athletes').select('nationality', { golds: sum('gold'), top_athlete: argmax('name', 'gold') }).groupby('nationality').orderby(desc('golds')).limit(15),
    },
  ]);
  return stage.dispose;
};

export default mount;
