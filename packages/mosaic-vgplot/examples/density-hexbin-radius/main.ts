// hexbin with an aggregate on r over a hexgrid
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));

  const plot = vg.plot(
    vg.hexgrid({ binWidth: 20, stroke: '#fff', strokeOpacity: 0.12 }),
    vg.hexbin(vg.from('quakes'), { x: 'longitude', y: 'latitude', r: vg.count(), fill: 'tomato', fillOpacity: 0.8, binWidth: 20 }),
    vg.rRange([0, 10]),
    vg.aspectRatio(1),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
