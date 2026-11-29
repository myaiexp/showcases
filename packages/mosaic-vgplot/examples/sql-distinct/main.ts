// distinct versus distinctOn on the penguins table
import { Query, desc } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'distinct dedupes whole rows; distinctOn dedupes by an expression' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    { label: 'no distinct', query: Query.from('penguins').select('species', 'island').orderby('species').limit(12) },
    { label: 'distinct', query: Query.from('penguins').select('species', 'island').distinct().orderby('species', 'island') },
    {
      label: 'distinctOn species',
      query: Query.from('penguins')
        .select('species', 'island', 'body_mass')
        .where(vg.isNotNull('body_mass'))
        .distinctOn('species')
        .orderby('species', desc('body_mass')),
    },
  ]);
  return stage.dispose;
};

export default mount;
