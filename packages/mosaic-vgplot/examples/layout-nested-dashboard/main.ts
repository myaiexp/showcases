// hconcat(vconcat(menu, scatter), vconcat(hist, hist)): layouts inside layouts
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 320, hint: 'Pick an island and brush the histograms' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const filter = vg.Selection.crossfilter();
  const island = vg.Selection.single();
  const all = vg.Selection.intersect({ include: [filter, island] });
  const half = Math.floor(stage.width / 2) - 12;

  const menu = vg.menu({ label: 'Island', from: 'penguins', column: 'island', as: island });
  const scatter = vg.plot(
    vg.dot(vg.from('penguins', { filterBy: all }), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3 }),
    vg.xDomain([30, 62]),
    vg.yDomain([12, 23]),
    vg.width(half),
    vg.height(stage.preview ? 130 : 260),
  );
  const histogram = (field: string, fill: string) =>
    vg.plot(
      vg.rectY(vg.from('penguins', { filterBy: vg.Selection.intersect({ include: [filter, island] }) }), { x: vg.bin(field), y: vg.count(), fill, inset: 0.5 }),
      vg.intervalX({ as: filter }),
      vg.xLabel(field),
      vg.width(half),
      vg.height(stage.preview ? 70 : 140),
    );
  const mass = histogram('body_mass', 'steelblue');
  const flipper = histogram('flipper_length', 'tomato');
  stage.show(vg.hconcat(vg.vconcat(menu, vg.vspace(8), scatter), vg.hspace(16), vg.vconcat(mass, vg.vspace(8), flipper)));

  if (stage.preview) {
    await stage.ghost.drawn(mass);
    let i = 0;
    stage.repeat(async () => {
      stage.ghost.pick(menu, ++i % 4);
      await stage.ghost.sweep(mass, [0.1, 0.25], [0.3, 0.7], 1400);
      await stage.wait(800);
      stage.ghost.brush(mass, null);
    }, 400);
  }
  return stage.dispose;
};

export default mount;
