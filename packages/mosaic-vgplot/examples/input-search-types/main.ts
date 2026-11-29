// The four search types side by side, each over the same names
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Try "an" in each box; the regexp box also takes "^a.*n$"' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const column = (type: 'contains' | 'prefix' | 'suffix' | 'regexp') => {
    const selection = vg.Selection.intersect();
    const box = vg.search({ label: type, from: 'athletes', column: 'name', as: selection, type });
    const names = vg.table({ from: 'athletes', filterBy: selection, columns: ['name'], width: 150, height: stage.preview ? 100 : 200 });
    return { box, view: vg.vconcat(box, names) };
  };
  const kinds = stage.preview ? (['contains', 'regexp'] as const) : (['contains', 'prefix', 'suffix', 'regexp'] as const);
  const columns = kinds.map(column);
  stage.show(vg.hconcat(...columns.map((c) => c.view)));

  if (stage.preview) {
    const typed = [['an', '^an'], ['ko', 'ko$'], ['', '']];
    let i = 0;
    await stage.wait(900);
    stage.every(1300, () => {
      const [a, b] = typed[i++ % typed.length]!;
      stage.ghost.pick(columns[0]!.box, a!);
      stage.ghost.pick(columns[1]!.box, b!);
    });
  }
  return stage.dispose;
};

export default mount;
