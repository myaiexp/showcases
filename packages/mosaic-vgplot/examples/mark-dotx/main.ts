// dotX strips: a quantitative x with an ordinal y
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.dotX(vg.from('penguins'), { x: 'flipper_length', y: 'species', fill: 'species', fillOpacity: 0.35, r: 6 }),
    vg.yLabel(null),
    vg.marginLeft(80),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
