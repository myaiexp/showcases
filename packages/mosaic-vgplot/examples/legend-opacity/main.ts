// opacityLegend for a plot whose opacity channel encodes a column
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.name('opacity-plot'),
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'steelblue', opacity: 'body_mass', r: 5 }),
    vg.opacityRange([0.08, 1]),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  stage.show(vg.vconcat(plot, vg.opacityLegend({ for: 'opacity-plot', label: 'body mass (g)', width: stage.preview ? 160 : 260 })));
  return stage.dispose;
};

export default mount;
