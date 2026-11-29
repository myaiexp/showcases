// createTable(name, query) is a snapshot; createTable(..., { view: true }) is live
import { Query, count, createTable } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { renderRows } from './rows.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Add rows to the base table and compare the copies' });
  const { vg } = stage;
  const coordinator = vg.coordinator();

  await coordinator.exec(vg.loadObjects('base', [{ n: 1 }, { n: 2 }, { n: 3 }]));
  const everything = () => Query.from('base').select('n');
  await coordinator.exec(createTable('snapshot', everything(), { temp: true, replace: true }));
  await coordinator.exec(createTable('live', everything(), { temp: true, replace: true, view: true }));

  const host = document.createElement('div');
  stage.show(host);
  const readout = stage.readout();
  readout.textContent = "createTable('snapshot', query)   createTable('live', query, { view: true })";

  async function refresh(): Promise<void> {
    const rows = [];
    for (const name of ['base', 'snapshot', 'live']) {
      const table = await coordinator.query(Query.from(name).select({ rows: count() }), { cache: false });
      rows.push({ name, kind: name === 'base' ? 'table' : name === 'snapshot' ? 'table (copy)' : 'view', rows: Number(table.get(0).rows) });
    }
    if (!stage.disposed) renderRows(host, rows);
  }
  let added = 3;
  async function append(): Promise<void> {
    const next = ++added;
    await coordinator.exec(`INSERT INTO base VALUES (${next})`);
    await refresh();
  }
  await refresh();

  if (stage.preview) stage.every(1400, () => void append());
  else {
    const button = document.createElement('button');
    button.textContent = 'INSERT one more row into base';
    button.addEventListener('click', () => void append());
    stage.show(button);
  }
  return stage.dispose;
};

export default mount;
