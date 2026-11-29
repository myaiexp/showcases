// A slider drives aspectRatio on a longitude/latitude scatter
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the aspect ratio' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));

  const ratio = vg.Param.value(1);
  const plot = vg.plot(
    vg.dot(vg.from('quakes'), { x: 'longitude', y: 'latitude', r: 1.2, fill: 'tomato', fillOpacity: 0.5 }),
    vg.aspectRatio(ratio),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'aspectRatio', as: ratio, min: 0.3, max: 2, step: 0.05 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(90, () => ratio.update(Math.round((1.1 + 0.8 * Math.sin((t += 0.1))) * 100) / 100));
  }
  return stage.dispose;
};

export default mount;
