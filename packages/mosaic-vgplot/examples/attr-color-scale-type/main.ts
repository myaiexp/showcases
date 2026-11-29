// A menu Param swaps the color scale type for one column
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a color scale' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('metros', 'data/metros.parquet'));

  const kinds = ['linear', 'sqrt', 'log', 'symlog', 'quantile', 'quantize'];
  const kind = vg.Param.value('linear');
  const plot = vg.plot(
    vg.dot(vg.from('metros'), { x: 'POP_1980', y: 'POP_2015', fill: 'POP_2015', r: 5 }),
    vg.xScale('log'),
    vg.yScale('log'),
    vg.colorScale(kind),
    vg.colorScheme('turbo'),
    vg.name('main'),
    vg.xTickFormat('~s'),
    vg.yTickFormat('~s'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.menu({ label: 'color scale', as: kind, options: kinds }), plot, vg.colorLegend({ for: 'main', label: '2015 population' })));

  if (stage.preview) {
    let i = 0;
    stage.every(1200, () => kind.update(kinds[++i % kinds.length]));
  }
  return stage.dispose;
};

export default mount;
