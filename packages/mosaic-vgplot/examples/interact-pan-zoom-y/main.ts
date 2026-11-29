// panZoomY keeps x fixed and zooms the y axis
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Scroll to zoom the y axis' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const plot = vg.plot(
    vg.dot(vg.from('athletes'), { x: 'height', y: 'weight', r: 1.6, fill: 'sex', fillOpacity: 0.5 }),
    vg.panZoomY(),
    vg.xDomain([1.4, 2.2]),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      for (let i = 0; i < 6; i++) {
        stage.ghost.wheel(plot, 0.5, 0.3, -260);
        await stage.wait(280);
      }
      await stage.wait(900);
      for (let i = 0; i < 6; i++) {
        stage.ghost.wheel(plot, 0.5, 0.3, 260);
        await stage.wait(280);
      }
      await stage.wait(900);
    }, 200);
  }
  return stage.dispose;
};

export default mount;
