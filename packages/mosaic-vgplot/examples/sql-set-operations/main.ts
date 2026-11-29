// Query.union / intersect / except over islands per species
import { Query, eq, literal } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Adelie lives on three islands, Gentoo on one, Chinstrap on one' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const islands = (species: string) => Query.from('penguins').select('island').where(eq('species', literal(species)));
  await showQueries(stage, [
    { label: 'union Gentoo, Chinstrap', query: Query.union(islands('Gentoo'), islands('Chinstrap')).orderby('island') },
    { label: 'unionAll Gentoo, Adelie', query: Query.unionAll(Query.from('penguins').select('island').where(eq('species', literal('Gentoo'))).distinct(), Query.from('penguins').select('island').where(eq('species', literal('Adelie'))).distinct()).orderby('island') },
    { label: 'intersect Adelie, Gentoo', query: Query.intersect(islands('Adelie'), islands('Gentoo')) },
    { label: 'except Adelie, Chinstrap', query: Query.except(islands('Adelie'), islands('Chinstrap')).orderby('island') },
  ]);
  return stage.dispose;
};

export default mount;
