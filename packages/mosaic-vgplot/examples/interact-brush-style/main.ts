// intervalX with a dashed, thicker brush outline set through the brush option
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag to see the styled brush' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const brush = vg.Selection.intersect();
  const plot = vg.plot(
    vg.dot(vg.from('weather'), { x: 'date', y: 'temp_max', r: 1.5, fill: '#9ecae1', fillOpacity: 0.6 }),
    vg.intervalX({
      as: brush,
      brush: { strokeWidth: 2, strokeDasharray: '5 3' },
    }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.ghost.sweep(plot, [0.1, 0.3], [0.4, 0.8], 2000);
      await stage.wait(900);
      stage.ghost.brush(plot, null);
      await stage.wait(500);
    });
  }
  return stage.dispose;
};

export default mount;
