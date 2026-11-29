// Arithmetic operators on penguin measurements
import { Query, add, div, idiv, mod, mul, nullif, pow, sub } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Each column is one operator applied to body_mass' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    {
      label: 'add, sub, mul, div',
      query: Query.from('penguins')
        .select({ mass: 'body_mass', plus_100: add('body_mass', 100), minus_100: sub('body_mass', 100), times_2: mul('body_mass', 2), per_1000: div('body_mass', 1000) })
        .where(vg.isNotNull('body_mass'))
        .limit(8),
    },
    {
      label: 'idiv, mod, pow',
      query: Query.from('penguins')
        .select({ mass: 'body_mass', idiv_500: idiv('body_mass', 500), mod_500: mod('body_mass', 500), squared_km: pow(div('flipper_length', 1000), 2) })
        .where(vg.isNotNull('body_mass'))
        .limit(8),
    },
    {
      label: 'nullif guards division',
      query: Query.from('penguins').select({ ratio: div('bill_length', nullif('bill_depth', 0)), bill_length: 'bill_length', bill_depth: 'bill_depth' }).limit(8),
    },
  ]);
  return stage.dispose;
};

export default mount;
