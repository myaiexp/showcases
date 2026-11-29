// A legend and toggleColor on one Selection.single: either one drives the other
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click a dot or a legend swatch' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const sel = vg.Selection.single();
  const plot = vg.plot(
    vg.name('two-way'),
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', fill: 'species', r: 3.5 }),
    vg.toggleColor({ as: sel }),
    vg.highlight({ by: sel, fillOpacity: 0.12 }),
    vg.colorDomain(['Adelie', 'Chinstrap', 'Gentoo']),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  stage.show(vg.vconcat(plot, vg.colorLegend({ for: 'two-way', as: sel })));

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.wait(400);
      const sw = [...el.querySelectorAll('.legend span, .legend div')].filter((n) => n.querySelector('svg') || n.tagName === 'SPAN');
      const dots = stage.ghost.items(plot, 0);
      const byFill = (f: string | null): Element | undefined => dots.find((d) => d.getAttribute('fill') === f);
      const fills = [...new Set(dots.map((d) => d.getAttribute('fill')))];
      const d1 = byFill(fills[1]!);
      if (d1) stage.ghost.tap(d1);
      await stage.wait(1400);
      if (sw[2]) stage.ghost.tap(sw[2]);
      await stage.wait(1400);
      if (sw[0]) stage.ghost.tap(sw[0]);
      await stage.wait(1000);
    }, 300);
  }
  return stage.dispose;
};

export default mount;
