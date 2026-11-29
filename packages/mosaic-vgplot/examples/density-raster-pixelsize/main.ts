// raster whose grid resolution follows a pixelSize slider
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag pixelSize' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('mag', 'data/ca55-south.parquet'));

  const pixelSize = vg.Param.value(4);
  const plot = vg.plot(
    vg.raster(vg.from('mag'), { x: 'LONGITUDE', y: 'LATITUDE', fill: vg.avg('MAG_IGRF90'), interpolate: 'nearest', pixelSize }),
    vg.colorScheme('magma'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'pixelSize', as: pixelSize, min: 1, max: 16, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(500, () => pixelSize.update(Math.round(6 + 5 * Math.sin((t += 0.4)))));
  }
  return stage.dispose;
};

export default mount;
