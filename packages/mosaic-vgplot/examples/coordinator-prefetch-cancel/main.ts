// coordinator.prefetch queues low-priority queries and coordinator.cancel drops them
import { Query, count } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { renderRows } from './rows.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Requests 3 to 6 are cancelled while they wait in the queue' });
  const { vg } = stage;
  const coordinator = vg.coordinator();

  // Consolidation batches same-tick queries before they reach the queue, where cancel() looks.
  coordinator.manager.consolidate(false);
  await coordinator.exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  const host = document.createElement('div');
  stage.show(host);
  let round = 0;

  async function go(): Promise<void> {
    round += 1;
    // A running exec holds the queue, so what comes after it waits there and can still be cancelled.
    const busy = coordinator.exec('SELECT sum(delay + r.range) FROM flights, range(40) AS r');
    const queries = [1, 2, 3, 4, 5].map((i) =>
      Query.from('flights').select({ n: count() }).where(vg.sql`distance > ${i * 100 + round}`),
    );
    // The first is fetched normally; the rest are prefetched, then cancelled.
    const requests = [busy, ...queries.map((q, i) => (i < 1 ? coordinator.query(q, { cache: false }) : coordinator.prefetch(q)))];
    coordinator.cancel(requests.slice(2));
    const rows = await Promise.all(
      requests.map((r, i) =>
        (r as Promise<{ get(i: number): { n: unknown } } | null>).then(
          (table) => ({ request: i + 1, kind: i === 0 ? 'exec' : i === 1 ? 'query' : 'prefetch', outcome: 'resolved', n: table ? String(table.get(0).n) : '' }),
          (why: unknown) => ({ request: i + 1, kind: i === 0 ? 'exec' : i === 1 ? 'query' : 'prefetch', outcome: String(why), n: '' }),
        ),
      ),
    );
    if (!stage.disposed) renderRows(host, rows);
  }
  await go();
  if (stage.preview) stage.every(2500, () => void go());
  else {
    const button = document.createElement('button');
    button.textContent = 'Queue and cancel again';
    button.addEventListener('click', () => void go());
    stage.show(button);
  }
  return stage.dispose;
};

export default mount;
