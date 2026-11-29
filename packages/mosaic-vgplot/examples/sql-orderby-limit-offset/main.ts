// orderby + limit + offset: a page of the top medal winners
import { Query, desc } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Each query is one page of the ranking' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const ranking = () => Query.from('athletes').select('name', 'nationality', 'sport', 'gold', 'silver', 'bronze').orderby(desc('gold'), desc('silver'), 'name');
  await showQueries(stage, [
    { label: 'top 8', query: ranking().limit(8) },
    { label: 'next 8 (offset 8)', query: ranking().limit(8).offset(8) },
    { label: 'ranks 17 to 24', query: ranking().limit(8).offset(16) },
  ]);
  return stage.dispose;
};

export default mount;
