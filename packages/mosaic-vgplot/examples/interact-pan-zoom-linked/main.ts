// Two plots linked by the same x selection passed to panZoomX
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Scroll or drag either plot', height: 180 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('walk', 'data/random-walk.parquet'));
  await vg.coordinator().exec(
    'CREATE TEMP TABLE steps AS SELECT t, abs(v - lag(v) OVER (ORDER BY t)) AS d FROM walk',
  );

  const x = vg.Selection.intersect();
  const h = stage.preview ? 100 : stage.height;
  const top = vg.plot(
    vg.lineY(vg.from('walk'), { x: 't', y: 'v', stroke: 'steelblue', strokeWidth: 0.9 }),
    vg.panZoomX({ x }),
    vg.yDomain(vg.Fixed),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 20 : 30),
  );
  const bottom = vg.plot(
    vg.lineY(vg.from('steps'), { x: 't', y: 'd', stroke: 'orange', strokeWidth: 0.9 }),
    vg.panZoomX({ x }),
    vg.yDomain(vg.Fixed),
    vg.yLabel('|step|'),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 22 : 30),
  );
  stage.show(vg.vconcat(top, bottom));

  if (stage.preview) {
    await stage.ghost.drawn(top);
    stage.repeat(async () => {
      for (let i = 0; i < 6; i++) {
        stage.ghost.wheel(top, 0.3, 0.5, -300);
        await stage.wait(300);
      }
      await stage.wait(900);
      for (let i = 0; i < 6; i++) {
        stage.ghost.wheel(top, 0.3, 0.5, 300);
        await stage.wait(300);
      }
      await stage.wait(900);
    }, 200);
  }
  return stage.dispose;
};

export default mount;
