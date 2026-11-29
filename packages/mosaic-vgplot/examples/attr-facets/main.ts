// fx and fy facet channels with a slider-driven facetMargin
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the facet margin' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet', { where: 'sex IS NOT NULL' }));

  const gap = vg.Param.value(12);
  const plot = vg.plot(
    vg.frame({ stroke: '#555' }),
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'body_mass', fx: 'species', fy: 'sex', fill: 'species', r: 2.5 }),
    vg.facetMargin(gap),
    vg.facetGrid(false),
    vg.marginRight(48),
    vg.marginTop(32),
    vg.colorDomain(['Adelie', 'Chinstrap', 'Gentoo']),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'facet margin', as: gap, min: 0, max: 40, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(70, () => gap.update(Math.round(10 + 9 * Math.sin((t += 0.1)))));
  }
  return stage.dispose;
};

export default mount;
