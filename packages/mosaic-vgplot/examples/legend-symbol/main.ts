// symbolLegend inside a plot whose dots use a symbol per species
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.name('symbol-plot'),
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'body_mass', symbol: 'species', stroke: 'species', r: 4 }),
    vg.width(stage.width),
    vg.height(stage.preview ? 160 : stage.height),
  );
  stage.show(vg.vconcat(plot, vg.symbolLegend({ for: 'symbol-plot' })));
  return stage.dispose;
};

export default mount;
