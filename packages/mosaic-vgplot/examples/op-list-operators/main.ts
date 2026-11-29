// Testing and indexing list columns built with arrayAgg
import { Query, arrayAgg, createTable, listContains, listHasAll, listHasAny, literal, slice, subscript } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'One list of species per island' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));
  await vg.coordinator().exec(
    createTable('island_species', Query.from('penguins').select('island', { species: arrayAgg('species').distinct() }).groupby('island'), { temp: true, replace: true }),
  );

  const names = (...v: string[]) => v.map((s) => literal(s));
  await showQueries(stage, [
    {
      label: 'listContains',
      query: Query.from('island_species').select('island', 'species', { has_gentoo: listContains('species', literal('Gentoo')) }).orderby('island'),
    },
    {
      label: 'listHasAny, listHasAll',
      query: Query.from('island_species')
        .select('island', { any_of_gentoo_chinstrap: listHasAny('species', names('Gentoo', 'Chinstrap')), all_of_adelie_gentoo: listHasAll('species', names('Adelie', 'Gentoo')) })
        .orderby('island'),
    },
    {
      label: 'subscript, slice',
      query: Query.from('island_species').select('island', { first: subscript('species', 1), first_two: slice('species', 1, 2) }).orderby('island'),
    },
  ]);
  return stage.dispose;
};

export default mount;
