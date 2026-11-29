// Two menus where the second is filtered by the first
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a sport, then look at the nations offered' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const sport = vg.Selection.single();
  const nation = vg.Selection.single();
  const both = vg.Selection.intersect({ include: [sport, nation] });

  const sportMenu = vg.menu({ label: 'Sport', from: 'athletes', column: 'sport', as: sport });
  const nationMenu = vg.menu({ label: 'Nation', from: 'athletes', column: 'nationality', as: nation, filterBy: sport });
  const table = vg.table({
    from: 'athletes',
    filterBy: both,
    columns: ['name', 'nationality', 'sport', 'height'],
    width: { name: 170, nationality: 90, sport: 110, height: 60 },
    height: stage.preview ? 100 : 260,
  });
  stage.show(vg.vconcat(vg.hconcat(sportMenu, nationMenu), table));

  if (stage.preview) {
    let i = 0;
    await stage.wait(1200);
    stage.every(1500, () => {
      i += 1;
      stage.ghost.pick(sportMenu, 1 + (i % 6));
    });
  }
  return stage.dispose;
};

export default mount;
