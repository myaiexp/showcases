// intervalX with pixelSize 20: the brush snaps to a coarse grid
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'The brush snaps in 20 px steps', height: 180 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  const brush = vg.Selection.crossfilter();
  const h = stage.preview ? 100 : stage.height;
  const hist = (field: string, label: string) =>
    vg.plot(
      vg.rectY(vg.from('flights', { filterBy: brush }), { x: vg.bin(field), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
      vg.intervalX({ as: brush, pixelSize: 20 }),
      vg.xLabel(label),
      vg.yTickFormat('s'),
      vg.width(stage.width),
      vg.height(h),
      vg.marginBottom(stage.preview ? 22 : 30),
    );
  const delay = hist('delay', 'delay (min)');
  const dist = hist('distance', 'distance (mi)');
  stage.show(vg.vconcat(delay, dist));

  if (stage.preview) {
    await stage.ghost.drawn(delay);
    stage.repeat(async () => {
      await stage.ghost.sweep(delay, [0.05, 0.2], [0.1, 0.55], 1800);
      await stage.wait(900);
      stage.ghost.brush(delay, null);
      await stage.wait(500);
    });
  }
  return stage.dispose;
};

export default mount;
