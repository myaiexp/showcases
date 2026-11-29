// toggleX on bars filters a second chart through filterBy
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click bars; shift-click to add', height: 180 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const sel = vg.Selection.intersect();
  const h = stage.preview ? 100 : stage.height;
  const bars = vg.plot(
    vg.barY(vg.from('weather'), { x: 'weather', y: vg.count(), fill: 'weather' }),
    vg.toggleX({ as: sel }),
    vg.highlight({ by: sel, fillOpacity: 0.2 }),
    vg.xLabel(null),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 20 : 30),
  );
  const temps = vg.plot(
    vg.rectY(vg.from('weather', { filterBy: sel }), { x: vg.bin('temp_max'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.yDomain(vg.Fixed),
    vg.xLabel('max temp (°C)'),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 22 : 30),
  );
  stage.show(vg.vconcat(bars, temps));

  if (stage.preview) {
    await stage.ghost.drawn(bars);
    stage.repeat(async () => {
      const items = stage.ghost.items(bars, 0);
      for (const i of [3, 2, 0]) {
        const it = items[i];
        if (it) stage.ghost.tap(it, { shift: i !== 3 });
        await stage.wait(1200);
      }
      const it = items[0];
      if (it) stage.ghost.tap(it, { shift: true });
    });
  }
  return stage.dispose;
};

export default mount;
