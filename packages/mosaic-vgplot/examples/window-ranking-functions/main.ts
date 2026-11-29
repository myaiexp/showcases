// row_number, rank and dense_rank over tied flipper lengths
import { Query, dense_rank, rank, row_number } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Look at the tied flipper lengths' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    {
      label: 'row_number, rank, dense_rank',
      query: Query.from('penguins')
        .select({
          flipper: 'flipper_length',
          row_number: row_number().orderby('flipper_length'),
          rank: rank().orderby('flipper_length'),
          dense_rank: dense_rank().orderby('flipper_length'),
        })
        .where(vg.isNotNull('flipper_length'))
        .orderby('flipper_length')
        .limit(15),
    },
  ]);
  return stage.dispose;
};

export default mount;
