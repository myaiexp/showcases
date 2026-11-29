// stringAgg and arrayAgg, with and without distinct()
import { Query, arrayAgg, count, stringAgg } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Each island collects its penguins\' species' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    { label: 'stringAgg().distinct()', query: Query.from('penguins').select('island', { species: stringAgg('species').distinct() }).groupby('island').orderby('island') },
    { label: 'arrayAgg().distinct()', query: Query.from('penguins').select('island', { species: arrayAgg('species').distinct(), n: count() }).groupby('island').orderby('island') },
    { label: 'arrayAgg()', query: Query.from('penguins').select('island', { first_rows: arrayAgg('body_mass') }).groupby('island').orderby('island') },
  ]);
  return stage.dispose;
};

export default mount;
