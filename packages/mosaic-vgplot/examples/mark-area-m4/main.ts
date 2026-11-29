// An areaY over 50,000 points: M4 keeps the query pixel-sized
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('walk', 'data/random-walk.parquet'));

  const plot = vg.plot(
    vg.areaY(vg.from('walk'), { x: 't', y: 'v', fill: 'steelblue', fillOpacity: 0.5 }),
    vg.lineY(vg.from('walk'), { x: 't', y: 'v', stroke: 'steelblue', strokeWidth: 0.8 }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
