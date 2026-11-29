// A slider Param drives the plot margin attribute
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the margin slider' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const margin = vg.Param.value(40);
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3 }),
    vg.margin(margin),
    vg.frame(),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'margin', as: margin, min: 10, max: 120, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(60, () => margin.update(Math.round(45 + 35 * Math.sin((t += 0.12)))));
  }
  return stage.dispose;
};

export default mount;
