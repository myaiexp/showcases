// barY whose aggregate is chosen by a menu: the mark re-queries on change
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick an aggregate' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const aggs = { avg: vg.avg, median: vg.median, max: vg.max, min: vg.min };
  const names = Object.keys(aggs) as (keyof typeof aggs)[];
  const build = (name: keyof typeof aggs, w = stage.width, h = stage.height) =>
    vg.plot(
      vg.barY(vg.from('penguins'), { x: 'species', y: aggs[name]('body_mass'), fill: 'species' }),
      vg.yLabel(`${name} body mass (g)`),
      vg.xLabel(null),
      vg.yDomain([0, 6500]),
      vg.width(w),
      vg.height(h),
    );

  const holder = document.createElement('div');
  const show = (name: keyof typeof aggs): void => {
    holder.replaceChildren(build(name));
  };
  show('avg');
  if (stage.preview) {
    stage.show(holder);
    let i = 0;
    stage.every(1300, () => show(names[++i % names.length]!));
  } else {
    const choice = vg.Param.value('avg');
    choice.addEventListener('value', (v: keyof typeof aggs) => show(v));
    stage.show(vg.vconcat(vg.menu({ label: 'aggregate', as: choice, options: names }), holder));
  }
  return stage.dispose;
};

export default mount;
