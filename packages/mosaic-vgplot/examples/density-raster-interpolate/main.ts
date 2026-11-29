// raster with an avg fill, interpolate chosen from a menu
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick an interpolation method' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('mag', 'data/ca55-south.parquet'));

  const methods = ['none', 'linear', 'nearest', 'barycentric', 'random-walk'];
  const interpolate = vg.Param.value('nearest');
  const plot = vg.plot(
    vg.raster(vg.from('mag'), { x: 'LONGITUDE', y: 'LATITUDE', fill: vg.avg('MAG_IGRF90'), interpolate, bandwidth: 0, pixelSize: 2 }),
    vg.colorScheme('plasma'),
    vg.colorDomain(vg.Fixed),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.menu({ label: 'interpolate', as: interpolate, options: methods }), plot));

  if (stage.preview) {
    let i = 0;
    stage.every(1800, () => interpolate.update(methods[++i % methods.length]));
  }
  return stage.dispose;
};

export default mount;
