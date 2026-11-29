// A lineY switched between M4 and optimize:false by recreating the plot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Top: M4 (default). Bottom: optimize false.', height: 170 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('walk', 'data/random-walk.parquet'));

  const h = stage.preview ? 95 : stage.height;
  const make = (optimize: boolean) =>
    vg.plot(
      vg.lineY(vg.from('walk', optimize ? {} : { optimize: false }), { x: 't', y: 'v', stroke: optimize ? 'orange' : 'steelblue', strokeWidth: 0.8 }),
      vg.yLabel(optimize ? 'M4' : 'optimize: false'),
      vg.width(stage.width),
      vg.height(h),
    );
  stage.show(vg.vconcat(make(true), make(false)));
  return stage.dispose;
};

export default mount;
