// densityY with type lineY and a slider-driven bin count
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Fewer bins give a blockier curve' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const bins = vg.Param.value(256);
  const plot = vg.plot(
    vg.densityY(vg.from('penguins'), { x: 'body_mass', type: 'lineY', stroke: 'species', strokeWidth: 2, bins, bandwidth: 4 }),
    vg.xDomain([2500, 6500]),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'bins', as: bins, min: 8, max: 512, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(300, () => bins.update(Math.round(130 + 120 * Math.sin((t += 0.35)))));
  }
  return stage.dispose;
};

export default mount;
