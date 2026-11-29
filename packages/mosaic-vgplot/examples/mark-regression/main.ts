// regressionY per species with a slider-driven confidence level
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the confidence level' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const ci = vg.Param.value(0.95);
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', fill: 'species', r: 2, fillOpacity: 0.5 }),
    vg.regressionY(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', stroke: 'species', ci, precision: 2 }),
    vg.xDomain([170, 235]),
    vg.yDomain([2500, 6500]),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'ci', as: ci, min: 0.5, max: 0.999, step: 0.001 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(120, () => ci.update(Math.round((0.8 + 0.19 * Math.sin((t += 0.12))) * 1000) / 1000));
  }
  return stage.dispose;
};

export default mount;
