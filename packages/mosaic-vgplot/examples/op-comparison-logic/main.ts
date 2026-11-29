// and / or / not over comparisons, drawn as true/false colours
import { Query, and, gt, gte, lt, not, or } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Highlighted: penguins for which the predicate is true' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const longBill = gt('bill_length', 45);
  const shallow = lt('bill_depth', 17);
  const predicate = (p: unknown) => Query.from('penguins').select('bill_length', 'bill_depth', { hit: p as never });
  const chart = (t: string) =>
    vg.plot(
      vg.dot(vg.from(t), { x: 'bill_length', y: 'bill_depth', fill: 'hit', r: 3 }),
      vg.colorDomain([true, false]),
      vg.colorRange(['tomato', '#556']),
      vg.grid(true),
      vg.width(stage.width),
      vg.height(stage.preview ? 150 : 300),
    );
  await showQueries(stage, [
    { label: 'and(gt(bill_length, 45), lt(bill_depth, 17))', query: predicate(and(longBill, shallow)), chart },
    { label: 'or(gt(bill_length, 45), lt(bill_depth, 17))', query: predicate(or(longBill, shallow)), chart },
    { label: 'not(and(...))', query: predicate(not(and(longBill, shallow))), chart },
    { label: 'gte(bill_length, 40) and lt(bill_length, 48)', query: predicate(and(gte('bill_length', 40), lt('bill_length', 48))), chart },
  ]);
  return stage.dispose;
};

export default mount;
