// loadParquet(name, file, { select, where }) creates a filtered table of three columns
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Only women over 1.85 m, and only three columns' });
  const { vg } = stage;

  const load = vg.loadParquet('tall_women', 'data/athletes.parquet', {
    select: ['name', 'sport', 'height'],
    where: "sex = 'female' AND height > 1.85",
  });
  await vg.coordinator().exec(load);

  const table = vg.table({ from: 'tall_women', height: stage.preview ? 140 : 280, width: 420 });
  const sql = document.createElement('pre');
  sql.style.cssText = 'margin:0 0 8px;font-size:11px;color:var(--fg-2);white-space:pre-wrap;max-width:100%';
  sql.textContent = String(load).replace(/ (FROM|WHERE) /g, '\n$1 ');
  stage.show(vg.vconcat(sql, table));

  if (stage.preview) {
    let dir = 1;
    stage.every(120, () => {
      const max = table.scrollHeight - table.clientHeight;
      if (table.scrollTop >= max) dir = -1;
      else if (table.scrollTop <= 0) dir = 1;
      table.scrollTop += dir * 6;
    });
  }
  return stage.dispose;
};

export default mount;
