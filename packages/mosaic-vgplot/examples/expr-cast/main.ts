// cast and tryCast to VARCHAR and INTEGER, plus int32 / float32 / float64
import { Query, cast, float32, float64, int32, tryCast } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'tryCast gives NULL where cast would raise an error' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    {
      label: 'cast to VARCHAR',
      query: Query.from('penguins').select('species', { mass: 'body_mass', as_text: cast('body_mass', 'VARCHAR'), as_double: cast('body_mass', 'DOUBLE') }).limit(8),
    },
    {
      label: 'tryCast text to INTEGER',
      query: Query.from('penguins').select('species', 'island', { island_number: tryCast('island', 'INTEGER'), mass_text_number: tryCast(cast('body_mass', 'VARCHAR'), 'INTEGER') }).limit(8),
    },
    {
      label: 'int32, float32, float64',
      query: Query.from('penguins').select('bill_length', { int32: int32('bill_length'), float32: float32('bill_length'), float64: float64('bill_length') }).limit(8),
    },
  ]);
  return stage.dispose;
};

export default mount;
