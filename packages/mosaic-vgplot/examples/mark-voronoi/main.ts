// voronoi cells with voronoiMesh outlines over a scatter
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.voronoi(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', fillOpacity: 0.35, stroke: '#0a0a0a', strokeWidth: 0.5 }),
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 1.6 }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;
