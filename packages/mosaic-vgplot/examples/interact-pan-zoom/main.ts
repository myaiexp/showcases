// panZoom on a scatter: wheel zooms, drag pans
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Scroll to zoom, drag to pan' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));

  const plot = vg.plot(
    vg.dot(vg.from('quakes'), { x: 'longitude', y: 'latitude', r: 1.3, fill: 'tomato', fillOpacity: 0.6 }),
    vg.panZoom(),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      for (let i = 0; i < 6; i++) {
        stage.ghost.wheel(plot, 0.7, 0.35, -240);
        await stage.wait(250);
      }
      await stage.wait(900);
      for (let i = 0; i < 6; i++) {
        stage.ghost.wheel(plot, 0.7, 0.35, 240);
        await stage.wait(250);
      }
      await stage.wait(900);
    }, 200);
  }
  return stage.dispose;
};

export default mount;
