// dot with r, fill and symbol channels, plus circle and hexagon variants
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.dot(vg.from('penguins'), {
      x: 'bill_length',
      y: 'bill_depth',
      r: 'body_mass',
      fill: 'sex',
      symbol: 'species',
      fillOpacity: 0.55,
      stroke: 'sex',
    }),
    vg.rRange([2, 7]),
    vg.name('main'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(plot, vg.symbolLegend({ for: 'main' })));
  return stage.dispose;
};

export default mount;
