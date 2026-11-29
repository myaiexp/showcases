// A hexgrid backdrop behind earthquakes
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));

  const plot = vg.plot(
    vg.hexgrid({ binWidth: 28, stroke: '#fff', strokeOpacity: 0.2 }),
    vg.dot(vg.from('quakes'), { x: 'longitude', y: 'latitude', r: 1.6, fill: 'tomato', fillOpacity: 0.5 }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
