// Query.from().select().groupby(): three aggregations, each with its generated SQL
import { Query, avg, count, max, min } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a query from the menu' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    { label: 'count per species', query: Query.from('penguins').select('species', { n: count() }).groupby('species') },
    {
      label: 'several aggregates',
      query: Query.from('penguins')
        .select('species', { n: count(), mean_mass: avg('body_mass'), lightest: min('body_mass'), heaviest: max('body_mass') })
        .groupby('species')
        .orderby('species'),
    },
    {
      label: 'two grouping columns',
      query: Query.from('penguins').select('species', 'island', { n: count() }).groupby('species', 'island').orderby('species', 'island'),
    },
  ]);
  return stage.dispose;
};

export default mount;
