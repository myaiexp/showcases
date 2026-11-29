// panZoomX on an M4-optimised line: each domain is a new query
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Scroll to zoom the time axis, drag to pan' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('walk', 'data/random-walk.parquet'));

  const plot = vg.plot(
    vg.lineY(vg.from('walk'), { x: 't', y: 'v', stroke: 'steelblue', strokeWidth: 0.9 }),
    vg.panZoomX(),
    vg.yDomain(vg.Fixed),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      for (let i = 0; i < 7; i++) {
        stage.ghost.wheel(plot, 0.45, 0.5, -300);
        await stage.wait(300);
      }
      await stage.wait(900);
      for (let i = 0; i < 7; i++) {
        stage.ghost.wheel(plot, 0.45, 0.5, 300);
        await stage.wait(300);
      }
      await stage.wait(900);
    }, 200);
  }
  return stage.dispose;
};

export default mount;
