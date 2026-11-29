// colorLegend as a plot directive with legend options
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const lw = stage.preview ? 100 : 200;
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'bill_length', fill: 'body_mass', r: 3.5 }),
    vg.colorScheme('turbo'),
    vg.colorLegend({ label: 'body mass (g)', width: lw, tickFormat: ',d' }),
    vg.width(stage.width - lw - 24),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
