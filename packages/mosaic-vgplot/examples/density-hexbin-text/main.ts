// hexbin with type text: one label per cell showing an aggregate
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));

  const plot = vg.plot(
    vg.hexbin(vg.from('quakes'), {
      x: 'longitude',
      y: 'latitude',
      type: 'text',
      text: vg.sql`round(avg(${vg.column('magnitude')}), 1)`,
      fill: vg.avg('magnitude'),
      binWidth: 34,
      fontSize: 9,
    }),
    vg.colorScheme('ylorrd'),
    vg.aspectRatio(1),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
