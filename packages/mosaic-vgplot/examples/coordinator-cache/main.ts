// Timing coordinator.query: cold, cached, and cache: false
import { Query, avg, count } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { renderRows } from './rows.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Run again: the cache is cleared first, so the first query is cold again' });
  const { vg } = stage;
  const coordinator = vg.coordinator();

  await coordinator.exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));
  const query = Query.from('flights')
    .select({ bucket: vg.sql`floor(delay / 15)`, n: count(), mean_distance: avg('distance') })
    .groupby('bucket')
    .orderby('bucket');

  const host = document.createElement('div');
  stage.show(host);
  const readout = stage.readout();
  let running = false;

  async function timed(label: string, options: object): Promise<{ run: string; ms: string }> {
    const t0 = performance.now();
    await coordinator.query(query, options);
    return { run: label, ms: (performance.now() - t0).toFixed(1) + ' ms' };
  }

  async function bench(): Promise<void> {
    if (running) return;
    running = true;
    coordinator.clear({ clients: false }); // drops the cache only
    const rows = [await timed('1  cold', {})];
    if (stage.disposed) return;
    rows.push(await timed('2  repeat, cached', {}));
    rows.push(await timed('3  repeat, cache: false', { cache: false }));
    if (stage.disposed) return;
    renderRows(host, rows);
    readout.textContent = stage.preview ? 'cached repeats skip DuckDB' : String(query);
    running = false;
  }
  await bench();

  if (stage.preview) {
    stage.every(2500, () => void bench());
  } else {
    const button = document.createElement('button');
    button.textContent = 'Clear the cache and run again';
    button.addEventListener('click', () => void bench());
    stage.show(button);
  }
  return stage.dispose;
};

export default mount;
