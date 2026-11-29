// Header clicks re-query the table with ORDER BY
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click a column header; click again to reverse; command-click clears' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const table = vg.table({
    from: 'athletes',
    columns: ['name', 'nationality', 'height', 'weight'],
    width: { name: 190, nationality: 100, height: 70, weight: 70 },
    height: stage.preview ? 140 : 300,
  });
  stage.show(table);

  if (stage.preview) {
    await stage.wait(1200);
    let i = 0;
    stage.every(1400, () => {
      const headers = table.querySelectorAll('th');
      headers[[0, 2, 2, 3, 3][i++ % 5]!]?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }
  return stage.dispose;
};

export default mount;
