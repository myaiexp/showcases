// delaunayMesh triangulation inside a convex hull per species
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.delaunayLink(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', z: 'species', stroke: 'species', strokeOpacity: 0.55 }),
    vg.hull(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', z: 'species', stroke: 'species', strokeWidth: 2, fill: 'none' }),
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', fill: 'species', r: 2 }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
