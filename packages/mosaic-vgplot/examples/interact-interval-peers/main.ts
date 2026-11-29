// peers:false lets a brush filter the other marks in its own plot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'The orange bars are the brushed subset' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const brush = vg.Selection.crossfilter();
  const plot = vg.plot(
    vg.rectY(vg.from('weather'), { x: vg.bin('temp_max'), y: vg.count(), fill: '#556', inset: 0.5 }),
    vg.rectY(vg.from('weather', { filterBy: brush }), { x: vg.bin('temp_max'), y: vg.count(), fill: 'orange', inset: 0.5 }),
    vg.intervalX({ as: brush, peers: false }),
    vg.xLabel('max temp (°C)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.ghost.sweep(plot, [0.0, 0.2], [0.3, 0.6], 1800);
      await stage.wait(900);
      await stage.ghost.sweep(plot, [0.3, 0.6], [0.6, 0.95], 1800);
      await stage.wait(900);
      stage.ghost.brush(plot, null);
    });
  }
  return stage.dispose;
};

export default mount;
