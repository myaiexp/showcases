// 2D density where radius encodes the density, with a pixelSize slider
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag pixelSize' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));

  const pixelSize = vg.Param.value(10);
  const plot = vg.plot(
    vg.density(vg.from('quakes'), { x: 'longitude', y: 'latitude', r: 'density', fill: 'tomato', fillOpacity: 0.6, bandwidth: 6, pixelSize }),
    vg.rRange([0, 8]),
    vg.aspectRatio(1),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'pixelSize', as: pixelSize, min: 4, max: 30, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(500, () => pixelSize.update(Math.round(14 + 8 * Math.sin((t += 0.4)))));
  }
  return stage.dispose;
};

export default mount;
