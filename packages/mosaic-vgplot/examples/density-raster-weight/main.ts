// Two heatmaps: unweighted and weighted by magnitude
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));

  const w = Math.floor(stage.width / 2) - 6;
  const h = stage.preview ? stage.height : 260;
  const make = (weighted: boolean) =>
    vg.plot(
      vg.heatmap(vg.from('quakes'), { x: 'longitude', y: 'latitude', fill: 'density', bandwidth: 8, ...(weighted ? { weight: 'magnitude' } : {}) }),
      vg.colorScheme('inferno'),
      vg.yLabel(weighted ? 'weight: magnitude' : 'unweighted'),
      vg.margins({ left: 30, right: 6, top: 18, bottom: 28 }),
      vg.width(w),
      vg.height(h),
    );
  stage.show(vg.hconcat(make(false), make(true)));
  return stage.dispose;
};

export default mount;
