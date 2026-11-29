// A slider moves the pivot of a diverging color scale
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the pivot' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('metros', 'data/metros.parquet'));

  const pivot = vg.Param.value(0);
  const change = vg.sql`${vg.column('R90_10_2015')} - ${vg.column('R90_10_1980')}`;
  const plot = vg.plot(
    vg.dot(vg.from('metros'), { x: 'POP_2015', y: change, fill: change, r: 5 }),
    vg.xScale('log'),
    vg.xTickFormat('~s'),
    vg.yLabel('change in R90/10 ratio'),
    vg.colorScheme('rdbu'),
    vg.colorPivot(pivot),
    vg.name('main'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'pivot', as: pivot, min: -2, max: 2, step: 0.05 }), plot, vg.colorLegend({ for: 'main', label: 'change' })));

  if (stage.preview) {
    let t = 0;
    stage.every(80, () => pivot.update(Math.round(Math.sin((t += 0.1)) * 150) / 100));
  }
  return stage.dispose;
};

export default mount;
