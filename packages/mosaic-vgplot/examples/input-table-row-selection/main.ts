// table({ as }): hovering a row highlights that penguin in the scatterplot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 260, hint: 'Move the pointer down the table' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const row = vg.Selection.single();
  const columns = ['species', 'island', 'bill_length', 'bill_depth', 'body_mass'];
  const table = vg.table({ from: 'penguins', as: row, columns, width: { species: 80, island: 80, bill_length: 80, bill_depth: 80, body_mass: 80 }, height: stage.preview ? 120 : 260 });
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3.5 }),
    vg.highlight({ by: row }),
    vg.xDomain([30, 62]),
    vg.yDomain([12, 23]),
    vg.grid(true),
    vg.width(stage.preview ? 150 : 420),
    vg.height(stage.preview ? 150 : 260),
  );
  stage.show(vg.hconcat(table, plot));

  if (stage.preview) {
    await stage.wait(1200);
    let i = 0;
    stage.every(500, () => {
      const rows = table.querySelectorAll('tbody tr');
      const cell = rows[i++ % Math.min(rows.length, 12)]?.querySelector('td');
      cell?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
    });
  }
  return stage.dispose;
};

export default mount;
