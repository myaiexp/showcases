// coordinator.query() resolves to an Arrow table; its rows fill a plain HTML table
import { Query, avg, count, gt } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { renderRows, type Row } from './rows.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the slider to change the threshold' });
  const { vg } = stage;
  const coordinator = vg.coordinator();

  await coordinator.exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const host = document.createElement('div');
  stage.show(host);
  const readout = stage.readout();

  async function run(minMass: number): Promise<void> {
    const query = Query.from('penguins')
      .select('species', { n: count(), mean_mass: avg('body_mass') })
      .where(gt('body_mass', minMass))
      .groupby('species')
      .orderby('species');
    const table = await coordinator.query(query);
    if (stage.disposed) return;
    renderRows(host, table.toArray() as Row[]);
    readout.textContent = stage.preview ? `body_mass > ${minMass}` : `${query}\n${table.numRows} rows returned`;
  }
  await run(3500);

  if (stage.preview) {
    let t = 0;
    stage.every(900, () => void run(3000 + (t++ % 5) * 400));
  } else {
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '2700';
    input.max = '6000';
    input.step = '100';
    input.value = '3500';
    input.addEventListener('input', () => void run(+input.value));
    stage.show(input);
  }
  return stage.dispose;
};

export default mount;
