// contour strokes over a scatter, with a bandwidth slider
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the bandwidth' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const bandwidth = vg.Param.value(24);
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 2, fillOpacity: 0.7 }),
    vg.contour(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', stroke: '#fff', strokeWidth: 1, strokeOpacity: 0.7, thresholds: 6, bandwidth }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'bandwidth', as: bandwidth, min: 4, max: 60, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(100, () => bandwidth.update(Math.round(28 + 22 * Math.sin((t += 0.1)))));
  }
  return stage.dispose;
};

export default mount;
