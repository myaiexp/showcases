// Selection.intersect({ include }) relays the clauses of two upstream selections
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 260, hint: 'Choose an island and brush flipper length' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const byIsland = vg.Selection.single();
  const byFlipper = vg.Selection.single();
  const combined = vg.Selection.intersect({ include: [byIsland, byFlipper] });

  const islandMenu = vg.menu({ label: 'Island', from: 'penguins', column: 'island', as: byIsland });
  const flipper = vg.plot(
    vg.rectY(vg.from('penguins'), { x: vg.bin('flipper_length'), y: vg.count(), fill: '#667', inset: 0.5 }),
    vg.intervalX({ as: byFlipper }),
    vg.width(stage.width),
    vg.height(stage.preview ? 70 : 120),
  );
  const scatter = vg.plot(
    vg.dot(vg.from('penguins', { filterBy: combined }), { x: 'bill_length', y: 'bill_depth', fill: 'island', r: 3 }),
    vg.xDomain([30, 62]),
    vg.yDomain([12, 23]),
    vg.width(stage.width),
    vg.height(stage.preview ? 100 : 260),
  );
  const readout = stage.readout();
  const show = (): void => {
    readout.textContent = `combined holds ${combined.clauses.length} clause(s): ${combined.clauses.map((c: { value: unknown }) => JSON.stringify(c.value)).join(' and ')}`;
  };
  show();
  combined.addEventListener('value', show);
  stage.onDispose(() => combined.removeEventListener('value', show));

  stage.show(vg.vconcat(islandMenu, flipper, scatter));

  if (stage.preview) {
    await stage.ghost.drawn(flipper);
    const select = islandMenu.querySelector('select')!;
    const islands = ['Biscoe', 'Dream', ''];
    let i = 0;
    stage.repeat(async () => {
      select.value = islands[i++ % islands.length]!;
      select.dispatchEvent(new Event('input'));
      await stage.ghost.sweep(flipper, [0.1, 0.3], [0.4, 0.8], 1200);
      await stage.wait(900);
      stage.ghost.brush(flipper, null);
    });
  }
  return stage.dispose;
};

export default mount;
