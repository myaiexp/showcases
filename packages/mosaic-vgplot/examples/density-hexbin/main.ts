// hexbin with a count fill and a slider-driven binWidth
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the bin width' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const binWidth = vg.Param.value(16);
  // HexbinMark computes r = binWidth / 2 once, which is NaN for a Param: pass r as a Param of its own.
  const radius = vg.Param.value(8);
  binWidth.addEventListener('value', (w: number) => radius.update(w / 2));
  const plot = vg.plot(
    vg.hexbin(vg.from('athletes'), { x: 'height', y: 'weight', fill: vg.count(), binWidth, r: radius, fillOpacity: 0.9 }),
    vg.colorScheme('blues'),
    vg.xLabel('height (m)'),
    vg.yLabel('weight (kg)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'binWidth', as: binWidth, min: 6, max: 50, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(700, () => binWidth.update(Math.round(18 + 8 * Math.sin((t += 0.5)))));
  }
  return stage.dispose;
};

export default mount;
