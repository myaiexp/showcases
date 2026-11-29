// errorbarY over avg bars with a slider-driven ci
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the confidence level' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const ci = vg.Param.value(0.95);
  const plot = vg.plot(
    vg.barY(vg.from('penguins'), { x: 'species', y: vg.avg('body_mass'), fill: 'species', fillOpacity: 0.5 }),
    vg.errorbarY(vg.from('penguins'), { x: 'species', y: 'body_mass', ci, stroke: '#fff', strokeWidth: 2 }),
    vg.xLabel(null),
    vg.yLabel('mean body mass (g)'),
    vg.yDomain([3000, 5500]),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'ci', as: ci, min: 0.5, max: 0.999, step: 0.001 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(100, () => ci.update(Math.round((0.75 + 0.24 * Math.sin((t += 0.1))) * 1000) / 1000));
  }
  return stage.dispose;
};

export default mount;
