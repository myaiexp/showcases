// A panZoom viewport as a selection that filters a bar chart
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Zoom into the scatter', height: 280 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const x = vg.Selection.intersect();
  const y = vg.Selection.intersect();
  const view = vg.Selection.intersect({ include: [x, y] });
  const scatter = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3 }),
    vg.panZoom({ x, y }),
    vg.width(stage.preview ? Math.floor(stage.width * 0.62) : Math.floor(stage.width * 0.65)),
    vg.height(stage.height),
  );
  const bars = vg.plot(
    vg.barY(vg.from('penguins', { filterBy: view }), { x: 'species', y: vg.count(), fill: 'species' }),
    vg.yDomain(vg.Fixed),
    vg.xLabel(null),
    vg.width(stage.preview ? Math.floor(stage.width * 0.36) : Math.floor(stage.width * 0.33)),
    vg.height(stage.height),
  );
  stage.show(vg.hconcat(scatter, bars));

  if (stage.preview) {
    await stage.ghost.drawn(scatter);
    stage.repeat(async () => {
      for (let i = 0; i < 4; i++) {
        stage.ghost.wheel(scatter, 0.45, 0.4, -220);
        await stage.wait(300);
      }
      await stage.wait(900);
      for (let i = 0; i < 4; i++) {
        stage.ghost.wheel(scatter, 0.45, 0.4, 220);
        await stage.wait(300);
      }
      await stage.wait(900);
    }, 200);
  }
  return stage.dispose;
};

export default mount;
