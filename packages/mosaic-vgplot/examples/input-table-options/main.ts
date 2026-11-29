// table({ columns, width, align, format, height, rowBatch }) on the athletes
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Scroll: the next batch of rows is queried on demand' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const table = vg.table({
    from: 'athletes',
    columns: ['name', 'sport', 'date_of_birth', 'height', 'gold'],
    width: { name: 170, sport: 110, date_of_birth: 90, height: 70, gold: 50 },
    align: { name: 'left', sport: 'center', height: 'right', gold: 'center' },
    format: {
      date_of_birth: (d: Date) => (d ? String(d.getUTCFullYear()) : ''),
      height: (h: number) => (h == null ? '' : `${Math.round(h * 100)} cm`),
    },
    height: stage.preview ? 140 : 320,
    rowBatch: 50,
  });
  stage.show(table);

  if (stage.preview) {
    let dir = 1;
    stage.every(100, () => {
      const max = table.scrollHeight - table.clientHeight;
      if (table.scrollTop >= max - 1) dir = -1;
      else if (table.scrollTop <= 0) dir = 1;
      table.scrollTop += dir * 8;
    });
  }
  return stage.dispose;
};

export default mount;
