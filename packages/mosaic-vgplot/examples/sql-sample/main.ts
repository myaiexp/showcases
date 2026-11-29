// Query.sample: 400 rows, a 0.2% fraction and 3,000 rows, as scatterplots
import { Query } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Fewer rows, same shape' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  const scatter = (table: string) =>
    vg.plot(
      vg.dot(vg.from(table), { x: 'distance', y: 'delay', r: 1.5, fill: 'steelblue', fillOpacity: 0.6 }),
      vg.xDomain([0, 2500]),
      vg.yDomain([-60, 240]),
      vg.width(stage.width),
      vg.height(stage.preview ? 150 : 300),
    );
  await showQueries(stage, [
    { label: 'sample(400, "reservoir")', query: Query.from('flights').select('distance', 'delay').sample(400, 'reservoir'), chart: scatter },
    { label: 'sample(0.002, "bernoulli")', query: Query.from('flights').select('distance', 'delay').sample(0.002, 'bernoulli'), chart: scatter },
    { label: 'sample(3000)', query: Query.from('flights').select('distance', 'delay').sample(3000), chart: scatter },
  ]);
  return stage.dispose;
};

export default mount;
