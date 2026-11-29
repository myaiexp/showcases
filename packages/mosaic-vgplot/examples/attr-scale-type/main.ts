// A menu switches x and y scale type between linear, log, sqrt and symlog
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a scale type' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('metros', 'data/metros.parquet'));

  const kinds = ['linear', 'sqrt', 'symlog', 'log'];
  const kind = vg.Param.value('log');
  const plot = vg.plot(
    vg.dot(vg.from('metros'), { x: 'POP_1980', y: 'POP_2015', fill: 'steelblue', fillOpacity: 0.7, r: 3 }),
    vg.xScale(kind),
    vg.yScale(kind),
    vg.xLabel('1980 population'),
    vg.yLabel('2015 population'),
    vg.xTickFormat('~s'),
    vg.yTickFormat('~s'),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.menu({ label: 'scale', as: kind, options: kinds }), plot));

  if (stage.preview) {
    let i = 0;
    stage.every(1300, () => kind.update(kinds[++i % kinds.length]));
  }
  return stage.dispose;
};

export default mount;
