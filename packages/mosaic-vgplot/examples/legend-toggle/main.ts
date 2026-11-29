// A discrete colorLegend as an interactor over a crossfilter selection
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click legend swatches; shift-click to add' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const sel = vg.Selection.intersect();
  const plot = vg.plot(
    vg.name('legend-filter'),
    vg.rectY(vg.from('penguins', { filterBy: sel }), { x: vg.bin('body_mass'), y: vg.count(), fill: 'species', inset: 0.5 }),
    vg.xLabel('body mass (g)'),
    vg.colorDomain(['Adelie', 'Chinstrap', 'Gentoo']),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  const legend = vg.colorLegend({ for: 'legend-filter', as: sel });
  stage.show(vg.vconcat(plot, legend));

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.wait(400);
      const swatches = (): Element[] => [...el.querySelectorAll('.legend span, .legend div')].filter((n) => n.querySelector('svg') || n.children.length === 0 || n.tagName === 'SPAN');
      const sw = swatches();
      if (sw[0]) stage.ghost.tap(sw[0]);
      await stage.wait(1300);
      if (sw[2]) stage.ghost.tap(sw[2], { shift: true });
      await stage.wait(1300);
      if (sw[2]) stage.ghost.tap(sw[2], { shift: true });
      if (sw[0]) stage.ghost.tap(sw[0], { shift: true });
      await stage.wait(900);
    }, 300);
  }
  return stage.dispose;
};

export default mount;
